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
