import { expect, test } from '@jest/globals';
import { selectCheck } from './selectCheck';
import { atlasPages } from '../../data/atlasPages';
import { benchAreaKey } from '../../data/benchAreas';

test('all Atlas subjects have published questions and stable answer order', () => {
  for (const subject of ['bacteriology','mycology','parasitology','virology']) {
    for (const page of atlasPages) {
      const q = selectCheck(page.slug, page.title, subject);
      expect(q?.status).toBe('published');
      if (!q) throw Error(subject);
      expect(benchAreaKey[q.area]).toBe(subject);
      expect(q.choices).toContain(q.answer);
      expect(selectCheck(page.slug, page.title, subject)?.choices).toEqual(q.choices);
    }
  }
});
