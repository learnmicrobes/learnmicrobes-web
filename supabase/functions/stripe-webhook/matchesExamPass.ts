export type PassDays = 30 | 90 | 180;
export type PassLinks = Record<PassDays, string | undefined> & { legacy?: string };

// Use only the Payment Link from the verified Stripe event. Keep the original
// 90-day link valid for delayed settlements during the transition.
export function examPassDays(link: unknown, links: PassLinks): PassDays | null {
  const configured = new Map<string, PassDays>();
  function add(id: string | undefined, days: PassDays) {
    if (!id || !/^plink_[A-Za-z0-9]+$/.test(id) || (configured.has(id) && configured.get(id) !== days)) {
      throw Error('Missing, invalid or ambiguous Exam Pass Payment Link ID');
    }
    configured.set(id, days);
  }
  for (const days of [30, 90, 180] as const) add(links[days], days);
  if (links.legacy) add(links.legacy, 90);
  const id = typeof link === 'object' && link !== null && 'id' in link ? link.id : link;
  return typeof id === 'string' ? configured.get(id) ?? null : null;
}
