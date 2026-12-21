import { useStudyStorage } from '../hooks/useStudyStorage';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dayKey, getLog, getPlan, remaining, reminderDue } from '../utils/studyPlan';
export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 30000);
    window.addEventListener('focus', tick);
    window.addEventListener('storage', tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
      window.removeEventListener('storage', tick);
    };
  }, []);
  return now;
}

export function PlanShortcut() {
  const now = useClock();
  const storage = useStudyStorage();
  const plan = getPlan(storage);
  const left = plan && remaining(plan.date, dayKey(now));
  const due = plan && reminderDue(plan, now, getLog(storage));
  return <Link to="/study-plan" className="plan-shortcut">
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13" /></svg>
    <span>{due ? 'Ready for today’s review?' : left === 0 ? 'Exam day' : left && left > 0 ? left + (left === 1 ? ' day' : ' days') + ' until ' + plan?.exam : 'Exam countdown'}</span>
    <strong>{plan ? 'My study plan' : 'Set exam date'}</strong>
  </Link>;
}
