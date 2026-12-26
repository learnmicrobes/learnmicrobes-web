import { examPassDays, type PassDays, type PassLinks } from './matchesExamPass.ts';

type EventInput = { type: string; id: string; created: number; livemode: boolean; data: { object: unknown } };
type Fields = Record<string, unknown>;
const idOf = (value: unknown) => typeof value === 'string' ? value : (value as Fields | null)?.id;
type State = 'refunded' | 'disputed' | 'won' | 'clear';
export type Payment = {
  p_event: string; p_type: string; p_intent: string; p_state: State;
  p_order: null | { days: PassDays; session: string; created: string; paid_at: string; ref: string; amount: number; currency: string };
};

async function readList(path: string, intent: string, key: string, request: typeof fetch) {
  if (!key) throw Error('Reconciliation key not configured');
  const url = new URL('https://api.stripe.com/v1/' + path);
  url.searchParams.set('payment_intent', intent);
  url.searchParams.set('limit', '100');
  const response = await request(url, {
    headers: { Authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(7000)
  });
  if (!response.ok) throw Error('Stripe lookup failed');
  const result = await response.json();
  if (!Array.isArray(result.data) || result.has_more !== false) throw Error('Incomplete Stripe lookup');
  return result.data as Fields[];
}

// Run only after signature verification. Resolve current charge and dispute
// state instead of trusting an old event to represent today's payment.
export async function paymentFor(event: EventInput, links: PassLinks, key: string, request = fetch): Promise<Payment | null> {
  const data = event.data.object as Fields;
  const order = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type);
  let days: PassDays | null = null;
  if (order) {
    if (data.mode !== 'payment' || data.payment_status !== 'paid') return null;
    days = examPassDays(data.payment_link, links);
    if (!days) return null;
  } else if (!['charge.refunded','charge.dispute.created','charge.dispute.closed','charge.dispute.updated'].includes(event.type)) return null;
  const intent = idOf(data.payment_intent);
  if (typeof intent !== 'string' || !/^pi_[a-zA-Z0-9]+$/.test(intent)) {
    if (order) throw Error('Missing payment intent');
    return null;
  }
  const [charges, disputes] = await Promise.all([
    readList('charges', intent, key, request), readList('disputes', intent, key, request)
  ]);
  const charge = charges.find(c => c.paid === true && c.status === 'succeeded' && c.payment_intent === intent);
  if (!charge || charge.livemode !== event.livemode || typeof charge.refunded !== 'boolean') throw Error('Charge unavailable');
  if (order && (charge.amount !== data.amount_total || charge.currency !== data.currency ||
      typeof data.amount_total !== 'number' || data.amount_total <= 0 || typeof data.currency !== 'string')) throw Error('Charge mismatch');
  const fullRefund = charge.refunded || (event.type === 'charge.refunded' && data.refunded === true);
  const openOrLost = disputes.some(d => !['won','warning_closed','prevented'].includes(String(d.status)));
  const disputed = openOrLost || (!disputes.length && (charge.disputed || event.type.startsWith('charge.dispute.')));
  const state: State = fullRefund ? 'refunded' : disputed ? 'disputed' : disputes.length ? 'won' : 'clear';
  return {
    p_event: event.id, p_type: event.type, p_intent: intent, p_state: state,
    p_order: days ? {
      days,
      session: String(data.id), created: new Date(Number(data.created)*1000).toISOString(),
      paid_at: new Date(event.created*1000).toISOString(),
      ref: typeof data.client_reference_id === 'string' && /^(?:lm_[0-9a-f]{32}|[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12})$/.test(data.client_reference_id) ? data.client_reference_id : '',
      amount: Number(data.amount_total), currency: String(data.currency)
    } : null
  };
}
