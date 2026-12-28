import type { QuestionBankItem } from '../../data/questionBank';
import { readStudyJson, type StudyStorage } from '../../utils/studyStorage';
import {
  MOCK_EXAM_LENGTH, MOCK_EXAM_SECONDS, MOCK_AREA_LABELS, updateAbility, type MockResponse
} from './mockExamEngine';

export const STATE_KEY = 'learnmicrobes_mock_exam_state';
export const durationMs = MOCK_EXAM_SECONDS * 1000;
export type ExamState = {
  version: 2;
  attemptId: string;
  kind: 'free' | 'pass';
  status: 'pending' | 'running' | 'reviewing' | 'finished';
  startedAt: number;
  deadline: number;
  finishedAt: number | null;
  timedOut: boolean;
  schedule: QuestionBankItem['area'][];
  ability: number;
  responses: MockResponse[];
  saved: boolean;
  flagged: string[];
};

// A navigation hint only. The exam page validates the saved state, checks the
// clock and handles any pending claim before resuming.
export function hasOpenExam(storage: StudyStorage) {
  const exam = readStudyJson<ExamState>(storage, STATE_KEY);
  return exam?.version === 2 && ['pending', 'running', 'reviewing'].includes(exam.status);
}

// Validate before mounting the timer or posting a result. Re-grade selections
// against the published bank, never a cached correctness flag.
export function restoreExam(storage: StudyStorage, bank: Map<string, QuestionBankItem>): ExamState | null | 'invalid' {
  const raw = storage.getItem(STATE_KEY);
  if (raw === null) return null;
  try {
    const state: ExamState = JSON.parse(raw);
    const { status, responses, startedAt, deadline, finishedAt, schedule, flagged } = state;
    if (state.version !== 2 || typeof state.attemptId !== 'string' ||
        !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(state.attemptId) ||
        !['free','pass'].includes(state.kind) || !['pending','running','reviewing','finished'].includes(status) ||
        !Number.isSafeInteger(startedAt) || !Number.isSafeInteger(deadline) ||
        (status === 'pending' ? startedAt !== 0 : startedAt <= 0) || deadline !== startedAt + durationMs ||
        !Array.isArray(schedule) || schedule.length !== MOCK_EXAM_LENGTH ||
        schedule.some(area => !Object.prototype.hasOwnProperty.call(MOCK_AREA_LABELS, area)) ||
        !Array.isArray(responses) || responses.length > schedule.length ||
        (status === 'running' && !responses.length) || (status === 'pending' && responses.length !== 1) ||
        !Number.isFinite(state.ability) || Math.abs(state.ability) > 2 ||
        typeof state.saved !== 'boolean' || typeof state.timedOut !== 'boolean' ||
        (status === 'finished'
          ? finishedAt === null || !Number.isSafeInteger(finishedAt) || finishedAt < startedAt || finishedAt > deadline ||
            state.timedOut !== (finishedAt === deadline)
          : finishedAt !== null || state.saved || state.timedOut)) return 'invalid';
    const ids = new Set<string>();
    for (let i = 0; i < responses.length; i++) {
      const response = responses[i];
      const q = bank.get(response.id);
      if (!q || ids.has(q.id) || q.area !== schedule[i] || response.area !== q.area || q.difficulty !== response.difficulty ||
          !Array.isArray(response.choices) || response.choices.length !== q.choices.length ||
          !q.choices.every(choice => response.choices.includes(choice)) ||
          (response.selected === null
            ? (status !== 'running' && status !== 'pending') || i !== responses.length - 1
            : !q.choices.includes(response.selected) || status === 'pending')) return 'invalid';
      ids.add(q.id);
      response.correct = response.selected === q.answer;
    }
    if (!Array.isArray(flagged) || flagged.some(id => !ids.has(id)) || new Set(flagged).size !== flagged.length) return 'invalid';
    if (status === 'running') {
      state.ability = responses.slice(0, -1).reduce((level, r) => updateAbility(level, r.difficulty, r.correct), 0);
    }
    return state;
  } catch { return 'invalid'; }
}

// A radio choice is already an answer. Next advances the adaptive path once.
// Review edits change the score, never the path already served.
export function commitCurrent(state: ExamState): ExamState {
  if (state.status !== 'running') return state;
  const last = state.responses[state.responses.length - 1];
  if (last.selected !== null) return { ...state, ability: updateAbility(state.ability, last.difficulty, last.correct) };
  return { ...state, responses: state.responses.slice(0, -1), flagged: state.flagged.filter(id => id !== last.id) };
}

export function scoreAt(state: ExamState, time: number): ExamState {
  const timedOut = time >= state.deadline;
  return {
    ...commitCurrent(state), status: 'finished', timedOut,
    finishedAt: timedOut ? state.deadline : Math.max(time, state.startedAt)
  };
}

export function activateExam(pending: ExamState, kind: ExamState['kind'], started: string, checked: string, now: number): ExamState {
  const elapsed = Date.parse(checked) - Date.parse(started);
  if (!Number.isFinite(elapsed) || elapsed < 0 || !['free', 'pass'].includes(kind)) throw new Error('Invalid start');
  const startedAt = now - elapsed;
  return { ...pending, status: 'running', kind, startedAt, deadline: startedAt + durationMs };
}
