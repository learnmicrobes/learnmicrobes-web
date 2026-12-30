import { expect, jest, test } from '@jest/globals';
import { existsSync, readFileSync } from 'fs';
import { catalog } from '../../data/caseCatalog.generated';
import { glossaryEntries } from '../../data/glossaryData';
import { questionBank } from '../../data/questionBank';
import { reviewCases, reviewQuestions, reviewTerms } from './HeroShow';

jest.mock('../../lib/supabaseClient', () => ({ supabase: null }));

// The generated file only lists the paid split when the build turns it on, so
// read the list of free cases from the script that owns it.
const freeCases = /const free = (\[.*\]);/.exec(readFileSync('scripts/case-catalog.cjs', 'utf8'))?.[1] ?? '';

test('review tile cases match cases that are free without an Exam Pass', () => {
  for (const { image, title, finding, question } of reviewCases) {
    const match = catalog.find((item) => item.title === title);
    expect(freeCases).toContain(`'${match?.id}'`);
    const stage = match?.stages.find((item) => item.question === question);
    expect(stage?.findings).toContain(finding);
    expect(stage?.image?.src).toBe(image);
  }
});

test('review tile questions and terms match the published ones', () => {
  for (const [prompt, choices] of reviewQuestions) {
    const match = questionBank.find((item) => item.prompt === prompt && item.status === 'published');
    expect([...(match?.choices ?? [])].sort()).toEqual([...choices].sort());
  }
  for (const term of reviewTerms) expect(glossaryEntries.map((entry) => entry.term)).toContain(term);
});

test('every photo named in the tiles exists', () => {
  const source = readFileSync('src/components/Home/HeroShow.tsx', 'utf8');
  const found = Array.from(source.matchAll(/(parasite|fungus)\('([^']+)'\)/g));
  expect(found.length).toBe(22);
  for (const [, kind, file] of found) {
    expect(existsSync(`public/visual-atlas/photos/${kind === 'parasite' ? `parasitology/${file}-cdc-dpdx` : `mycology/${file}-cdc-phil`}.jpg`)).toBe(true);
  }
});
