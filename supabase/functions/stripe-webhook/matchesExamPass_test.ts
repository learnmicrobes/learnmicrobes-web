import { examPassDays } from './matchesExamPass.ts';

const links = { 30: 'plink_short', 90: 'plink_medium', 180: 'plink_long', legacy: 'plink_original' };
Deno.test('maps only known links, including expanded and legacy links', () => {
  for (const days of [30, 90, 180] as const) {
    for (const value of [links[days], { id: links[days] }]) {
      if (examPassDays(value, links) !== days) throw Error('Wrong duration');
    }
  }
  if (examPassDays(links.legacy, links) !== 90) throw Error('Legacy link');
  for (const value of ['plink_other', { id: 'plink_other' }, null, undefined, {}]) {
    if (examPassDays(value, links) !== null) throw Error('Unknown link');
  }
});
Deno.test('bad or conflicting link configuration causes a retry', () => {
  for (const value of ['', undefined, 'https://buy.stripe.com/example', links[90], links.legacy]) {
    try { examPassDays(links[30], { ...links, 30: value }); } catch { continue; }
    throw Error('Expected configuration failure');
  }
});
