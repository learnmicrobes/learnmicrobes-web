import { describe, expect, it } from '@jest/globals';
import { getDailyQuestion, relatedLinkTargets } from './dailyQuestion';
import {
  getLocalDateStamp,
  getRecentDateStamps,
  isValidDateStamp,
  shiftDateStamp
} from './dailyRotation';
import { learnIndex, visualIndex } from './contentIndex.generated';

const START = '2026-12-01';

describe('daily question rotation', () => {
  it('is deterministic for a given date', () => {
    expect(getDailyQuestion(START).question.id).toBe(getDailyQuestion(START).question.id);
  });

  it('only ever serves published questions', () => {
    for (let day = 0; day < 400; day += 1) {
      expect(getDailyQuestion(shiftDateStamp(START, day)).question.status).toBe('published');
    }
  });

  // Slots are proportional to pool size, which puts the tightest pool (virology)
  // past 370 days. A year is the promise the feature makes; if this fails, a pool
  // has been given more slots than it holds questions.
  it('does not repeat a question within a year', () => {
    const seen = new Map<string, string>();
    for (let day = 0; day < 365; day += 1) {
      const stamp = shiftDateStamp(START, day);
      const { id } = getDailyQuestion(stamp).question;
      expect(seen.has(id)).toBe(false);
      seen.set(id, stamp);
    }
    expect(seen.size).toBe(365);
  });

  it('never runs the same subject two days running', () => {
    for (let day = 0; day < 60; day += 1) {
      const today = getDailyQuestion(shiftDateStamp(START, day)).pool;
      const tomorrow = getDailyQuestion(shiftDateStamp(START, day + 1)).pool;
      expect(today).not.toBe(tomorrow);
    }
  });

  it('varies the subject across any single week', () => {
    for (let offset = 0; offset < 20; offset += 1) {
      const pools = new Set(
        Array.from({ length: 7 }, (_, day) => getDailyQuestion(shiftDateStamp(START, offset + day)).pool)
      );
      expect(pools.size).toBeGreaterThanOrEqual(4);
    }
  });

  it('follows the weighting over a full cycle', () => {
    const counts: Record<string, number> = {};
    for (let day = 0; day < 20; day += 1) {
      const { pool } = getDailyQuestion(shiftDateStamp(START, day));
      counts[pool] = (counts[pool] ?? 0) + 1;
    }
    expect(counts).toEqual({
      bacteriology: 8,
      parasitology: 4,
      mycology: 3,
      virology: 2,
      mycobacteriology: 2,
      procedures: 1
    });
  });

  // The bank stores the correct answer first in 420 of 460 published questions.
  // Unshuffled, the daily question is answerable without reading it.
  it('spreads the correct answer across the choices', () => {
    const positions: Record<number, number> = {};
    for (let day = 0; day < 365; day += 1) {
      const daily = getDailyQuestion(shiftDateStamp(START, day));
      expect(daily.answerIndex).toBeGreaterThanOrEqual(0);
      expect(daily.choices).toHaveLength(daily.question.choices.length);
      expect([...daily.choices].sort()).toEqual([...daily.question.choices].sort());
      positions[daily.answerIndex] = (positions[daily.answerIndex] ?? 0) + 1;
    }
    // Four choices over 365 days: no slot should hold even half of them.
    Object.values(positions).forEach((count) => expect(count).toBeLessThan(182));
    expect(Object.keys(positions).length).toBeGreaterThanOrEqual(4);
  });

  it('keeps the choice order stable for a given date', () => {
    const stamp = shiftDateStamp(START, 11);
    expect(getDailyQuestion(stamp).choices).toEqual(getDailyQuestion(stamp).choices);
  });

  // Every page the override and fallback tables name must exist, or a day links
  // into a 404. This is the check that lets the tables be edited safely.
  it('points only at pages that exist', () => {
    const slugs = new Set([
      ...visualIndex.map((page) => `/visuals/${page.slug}`),
      ...learnIndex.map((topic) => `/learn/${topic.slug}`)
    ]);
    relatedLinkTargets().forEach((path) => expect(slugs.has(path)).toBe(true));
  });

  it('gives every day a link', () => {
    for (let day = 0; day < 365; day += 1) {
      const { related } = getDailyQuestion(shiftDateStamp(START, day));
      expect(related).not.toBeNull();
      expect(related?.path).toMatch(/^\/(visuals|learn)\/[a-z0-9-]+$/);
    }
  });
});

describe('date helpers', () => {
  it('rejects dates that do not exist', () => {
    expect(isValidDateStamp('2026-02-31')).toBe(false);
    expect(isValidDateStamp('2026-13-01')).toBe(false);
    expect(isValidDateStamp('26-01-01')).toBe(false);
    expect(isValidDateStamp('not-a-date')).toBe(false);
    expect(isValidDateStamp('2026-02-28')).toBe(true);
  });

  it('crosses month and year boundaries', () => {
    expect(shiftDateStamp('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDateStamp('2027-01-01', -1)).toBe('2026-12-31');
    expect(shiftDateStamp('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('reads a local date rather than a UTC one', () => {
    expect(getLocalDateStamp(new Date(2026, 10, 29))).toBe('2026-11-29');
  });

  it('lists recent stamps newest first', () => {
    expect(getRecentDateStamps('2026-12-01', 3)).toEqual(['2026-12-01', '2026-11-30', '2026-11-29']);
  });
});
