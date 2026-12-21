// The Exam Pass is sold through a Stripe Payment Link. Its URL comes from the
// REACT_APP_EXAM_PASS_LINK build variable (a GitHub Actions secret in
// production). While it is empty, the buy button stays hidden and the Mock Exam
// says the pass is coming soon, so the site can ship before sales open.
//
// Use 11.99 for USD in CI. Local settings may include a dollar sign. It only
// labels the button; Stripe's checkout page shows the real charge.

export const EXAM_PASS_LINK = (process.env.REACT_APP_EXAM_PASS_LINK ?? '').trim();
const priceLabel = (process.env.REACT_APP_EXAM_PASS_PRICE ?? '').trim();
export const EXAM_PASS_PRICE = /^\d+(?:\.\d{2})?$/.test(priceLabel) ? '$' + priceLabel : priceLabel;
export const EXAM_PASS_ON_SALE = /^https:\/\/buy\.stripe\.com\//.test(EXAM_PASS_LINK);

// The pass is billed once. Only calculate a daily equivalent for a USD price.
const amount = /^\$(\d+)(?:\.(\d{2}))?$/.exec(EXAM_PASS_PRICE);
const cents = amount ? Number(amount[1]) * 100 + Number(amount[2] ?? 0) : 0;
const dailyCents = Math.round(cents / 90);
export const EXAM_PASS_DAILY_NOTE = EXAM_PASS_ON_SALE && dailyCents > 0 && dailyCents < 100
  ? 'About ' + dailyCents + '¢ a day'
  : null;

// The payment link carries only a short-lived, server-issued reference.
export function buildExamPassCheckoutUrl(reference: string): string {
  if (!EXAM_PASS_ON_SALE || !/^lm_[0-9a-f]{32}$/.test(reference)) throw Error('Invalid checkout');
  const url = new URL(EXAM_PASS_LINK);
  if (url.origin !== 'https://buy.stripe.com' || url.username || url.password) throw Error('Invalid checkout');
  url.search = '';
  url.hash = '';
  url.searchParams.set('client_reference_id', reference);
  return url.toString();
}

export function formatPassDate(value: Date): string {
  return value.toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
}

// Founding price. The pass sells at EXAM_PASS_PRICE through the last day below,
// then the price goes up to PRICE_AFTER_FOUNDING. The note hides itself after
// that day, but the Stripe price does not change on its own: raise it in Stripe
// and update REACT_APP_EXAM_PASS_PRICE on the same day. Set
// FOUNDING_PRICE_LAST_DAY to '' to remove the note everywhere.
export const FOUNDING_PRICE_LAST_DAY: string = '';
export const PRICE_AFTER_FOUNDING = '$19';

export interface FoundingPrice { nextPrice: string; lastDay: string }

export function foundingPrice(now: Date = new Date()): FoundingPrice | null {
  if (!EXAM_PASS_ON_SALE || !EXAM_PASS_PRICE || !FOUNDING_PRICE_LAST_DAY || !PRICE_AFTER_FOUNDING) return null;
  const [year, month, day] = FOUNDING_PRICE_LAST_DAY.split('-').map(Number);
  if (!year || !month || !day) return null;
  if (now >= new Date(year, month - 1, day + 1)) return null;
  return { nextPrice: PRICE_AFTER_FOUNDING, lastDay: new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) };
}

export function foundingPriceNote(now: Date = new Date()): string | null {
  const founding = foundingPrice(now);
  return founding ? 'Founding price. Goes to ' + founding.nextPrice + ' after ' + founding.lastDay + '.' : null;
}
