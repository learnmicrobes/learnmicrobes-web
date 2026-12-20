import { expect, test, jest } from '@jest/globals';

function loadConfig(link: string, price: string) {
  process.env.REACT_APP_EXAM_PASS_LINK = link;
  process.env.REACT_APP_EXAM_PASS_PRICE = price;
  let config: typeof import('./examPass') | undefined;
  jest.isolateModules(() => { config = require('./examPass'); });
  return config!;
}

const LINK = 'https://buy.stripe.com/test_link';

test('founding note shows the next price and last day while on sale', () => {
  const { foundingPriceNote } = loadConfig(LINK, '$12');
  expect(foundingPriceNote(new Date(2026, 11, 19))).toBe('Founding price. Goes to $19 after April 30, 2027.');
  expect(foundingPriceNote(new Date(2027, 3, 30, 23, 59))).not.toBeNull();
});

test('founding note hides itself from the day after the last day', () => {
  const { foundingPriceNote } = loadConfig(LINK, '$12');
  expect(foundingPriceNote(new Date(2027, 4, 1, 0, 0))).toBeNull();
});

test('founding note stays hidden when the pass is not on sale or has no price', () => {
  expect(loadConfig('', '$12').foundingPriceNote(new Date(2026, 11, 19))).toBeNull();
  expect(loadConfig(LINK, '').foundingPriceNote(new Date(2026, 11, 19))).toBeNull();
});
