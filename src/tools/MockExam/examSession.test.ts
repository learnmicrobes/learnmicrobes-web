import { expect, test } from '@jest/globals';
import { questionBank } from '../../data/questionBank';
import { studyStorage } from '../../utils/studyStorage';
import { summarizeExam, reviseAnswer, updateAbility } from './mockExamEngine';
import { activateExam, commitCurrent, durationMs, restoreExam, scoreAt, STATE_KEY, type ExamState } from './examSession';

const q = questionBank.filter(item => item.status === 'published')[0];
const bank = new Map([[q.id, q]]);
const store = studyStorage('test');
const start = Date.UTC(2026, 11, 20);
const pending: ExamState = {
  version: 2, attemptId: '11111111-1111-4111-8111-111111111111', kind: 'free', status: 'pending',
  startedAt: 0, deadline: durationMs, finishedAt: null, timedOut: false,
  schedule: Array(100).fill(q.area), ability: 0, saved: false, flagged: [],
  responses: [{ id: q.id, choices: [...q.choices].reverse(), area: q.area, difficulty: q.difficulty, selected: null, correct: false }]
};
const stamp = (dt: number) => new Date(start + dt).toISOString();
const active = activateExam(pending, 'free', stamp(0), stamp(0), start);
const selected = { ...active, flagged: [q.id], responses: reviseAnswer(active.responses, q.id, q.answer, q.answer) };
function reload(state: ExamState) {
  store.setItem(STATE_KEY, JSON.stringify(state));
  return restoreExam(store, bank);
}

test('lost start acknowledgement keeps the request, first choices and original deadline', () => {
  expect(reload(pending)).toEqual(pending);
  const resumed = activateExam(pending, 'pass', stamp(0), stamp(41000), start + 41000);
  expect(resumed).toEqual({ ...active, kind: 'pass' });
  expect(resumed.deadline).toBe(start + 150 * 60000);
  expect(() => activateExam(pending, 'free', stamp(0), 'invalid', start)).toThrow();
});

test('reload preserves shuffled choices, selection and flag and recalculates correctness', () => {
  expect(reload({ ...selected, responses: [{ ...selected.responses[0], correct: false }] })).toEqual(selected);
  expect(reload({ ...selected, status: 'reviewing' })).toEqual({ ...selected, status: 'reviewing' });
});

test('a pre-deadline choice counts before Next on early review or timeout', () => {
  const early = commitCurrent(selected);
  const expired = scoreAt(selected, selected.deadline + 3600000);
  expect(early.responses).toEqual(expired.responses);
  expect(early.ability).toBe(updateAbility(0, q.difficulty, true));
  expect(expired.ability).toBe(early.ability);
  expect(expired.timedOut).toBe(true);
  expect(expired.finishedAt).toBe(selected.deadline);
  expect(reload(expired)).toEqual(expired);
  expect(summarizeExam(expired.responses, expired.ability)).toMatchObject({ correct: 1, answered: 1, percent: 1, total: 100 });
});

test('review edits change scoring without advancing the adaptive path twice', () => {
  const review: ExamState = { ...commitCurrent(selected), status: 'reviewing' };
  const wrong = q.choices.find(choice => choice !== q.answer)!;
  const finished = scoreAt({ ...review, responses: reviseAnswer(review.responses, q.id, wrong, q.answer) }, active.deadline - 1);
  expect(finished.ability).toBe(review.ability);
  expect(finished.responses[0].correct).toBe(false);
  expect(finished.timedOut).toBe(false);
  expect(scoreAt(review, active.deadline).timedOut).toBe(true);
});

test('an unanswered question never earns credit or creates a weak subject', () => {
  const done = scoreAt({ ...active, flagged: [q.id] }, active.deadline);
  expect(done.responses).toEqual([]);
  expect(done.flagged).toEqual([]);
  expect(reload(done)).toEqual(done);
  const score = summarizeExam([{ ...active.responses[0], correct: true }], 0);
  expect(score).toMatchObject({ correct: 0, answered: 0, percent: 0, byArea: [], weakAreas: [] });
});

test('unreadable, inconsistent and retired attempts never auto-score or auto-start', () => {
  store.setItem(STATE_KEY, '{');
  expect(restoreExam(store, bank)).toBe('invalid');
  for (const broken of [
    { deadline: selected.deadline + 1 }, { responses: [] }, { schedule: [] }, { flagged: ['bad'] },
    { responses: [null] }, { responses: [...selected.responses, ...selected.responses] },
    { responses: [{ ...selected.responses[0], selected: 'unknown' }] },
    { responses: [{ ...selected.responses[0], choices: [] }] }, { status: 'finished' }, { saved: true }
  ]) expect(reload({ ...selected, ...broken } as ExamState)).toBe('invalid');
  reload(selected);
  expect(restoreExam(store, new Map())).toBe('invalid');
});
