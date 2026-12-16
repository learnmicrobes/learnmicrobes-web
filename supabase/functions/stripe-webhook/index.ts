// stripe-webhook: unlocks the Exam Pass when Stripe says a payment went through.
//
// Stripe calls this function, not a signed-in learner, so Supabase's JWT check
// is off for it (see supabase/config.toml). Stripe's signature check takes its
// place: any request not signed with STRIPE_WEBHOOK_SECRET is rejected.
//
// Every write goes through two database functions (migration
// 20261211120000_exam_passes.sql) that are safe to run twice, so a resent event
// changes nothing. stripe_events records which events were already handled.
//
// Secrets this function reads:
//   EXAM_PASS_PAYMENT_LINK_ID   Stripe plink_ identifier for this environment
//   STRIPE_WEBHOOK_SECRET      set by Franz in Supabase -> Edge Functions -> Secrets
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   provided by Supabase automatically
//
// No Stripe API key is needed: every event carries the data used here.

import { matchesExamPass } from './matchesExamPass.ts';
import Stripe from 'npm:stripe@23.3.0';
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

// Only used to read and verify webhook payloads; it never calls Stripe's API.
const stripe = new Stripe('sk_unused', { httpClient: Stripe.createFetchHttpClient() });
const cryptoProvider = Stripe.createSubtleCryptoProvider();

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false } }
);

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const reply = (status: number, message: string) =>
  new Response(JSON.stringify({ message }), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

const idOf = (value: unknown): string | null => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'id' in value && typeof (value as { id: unknown }).id === 'string') {
    return (value as { id: string }).id;
  }
  return null;
};

// A paid Checkout Session becomes a pass row. The pass starts when the
// payment completes (the event time), not when checkout was opened.
async function grantPass(session: Stripe.Checkout.Session, paidAtSeconds: number) {
  if (session.mode !== 'payment' || session.payment_status !== 'paid') {
    return 'not_paid_yet';
  }
  if (!matchesExamPass(session.payment_link, Deno.env.get('EXAM_PASS_PAYMENT_LINK_ID'))) {
    return 'unrelated_payment_link';
  }
  const ref = session.client_reference_id ?? '';
  const { data, error } = await supabase.rpc('grant_exam_pass', {
    p_session_id: session.id,
    // A missing or malformed account id is recorded as 'unmatched'.
    p_user_id: UUID_PATTERN.test(ref) ? ref : '00000000-0000-0000-0000-000000000000',
    p_payment_intent: idOf(session.payment_intent),
    p_amount_total: session.amount_total,
    p_currency: session.currency,
    p_paid_at: new Date(paidAtSeconds * 1000).toISOString()
  });
  if (error) throw new Error(`grant_exam_pass: ${error.message}`);
  return String(data);
}

async function endPass(paymentIntent: string | null, status: 'refunded' | 'disputed') {
  if (!paymentIntent) return 'no_payment_intent';
  const { data, error } = await supabase.rpc('end_exam_pass', {
    p_payment_intent: paymentIntent,
    p_status: status
  });
  if (error) throw new Error(`end_exam_pass: ${error.message}`);
  return `${status}:${data}`;
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return reply(405, 'POST only');
  }

  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  const signature = request.headers.get('Stripe-Signature');
  if (!secret || !signature) {
    return reply(400, 'Missing signature or secret');
  }

  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, secret, undefined, cryptoProvider);
  } catch (_error) {
    return reply(400, 'Bad signature');
  }

  const { data: seen } = await supabase.from('stripe_events').select('id').eq('id', event.id).maybeSingle();
  if (seen) {
    return reply(200, 'Already handled');
  }

  let outcome = 'ignored';
  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        outcome = await grantPass(event.data.object as Stripe.Checkout.Session, event.created);
        break;
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        // A partial refund leaves the pass alone; a full refund ends it.
        outcome = charge.refunded ? await endPass(idOf(charge.payment_intent), 'refunded') : 'partial_refund';
        break;
      }
      case 'charge.dispute.created': {
        const dispute = event.data.object as Stripe.Dispute;
        outcome = await endPass(idOf(dispute.payment_intent), 'disputed');
        break;
      }
      default:
        break;
    }
  } catch (error) {
    // A 500 makes Stripe retry later, which is what we want for a database hiccup.
    console.error(`stripe-webhook ${event.type} ${event.id}:`, error);
    return reply(500, 'Could not record the event');
  }

  await supabase.from('stripe_events').insert({ id: event.id, type: event.type });
  console.log(`stripe-webhook ${event.type} ${event.id}: ${outcome}`);
  return reply(200, outcome);
});
