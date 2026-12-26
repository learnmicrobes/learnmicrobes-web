// stripe-webhook: unlocks the Exam Pass when Stripe says a payment went through.
//
// Stripe calls this function, not a signed-in learner, so Supabase's JWT check
// is off for it (see supabase/config.toml). Stripe's signature check takes its
// place: any request not signed with STRIPE_WEBHOOK_SECRET is rejected.
//
// Configure EXAM_PASS_PAYMENT_LINK_ID_{30,90,180}, STRIPE_WEBHOOK_SECRET and
// STRIPE_RECONCILE_KEY (restricted read access to charges and disputes).
// The Supabase URL and service role are supplied by the Edge runtime.
import { paymentFor } from './payment.ts';
import Stripe from 'npm:stripe@23.3.0';
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

// Only used to read and verify webhook payloads; it never calls Stripe's API.
const stripe = new Stripe('webhook-verification-only', { httpClient: Stripe.createFetchHttpClient() });
const cryptoProvider = Stripe.createSubtleCryptoProvider();

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false } }
);

const reply = (status: number, message: string) =>
  new Response(JSON.stringify({ message }), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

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

  try {
    const payment = await paymentFor(event, {
      30: Deno.env.get('EXAM_PASS_PAYMENT_LINK_ID_30'),
      90: Deno.env.get('EXAM_PASS_PAYMENT_LINK_ID_90'),
      180: Deno.env.get('EXAM_PASS_PAYMENT_LINK_ID_180'),
      legacy: Deno.env.get('EXAM_PASS_PAYMENT_LINK_ID')
    }, Deno.env.get('STRIPE_RECONCILE_KEY') ?? '');
    if (!payment) return reply(200, 'ignored');
    const { data, error } = await supabase.rpc('apply_exam_payment', payment);
    if (error) throw Error('Database failure');
    if (data === 'unmatched' || data === 'intent_mismatch') console.warn('Exam Pass needs review', event.id, data);
    return reply(200, String(data));
  } catch {
    // A retryable response keeps transient failures out of the processed ledger.
    console.error('Exam Pass reconciliation failed', event.type, event.id);
    return reply(500, 'Could not reconcile the payment');
  }
});
