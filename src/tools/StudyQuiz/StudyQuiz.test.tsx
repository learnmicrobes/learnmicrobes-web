import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { quizStateKey, studyStorage } from '../../utils/studyStorage';
import QuizEntry from './StudyQuiz';
import { restoreReview, selectDrills } from './quizRound';

const mockSave = jest.fn((_row: unknown) => Promise.resolve({ ok: true, message: 'Saved' }));
const mockUser = { id: 'student' };
jest.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: mockUser }) }));
jest.mock('../../lib/supabaseClient', () => ({ supabase: null }));
jest.mock('../../hooks/useQuizHistory', () => ({ useQuizHistory: () => ({ saveQuizAttempt: mockSave }) }));
jest.mock('../../data/questionBank', () => ({
  questionBank: ['one', 'two', 'three'].map(id => ({
    id, prompt: 'Prompt ' + id, area: 'analytic-bacteriology', difficulty: 'intermediate',
    choices: ['yes', 'no'], answer: 'yes', status: 'published', source: 'Fixture', explanation: 'Reason ' + id
  }))
}));

let root: Root;
let el: HTMLDivElement;
const store = studyStorage(mockUser.id);
const select = (selector: string) => el.querySelector<HTMLButtonElement>(selector)!;
const click = async (selector: string) => {
  await act(async () => { select(selector).click(); });
};
const review = '.study-quiz-review';
const right = '.study-quiz-choices [aria-label="yes"]';
const wrong = '.study-quiz-choices [aria-label="no"]';
const next = '.study-quiz-actions button:last-child';
const reload = (key: string) => act(() => {
  root.render(<MemoryRouter key={key} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><QuizEntry /></MemoryRouter>);
});

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  sessionStorage.clear();
  mockSave.mockReset().mockResolvedValue({ ok: true, message: 'Saved' });
  el = document.createElement('div');
  document.body.appendChild(el);
  root = createRoot(el);
  store.setItem(quizStateKey, JSON.stringify({
    answeredIds: ['one', 'two'], correctIds: [], questionIndex: 1,
    missedAttempts: ['one', 'two'].map(questionId => ({ questionId, correctAnswer: 'yes', selectedAnswer: 'no' }))
  }));
  window.scrollTo = () => undefined;
  window.matchMedia = () => ({ matches: true } as MediaQueryList);
  window.HTMLElement.prototype.scrollIntoView = () => undefined;
  reload('first');
});

afterEach(() => {
  act(() => root.unmount());
  el.remove();
});

async function start() {
  await click(review);
  expect(select('.study-quiz-progress-track').getAttribute('aria-valuenow')).toBe('0');
  act(() => { document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
  expect(select('.study-quiz-missed-panel')).toBeNull();
  expect(document.activeElement).toBe(select(review));
  expect(mockSave).not.toHaveBeenCalled();
}

test('review is independent, stable through reload and saved once on completion', async () => {
  await start();
  await click(right);
  expect(select('.study-quiz-feedback.correct p').textContent).toBe('Reason one');
  expect(select('.study-quiz-save').disabled).toBe(true);
  reload('halfway');
  expect(select('.study-quiz-feedback.correct p').textContent).toBe('Reason one');
  await click(next);
  expect(select('.study-quiz-feedback')).toBeNull();
  expect(mockSave).not.toHaveBeenCalled();
  await click(wrong);
  expect(select('.study-quiz-feedback.incorrect p').textContent).toBe('Reason two');
  expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({
    questionCount: 2, correctCount: 1, missedCount: 1, scorePercent: 50, quizName: 'Study Quiz - Missed Review'
  }));
  reload('complete');
  expect(select('.study-quiz-save').disabled).toBe(true);
  await click(next);
  expect(select(review).textContent).toContain('(1)');
  expect(select('.study-quiz-score-card strong').textContent).toBe('0/2');
  expect(mockSave).toHaveBeenCalledTimes(1);
});

test('last correction keeps its feedback and clears only the future queue', async () => {
  await start();
  await click(right);
  await click(next);
  await click(right);
  expect(select('.study-quiz-feedback.correct p').textContent).toBe('Reason two');
  expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ questionCount: 2, correctCount: 2, missedCount: 0 }));
  expect(select(review).disabled).toBe(false);
  await click(next);
  expect(select(review).disabled).toBe(true);
  expect(mockSave).toHaveBeenCalledTimes(1);
});

test('opening, leaving, and skipping questions cannot manufacture results', async () => {
  await start();
  await click(next);
  await click(right);
  await click(next);
  expect(select('.study-quiz-card h2').textContent).toBe('Prompt one');
  await click(review);
  reload('back');
  expect(mockSave).not.toHaveBeenCalled();
});

test('a failed history write can be retried without changing the score', async () => {
  mockSave.mockResolvedValueOnce({ ok: false, message: 'Connection interrupted' });
  await start();
  await click(wrong);
  await click(next);
  await click(right);
  expect(select('.study-quiz-save').disabled).toBe(false);
  await click('.study-quiz-save');
  expect(mockSave).toHaveBeenCalledTimes(2);
  expect(mockSave.mock.calls[0]).toEqual(mockSave.mock.calls[1]);
  expect(select('.study-quiz-save').disabled).toBe(true);
});

test('retired items cannot be restored as completed questions', () => {
  expect(restoreReview({ ids: ['retired'], answers: { retired: 'yes' }, returnIndex: 0 }, new Map())).toBeNull();
});

test('generated conflicts are withheld, equivalent copies collapse and authored prompts win', () => {
  const q = (prompt: string, answer: string) => ({ prompt, answer });
  expect(selectDrills([{ prompt: 'Original' }], [
    q(' original ', 'a'), q('One', 'a'), q('One', 'b'), q('One', 'a'),
    q('Two words', 'a'), q('TWO   words', 'a')
  ])).toEqual([q('Two words', 'a')]);
});
