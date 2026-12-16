import { expect, test } from '@jest/globals';
import { practiceFocus } from './practiceFocus';

const miss = { area: 'analytic-mycology' as const, selected: 'a', correct: false };
test('only chosen, incorrect answers contribute to a practice recommendation', () => {
  expect(practiceFocus([])).toBeNull();
  expect(practiceFocus([{ ...miss, correct: true }, { ...miss, selected: null }])).toBeNull();
});
test('the area with most missed answers maps to a Study Quiz category', () => {
  expect(practiceFocus([miss, {...miss,area:'preanalytic-procedures'}, miss])).toMatchObject({
    path: '/study-quiz?category=mycology', count: 2
  });
  expect(practiceFocus([{...miss,area:'postanalytic-procedures'}])?.path).toBe('/study-quiz?category=postanalytics');
});
