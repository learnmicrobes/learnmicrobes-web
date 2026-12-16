import { benchAreaKey } from '../../data/benchAreas';
import { MOCK_AREA_LABELS, type MockResponse } from './mockExamEngine';

// Count only answers the learner actually chose. A timeout alone says nothing about a subject.
export function practiceFocus(responses: Pick<MockResponse, 'selected' | 'correct' | 'area'>[]) {
  const misses = new Map<MockResponse['area'], number>();
  for (const response of responses) {
    if (response.correct || response.selected === null) continue;
    misses.set(response.area, (misses.get(response.area) ?? 0) + 1);
  }
  const top = Array.from(misses).sort((a,b) => b[1] - a[1])[0];
  if (!top) return null;
  return { label: MOCK_AREA_LABELS[top[0]], count: top[1], path: '/study-quiz?category=' + benchAreaKey[top[0]] };
}
