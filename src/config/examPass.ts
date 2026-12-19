// The Exam Pass is sold through a Stripe Payment Link. Its URL comes from the
// REACT_APP_EXAM_PASS_LINK build variable (a GitHub Actions secret in
// production). While it is empty, the buy button stays hidden and the Mock Exam
// says the pass is coming soon, so the site can ship before sales open.
//
// REACT_APP_EXAM_PASS_PRICE is the price as shown, such as "$12". It only
// labels the button; Stripe's checkout page shows the real charge.

export const EXAM_PASS_LINK = (process.env.REACT_APP_EXAM_PASS_LINK ?? '').trim();
export const EXAM_PASS_PRICE = (process.env.REACT_APP_EXAM_PASS_PRICE ?? '').trim();
export const EXAM_PASS_ON_SALE = /^https:\/\/buy\.stripe\.com\//.test(EXAM_PASS_LINK);

// Stripe sends the account id back with the payment, which is how the webhook
// knows whose pass to unlock. The email only saves typing at checkout.
export function buildExamPassCheckoutUrl(userId: string, email?: string | null): string {
  const url = new URL(EXAM_PASS_LINK);
  url.searchParams.set('client_reference_id', userId);
  if (email) {
    url.searchParams.set('prefilled_email', email);
  }
  return url.toString();
}

export function formatPassDate(value: Date): string {
  return value.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

// Founding price. The pass sells at EXAM_PASS_PRICE through the last day below,
// then the price goes up to PRICE_AFTER_FOUNDING. The note hides itself after
// that day, but the Stripe price does not change on its own: raise it in Stripe
// and update REACT_APP_EXAM_PASS_PRICE on the same day. Set
// FOUNDING_PRICE_LAST_DAY to '' to remove the note everywhere.
export const FOUNDING_PRICE_LAST_DAY = '2027-04-30';
export const PRICE_AFTER_FOUNDING = '$19';

export interface FoundingPrice { nextPrice: string; lastDay: string }

export function foundingPrice(now: Date = new Date()): FoundingPrice | null {
  if (!EXAM_PASS_ON_SALE || !EXAM_PASS_PRICE || !FOUNDING_PRICE_LAST_DAY || !PRICE_AFTER_FOUNDING) return null;
  const [year, month, day] = FOUNDING_PRICE_LAST_DAY.split('-').map(Number);
  if (!year || !month || !day) return null;
  if (now >= new Date(year, month - 1, day + 1)) return null;
  return { nextPrice: PRICE_AFTER_FOUNDING, lastDay: formatPassDate(new Date(year, month - 1, day)) };
}

export function foundingPriceNote(now: Date = new Date()): string | null {
  const founding = foundingPrice(now);
  return founding ? 'Founding price. Goes to ' + founding.nextPrice + ' after ' + founding.lastDay + '.' : null;
}
