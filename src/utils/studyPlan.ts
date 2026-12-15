export interface Plan { exam: string; date: string; days: number[]; reminder: string }
type Activity = Record<string, Record<string, { subject: string; correct: boolean }>>;
const planKey = 'lm.plan.v1';
const logKey = 'lm.activity.v1';

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

export function dayKey(d = new Date(), offset = 0) {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + offset)).toISOString().slice(0,10);
}

export function remaining(date: string, today = dayKey()) {
  return (Date.parse(date) - Date.parse(today)) / 86400000;
}

export const getPlan = () => read<Plan | null>(planKey, null);
export function savePlan(plan: Plan | null) {
  if (plan) localStorage.setItem(planKey, JSON.stringify(plan));
  else localStorage.removeItem(planKey);
}
export const getLog = () => read<Activity>(logKey, {});
export function logStudy(id: string, subject: string, correct: boolean) {
  try {
    const log = getLog();
    const today = dayKey();
    if (!log[today]) log[today] = {};
    if (log[today][id]) return;
    log[today][id] = { subject, correct };
    localStorage.setItem(logKey, JSON.stringify(log));
  } catch { /* Storage failures must never interrupt practice. */ }
}

export function reminderDue(plan: Plan, now: Date, log: Activity) {
  const today = dayKey(now);
  return !!plan.reminder && today < plan.date && !log[today] &&
    plan.days.includes((now.getDay()+6)%7) && now.toTimeString().slice(0,5) >= plan.reminder;
}
