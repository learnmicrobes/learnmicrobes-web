import { expect, test, jest } from '@jest/globals';

const base = 'https://buy.stripe.com/test_';
const reference = 'lm_' + 'b'.repeat(32);
function loadConfig(short = base + 'short', medium = base + 'medium', long = base + 'long') {
  const env = process.env;
  process.env = { ...env, REACT_APP_EXAM_PASS_LINK_30: short,
    REACT_APP_EXAM_PASS_LINK_90: medium, REACT_APP_EXAM_PASS_LINK_180: long };
  let config: typeof import('./examPass') | undefined;
  try {
    jest.isolateModules(() => { config = require('./examPass'); });
    return config!;
  } finally {
    process.env = env;
  }
}

test('each one-time price and daily equivalent use the purchased length', () => {
  const config = loadConfig();
  expect(config.EXAM_PASSES.map(p => [p.days, p.price, p.dailyNote])).toEqual([
    [30, '$5.99', 'About 20¢ a day'], [90, '$11.99', 'About 13¢ a day'], [180, '$17.99', 'About 10¢ a day']
  ]);
  expect(config.foundingPriceNote()).toBeNull();
});

test('three distinct Stripe checkouts carry only the server-issued reference', () => {
  const { buildExamPassCheckoutUrl } = loadConfig(base + 'short?prefilled_email=unused&foo=bar#x');
  for (const [days, path] of [[30, 'short'], [90, 'medium'], [180, 'long']] as const) {
    expect(buildExamPassCheckoutUrl(reference, days)).toBe(base + path + '?client_reference_id=' + reference);
    expect(() => buildExamPassCheckoutUrl('test-user', days)).toThrow();
  }
});

test('missing, duplicate and unsafe links never fall back to the wrong term', () => {
  expect(loadConfig('', '', '').EXAM_PASS_ON_SALE).toBe(false);
  for (const bad of ['', 'https://buy.stripe.com/', 'https://buy.stripe.com.evil.invalid/abc',
    'https://bad@buy.stripe.com/abc', base + 'medium?changed=1']) {
    const config = loadConfig(bad);
    expect(() => config.buildExamPassCheckoutUrl(reference, 30)).toThrow();
    expect(config.buildExamPassCheckoutUrl(reference, 180)).toContain(base + 'long');
  }
});
