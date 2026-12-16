import { matchesExamPass } from './matchesExamPass.ts';

Deno.test('accepts the configured link as a Stripe id or expanded object', () => {
  for (const value of ['plink_123', {id:'plink_123'}]) {
    if (!matchesExamPass(value, 'plink_123')) throw Error('Expected match');
  }
});
Deno.test('ignores unrelated and missing payment links', () => {
  for (const value of ['plink_124', {id:'plink_124'}, null, undefined, {}]) {
    if (matchesExamPass(value, 'plink_123')) throw Error('Unexpected match');
  }
});
Deno.test('invalid deployment configuration must cause a retry', () => {
  for (const value of ['', undefined, 'https://buy.stripe.com/example']) {
    try { matchesExamPass(null, value); } catch { continue; }
    throw Error('Expected configuration failure');
  }
});
