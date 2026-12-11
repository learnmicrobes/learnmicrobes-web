import { describe, expect, it } from '@jest/globals';
import { questionBank } from '../../data/questionBank';
import type { QuestionBankItem } from '../../data/questionBank';
import {
  MOCK_EXAM_LENGTH,
  buildSchedule,
  pickQuestion,
  planBlueprint,
  reviseAnswer,
  summarizeExam,
  targetDifficulty,
  toggleFlag,
  updateAbility
} from './mockExamEngine';
import type { MockResponse } from './mockExamEngine';

// A seeded generator so every run of the suite picks the same questions.
const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

const published = questionBank.filter((question) => question.status === 'published');

const runExam = (answer: (question: QuestionBankItem, index: number) => boolean, seed = 7) => {
  const random = seeded(seed);
  const schedule = buildSchedule(planBlueprint(published), random);
  const used = new Set<string>();
  const asked: QuestionBankItem[] = [];
  let ability = 0;

  schedule.forEach((area, index) => {
    const question = pickQuestion({ pool: published, area, ability, usedIds: used, seenIds: new Set(), random });
    if (!question) {
      throw new Error(`no question for slot ${index}`);
    }
    used.add(question.id);
    asked.push(question);
    ability = updateAbility(ability, question.difficulty, answer(question, index));
  });

  return { asked, ability, schedule };
};

describe('planBlueprint', () => {
  it('fills exactly 100 questions from the published bank', () => {
    const plan = planBlueprint(published);
    const total = Object.values(plan).reduce((sum, count) => sum + count, 0);
    expect(total).toBe(MOCK_EXAM_LENGTH);
  });

  it('never asks an area for more questions than it has', () => {
    const plan = planBlueprint(published);
    Object.entries(plan).forEach(([area, count]) => {
      const available = published.filter((question) => question.area === area).length;
      expect(count).toBeLessThanOrEqual(available);
    });
  });

  it('keeps bacteriology near half the exam', () => {
    const plan = planBlueprint(published);
    expect(plan['analytic-bacteriology']).toBeGreaterThanOrEqual(45);
    expect(plan['analytic-bacteriology']).toBeLessThanOrEqual(55);
  });
});

describe('ability estimate', () => {
  it('starts at intermediate', () => {
    expect(targetDifficulty(0)).toBe('intermediate');
  });

  it('moves up after correct answers and down after misses', () => {
    expect(updateAbility(0, 'intermediate', true)).toBeGreaterThan(0);
    expect(updateAbility(0, 'intermediate', false)).toBeLessThan(0);
  });

  it('does not reset after one miss at the top level', () => {
    let ability = 0;
    for (let i = 0; i < 10; i += 1) {
      ability = updateAbility(ability, targetDifficulty(ability), true);
    }
    expect(targetDifficulty(ability)).toBe('advanced');
    const afterMiss = updateAbility(ability, 'advanced', false);
    expect(afterMiss).toBeGreaterThan(0);
  });

  it('rewards a hard question more than an easy one', () => {
    const fromHard = updateAbility(0, 'advanced', true);
    const fromEasy = updateAbility(0, 'beginner', true);
    expect(fromHard).toBeGreaterThan(fromEasy);
  });
});

describe('a full exam', () => {
  it('asks 100 different questions', () => {
    const { asked } = runExam(() => true);
    expect(asked).toHaveLength(MOCK_EXAM_LENGTH);
    expect(new Set(asked.map((question) => question.id)).size).toBe(MOCK_EXAM_LENGTH);
  });

  it('follows the schedule area for every slot', () => {
    const { asked, schedule } = runExam(() => true);
    asked.forEach((question, index) => {
      expect(question.area).toBe(schedule[index]);
    });
  });

  it('climbs to advanced for a learner who gets everything right', () => {
    const { asked, ability } = runExam(() => true);
    expect(targetDifficulty(ability)).toBe('advanced');
    const lateAdvanced = asked.slice(50).filter((question) => question.difficulty === 'advanced').length;
    expect(lateAdvanced).toBeGreaterThan(30);
  });

  it('settles at foundation for a learner who misses everything', () => {
    const { ability } = runExam(() => false);
    expect(targetDifficulty(ability)).toBe('beginner');
  });

  it('prefers questions from no earlier attempt', () => {
    const random = seeded(3);
    const area = 'analytic-bacteriology';
    const inArea = published.filter((question) => question.area === area && question.difficulty === 'intermediate');
    const seen = new Set(inArea.slice(0, inArea.length - 1).map((question) => question.id));
    const picked = pickQuestion({ pool: published, area, ability: 0, usedIds: new Set(), seenIds: seen, random });
    expect(picked && seen.has(picked.id)).toBe(false);
  });
});

describe('summarizeExam', () => {
  it('counts an unanswered question as missed out of the full length', () => {
    const responses: MockResponse[] = [
      { id: 'a', area: 'analytic-bacteriology', difficulty: 'intermediate', choices: [], selected: 'x', correct: true },
      { id: 'b', area: 'analytic-mycology', difficulty: 'advanced', choices: [], selected: 'y', correct: false }
    ];
    const summary = summarizeExam(responses, 0);
    expect(summary.correct).toBe(1);
    expect(summary.percent).toBe(1);
    expect(summary.answered).toBe(2);
    expect(summary.weakAreas).toEqual(['Mycology']);
  });
});

describe('review', () => {
  const served: MockResponse[] = [
    { id: 'a', area: 'analytic-bacteriology', difficulty: 'intermediate', choices: ['x', 'y'], selected: 'x', correct: true },
    { id: 'b', area: 'analytic-mycology', difficulty: 'advanced', choices: ['y', 'z'], selected: 'y', correct: false }
  ];

  it('rescores a changed answer without touching the served questions', () => {
    const revised = reviseAnswer(served, 'b', 'z', 'z');
    expect(revised.map((response) => response.id)).toEqual(['a', 'b']);
    expect(revised[1]).toEqual({ ...served[1], selected: 'z', correct: true });
    expect(revised[0]).toBe(served[0]);
    expect(summarizeExam(revised, 0).correct).toBe(2);
  });

  it('can change a right answer to a wrong one', () => {
    const revised = reviseAnswer(served, 'a', 'y', 'x');
    expect(revised[0].correct).toBe(false);
    expect(summarizeExam(revised, 0).correct).toBe(0);
  });

  it('keeps the level reached from the questions as served', () => {
    const revised = reviseAnswer(served, 'b', 'z', 'z');
    expect(summarizeExam(revised, 0.4).levelReached).toBe(summarizeExam(served, 0.4).levelReached);
  });

  it('flags and unflags a question', () => {
    expect(toggleFlag([], 'a')).toEqual(['a']);
    expect(toggleFlag(['a', 'b'], 'a')).toEqual(['b']);
  });
});
