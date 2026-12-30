import { expect, test } from '@jest/globals';
import { existsSync, readdirSync } from 'fs';
import { isFree, labRuns } from '../../data/labRun';
import { heroClips } from './HeroClip';

test('every home clip exists and comes from a free episode', () => {
  const free = labRuns.filter(isFree).map((run) => run.slug);
  for (const slug of heroClips) {
    expect(free).toContain(slug);
    expect(existsSync(`public/brand/lab-run-clip-${slug}.webp`)).toBe(true);
  }
  const files = readdirSync('public/brand').filter((file) => file.startsWith('lab-run-clip-') && file.endsWith('.mp4'));
  expect(files.sort()).toEqual(heroClips.map((slug) => `lab-run-clip-${slug}.mp4`).sort());
});
