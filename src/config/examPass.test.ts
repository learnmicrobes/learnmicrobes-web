import { expect, test, jest } from '@jest/globals';

function loadConfig(link: string, price: string) {
  process.env.REACT_APP_EXAM_PASS_LINK = link;
  process.env.REACT_APP_EXAM_PASS_PRICE = price;
  let config: typeof import('./examPass') | undefined;
  jest.isolateModules(() => { config = require('./examPass'); });
  return config!;
}

const LINK = 'https://buy.stripe.com/test_link';

test('the 90-day price has a rounded daily equivalent and no founding promotion', () => {
  const config = loadConfig(LINK, '$11.99');
  expect(config.EXAM_PASS_PRICE).toBe('$11.99');
  expect(config.EXAM_PASS_DAILY_NOTE).toBe('About 13¢ a day');
  expect(config.foundingPriceNote(new Date(2026, 11, 21))).toBeNull();
  expect(config.foundingPriceNote(new Date(2027, 3, 30))).toBeNull();
});

test('the numeric release setting displays the full USD price and daily estimate', () => {
  const config = loadConfig(LINK, '11.99');
  expect(config.EXAM_PASS_PRICE).toBe('$11.99');
  expect(config.EXAM_PASS_DAILY_NOTE).toBe('About 13\u00a2 a day');
});

test('the daily estimate follows the displayed price', () => {
  expect(loadConfig(LINK, '$18').EXAM_PASS_DAILY_NOTE).toBe('About 20¢ a day');
  expect(loadConfig(LINK, '$14.99').EXAM_PASS_DAILY_NOTE).toBe('About 17¢ a day');
});

test('the daily rate stays hidden for unavailable or unrecognized prices', () => {
  expect(loadConfig('', '$11.99').EXAM_PASS_DAILY_NOTE).toBeNull();
  for (const price of ['', '$0', '$11.999', 'EUR 11.99', '$11.99 monthly']) {
    expect(loadConfig(LINK, price).EXAM_PASS_DAILY_NOTE).toBeNull();
  }
});

test('checkout transmits only an opaque reference', () => {
  const { buildExamPassCheckoutUrl } = loadConfig(LINK + '?prefilled_email=unused&foo=bar#x', '$12');
  const reference = 'lm_' + 'b'.repeat(32);
  expect(buildExamPassCheckoutUrl(reference)).toBe(LINK + '?client_reference_id=' + reference);
  expect(() => buildExamPassCheckoutUrl('test-user')).toThrow();
});
