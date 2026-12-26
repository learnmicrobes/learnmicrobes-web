// Only public, one-time Stripe Payment Link URLs belong in the client.
// A missing or duplicated URL must never sell a different pass length.
function paymentLink(value?: string) {
  try {
    const url = new URL(value?.trim() ?? '');
    if (url.origin !== 'https://buy.stripe.com' || url.username || url.password ||
        !/^\/(?:test_)?[a-zA-Z0-9]+$/.test(url.pathname)) return null;
    return url.origin + url.pathname;
  } catch {
    return null;
  }
}

const plans = [
  { days: 30, cents: 599, link: paymentLink(process.env.REACT_APP_EXAM_PASS_LINK_30) },
  { days: 90, cents: 1199, link: paymentLink(process.env.REACT_APP_EXAM_PASS_LINK_90) },
  { days: 180, cents: 1799, link: paymentLink(process.env.REACT_APP_EXAM_PASS_LINK_180) }
] as const;

export type PassDays = typeof plans[number]['days'];
export const EXAM_PASSES = plans.map(({ days, cents, link }) => ({
  days,
  price: '$' + (cents / 100).toFixed(2),
  dailyNote: 'About ' + Math.round(cents / days) + '¢ a day',
  link: link && plans.filter(plan => plan.link === link).length === 1 ? link : null
}));
export const EXAM_PASS_ON_SALE = EXAM_PASSES.some(plan => plan.link);
export const EXAM_PASS_PRICES = EXAM_PASSES.map(plan => plan.days + ' days for ' + plan.price).join(', ');

// Only the short-lived, server-issued reference travels to Stripe.
export function buildExamPassCheckoutUrl(reference: string, days: PassDays): string {
  const link = EXAM_PASSES.find(plan => plan.days === days)?.link;
  if (!link || !/^lm_[0-9a-f]{32}$/.test(reference)) throw Error('Invalid checkout');
  const url = new URL(link);
  url.searchParams.set('client_reference_id', reference);
  return url.toString();
}

export function formatPassDate(value: Date): string {
  return value.toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
}

// Optional founding promotion, currently inactive.
export const FOUNDING_PRICE_LAST_DAY: string = '';
export const PRICE_AFTER_FOUNDING = '$19';

export interface FoundingPrice { nextPrice: string; lastDay: string }

export function foundingPrice(now: Date = new Date()): FoundingPrice | null {
  if (!EXAM_PASS_ON_SALE || !FOUNDING_PRICE_LAST_DAY || !PRICE_AFTER_FOUNDING) return null;
  const [year, month, day] = FOUNDING_PRICE_LAST_DAY.split('-').map(Number);
  if (!year || !month || !day) return null;
  if (now >= new Date(year, month - 1, day + 1)) return null;
  return { nextPrice: PRICE_AFTER_FOUNDING, lastDay: new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) };
}

export function foundingPriceNote(now: Date = new Date()): string | null {
  const founding = foundingPrice(now);
  return founding ? 'Founding price. Goes to ' + founding.nextPrice + ' after ' + founding.lastDay + '.' : null;
}
