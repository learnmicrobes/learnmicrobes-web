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
  const plan = getPlan();
  const left = plan && remaining(plan.date, dayKey(now));
  const due = plan && reminderDue(plan, now, getLog());
  return <Link to="/study-plan" className="plan-shortcut">
    <span>{due ? 'Ready for today’s review?' : left === 0 ? 'Exam day' : left && left > 0 ? left + (left === 1 ? ' day' : ' days') + ' until ' + plan?.exam : 'Preparing for an exam?'}</span>
    <strong>{plan ? 'My study plan' : 'Set a countdown'} →</strong>
  </Link>;
}
