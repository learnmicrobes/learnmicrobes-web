export function matchesExamPass(link: unknown, expected: string | undefined): boolean {
  if (!expected || !/^plink_[A-Za-z0-9]+$/.test(expected)) {
    // Return a webhook error so Stripe can retry after configuration is fixed.
    throw new Error('Missing or invalid EXAM_PASS_PAYMENT_LINK_ID');
  }
  const id = typeof link === 'object' && link !== null && 'id' in link ? link.id : link;
  return id === expected;
}
