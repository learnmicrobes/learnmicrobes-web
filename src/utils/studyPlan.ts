import type { StudyStorage } from '../utils/studyStorage';
export interface Plan { exam: string; date: string; days: number[]; reminder: string }
type Activity = Record<string, Record<string, { subject: string; correct: boolean }>>;
const planKey = 'lm.plan.v1';
const logKey = 'lm.activity.v1';

function read<T>(storage: StudyStorage, key: string, fallback: T): T {
  try { return JSON.parse(storage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

export function dayKey(d = new Date(), offset = 0) {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + offset)).toISOString().slice(0,10);
}

export function remaining(date: string, today = dayKey()) {
  return (Date.parse(date) - Date.parse(today)) / 86400000;
}

export const getPlan = (storage: StudyStorage) => read<Plan | null>(storage, planKey, null);
export function savePlan(storage: StudyStorage, plan: Plan | null) {
  const saved = plan ? storage.setItem(planKey, JSON.stringify(plan)) : storage.removeItem(planKey);
  if (!saved) throw new Error('Study storage unavailable');
}
export const getLog = (storage: StudyStorage) => read<Activity>(storage, logKey, {});
export function logStudy(storage: StudyStorage, id: string, subject: string, correct: boolean) {
  logStudyBatch(storage, [{ id, subject, correct }]);
}

// Commit a reviewed exam in one write using the final selections.
export function logStudyBatch(storage: StudyStorage, items: { id: string; subject: string; correct: boolean }[]) {
  if (!items.length) return;
  try {
    const log = getLog(storage);
    const today = dayKey();
    if (!log[today]) log[today] = {};
    for (const { id, subject, correct } of items) {
      if (!log[today][id]) log[today][id] = { subject, correct };
    }
    storage.setItem(logKey, JSON.stringify(log));
  } catch { /* Storage failures must never interrupt practice. */ }
}

export function reminderDue(plan: Plan, now: Date, log: Activity) {
  const today = dayKey(now);
  return !!plan.reminder && today < plan.date && !log[today] &&
    plan.days.includes((now.getDay()+6)%7) && now.toTimeString().slice(0,5) >= plan.reminder;
}
