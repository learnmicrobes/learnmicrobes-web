import { beforeEach, expect, test } from '@jest/globals';
import { getPlan, savePlan, getLog, logStudy, dayKey } from './studyPlan';
import {
  clearGuestStudy, finishGuestStudy, guestStudy, hasQuizWork,
  quizStateKey, requestGuestQuizTransfer, starterKey, studyStorage
} from './studyStorage';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

test('A to guest to B to A isolates all locally saved progress, including legacy and delayed writes', () => {
  const a = studyStorage('a');
  const b = studyStorage('b');
  const keys = [quizStateKey, starterKey, 'learnmicrobes_mock_exam_state', 'learnmicrobes_mock_exam_seen',
    'lm.caseLibrary.v1', 'learnmicrobes_mastered_topics', 'learnmicrobes_daily_streak', 'learnmicrobes_flashcard_progress'];
  for (const key of keys) {
    localStorage.setItem(key, 'unknown');
    expect(a.getItem(key)).toBeNull();
    a.setItem(key, 'first');
    expect(guestStudy.getItem(key)).toBeNull();
    guestStudy.setItem(key, 'guest');
    expect(b.getItem(key)).toBeNull();
    b.setItem(key, 'second');
  }
  clearGuestStudy();
  const delayedWrite = () => a.setItem(quizStateKey, 'late');
  delayedWrite();
  for (const key of keys) {
    expect(guestStudy.getItem(key)).toBeNull();
    expect(studyStorage('b').getItem(key)).toBe('second');
    expect(studyStorage('a').getItem(key)).toBe(key === quizStateKey ? 'late' : 'first');
    expect(localStorage.getItem(key)).toBe('unknown');
  }
});

test('plans and activity stay with the correct learner', () => {
  const a = studyStorage('a');
  const plan = { date: '2027-01-30', exam: 'MLS', days: [1], reminder: '' };
  savePlan(a, plan);
  logStudy(a, 'q1', 'practice', true);
  expect(getPlan(studyStorage('b'))).toBeNull();
  expect(getLog(guestStudy)).toEqual({});
  expect(getPlan(studyStorage('a'))).toEqual(plan);
  expect(getLog(a)[dayKey()].q1.correct).toBe(true);
});

test('guest work needs opt-in and never resets the browser allowance', () => {
  const count = 'learnmicrobes_study_quiz_guest_answer_count';
  localStorage.setItem(count, '15');
  guestStudy.setItem(quizStateKey, JSON.stringify({ answeredIds: ['one'] }));
  finishGuestStudy('a');
  expect(studyStorage('a').getItem(quizStateKey)).toBeNull();
  expect(guestStudy.getItem(quizStateKey)).toBeNull();
  expect(localStorage.getItem(count)).toBe('15');
});

test('opt-in transfers only quiz work and never replaces an existing attempt', () => {
  const a = studyStorage('a');
  a.setItem(starterKey, '["existing"]');
  guestStudy.setItem(starterKey, '["guest"]');
  guestStudy.setItem(quizStateKey, JSON.stringify({ answeredIds: ['one'] }));
  guestStudy.setItem('learnmicrobes_mock_exam_state', 'never');
  requestGuestQuizTransfer(true);
  finishGuestStudy('a');
  expect(a.getItem(starterKey)).toBe('["existing"]');
  expect(hasQuizWork(a, quizStateKey)).toBe(true);
  expect(a.getItem('learnmicrobes_mock_exam_state')).toBeNull();
  finishGuestStudy('b');
  expect(studyStorage('b').getItem(quizStateKey)).toBeNull();
});
