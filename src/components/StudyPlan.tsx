import { useStudyStorage } from '../hooks/useStudyStorage';
import { trackEvent } from '../utils/analytics';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { dayKey, getLog, getPlan, Plan, remaining, reminderDue, savePlan } from '../utils/studyPlan';
import { useExamPass } from '../hooks/useExamPass';
import { useClock } from './PlanShortcut';
import './StudyPlan.css';

const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const exams = ['M(ASCP)', 'MLS(ASCP)', 'AMT', 'Philippine MTLE', 'Local board exam', 'Other exam'];
const display = (key: string) => new Date(key + 'T12:00:00').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
const subjects: Record<string,string> = { 'bench-tests':'Bench tests', 'organism-id':'Organism ID' };
const label = (s: string) => subjects[s] || s.charAt(0).toUpperCase() + s.slice(1);


export default function StudyPlan() {
  const now = useClock();
  const storage = useStudyStorage();
  const today = dayKey(now);
  const [plan, setPlan] = useState(() => getPlan(storage));
  const [editing, edit] = useState(!plan);
  const [draft, change] = useState<Plan>(plan || {exam:exams[0],date:'',days:[0,2,4,5],reminder:''});
  const [error, fail] = useState('');
  const {activeUntil} = useExamPass();
  const pro = !!activeUntil;
  const log = getLog(storage);
  const monday = -((now.getDay()+6)%7);
  const week = days.map((_,i) => dayKey(now, monday+i));
  const count = week.filter(key => log[key]).length;
  let streak = 0;
  while (log[dayKey(now,(log[today] ? 0 : -1)-streak)]) streak++;
  const recent = Array.from({length:7},(_,i)=>Object.values(log[dayKey(now,-i)] || {})).flat();
  const misses: Record<string,number> = {};
  recent.forEach(row => {
    if (!row.correct && row.subject !== 'mock') misses[row.subject] = (misses[row.subject] || 0)+1;
  });
  const topic = pro ? Object.keys(misses).sort((a,b)=>misses[b]-misses[a])[0] : undefined;
  const left = plan ? remaining(plan.date,today) : 0;
  const done = Object.keys(log[today] || {}).length;
  function persist(value: Plan | null) {
    try {
      savePlan(storage, value);
      if (value && !plan) trackEvent('study_plan_created');
      setPlan(value); edit(!value); fail('');
      if (!value) change({exam:exams[0],date:'',days:[0,2,4,5],reminder:''});
    } catch { fail('Browser storage is unavailable. Your changes could not be saved.'); }
  }
  return <main className="planner">
    <Link to="/">← Home</Link>
    <h1>My study plan</h1>
    {editing || !plan ? <form onSubmit={e=>{e.preventDefault();persist(draft);}}>
      <h2>When is your exam?</h2>
      <label>Exam<select value={draft.exam} onChange={e=>change({...draft,exam:e.target.value})}>{exams.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Exam date<input type="date" required min={today} value={draft.date} onChange={e=>change({...draft,date:e.target.value})}/></label>
      <fieldset><legend>Choose your study days</legend>
        <div className="plan-week">{days.map((day,i)=><button type="button" key={day} aria-pressed={draft.days.includes(i)}
          onClick={()=>change({...draft,days:draft.days.includes(i)?draft.days.filter(d=>d!==i):[...draft.days,i]})}>{day}</button>)}</div>
      </fieldset>
      <label className="plan-toggle"><input type="checkbox" checked={!!draft.reminder} onChange={e=>change({...draft,reminder:e.target.checked?'19:00':''})}/>Remind me in the app</label>
      {draft.reminder && <label>Local time<input type="time" required value={draft.reminder} onChange={e=>change({...draft,reminder:e.target.value})}/></label>}
      <p>On study days, a reminder appears on Home and here after your chosen time. We skip it if you’ve studied or reached exam day.</p>
      <button className="lm-btn lm-btn--primary" disabled={!draft.days.length}>Save study plan</button>
      {plan && <button type="button" className="plan-link" onClick={()=>{change(plan);edit(false);}}>Cancel</button>}
      {plan && <button type="button" className="plan-link" onClick={()=>persist(null)}>Remove countdown</button>}
    </form> : <>
      <section>
        <button className="plan-link" onClick={()=>edit(true)}>Edit plan</button>
        <span className="lm-kicker">{plan.exam} · {display(plan.date)}</span>
        <h2 className="plan-days">{left < 0 ? 'Exam date passed' : left === 0 ? 'Exam day' : left === 1 ? '1 day to go' : left+' days to go'}</h2>
        <p>{count} study {count === 1 ? 'day' : 'days'} this week · Goal {plan.days.length} · {streak}-day streak</p>
        <div className="plan-week">{week.map((key,i)=><div key={key} aria-current={today===key?'date':undefined}>{days[i]}
          <b className={log[key]?'studied':plan.days.includes(i)&&key<plan.date?'planned':''}>{log[key]?'✓':Number(key.slice(-2))}</b></div>)}</div>
        <small>✓ Studied &nbsp; · &nbsp; Outlined days are planned</small>
      </section>
      <div className="plan-pair">
        <section>
          <span className="lm-kicker">{pro ? 'Exam Pass · ' : ''}Today’s review</span>
          {left <= 0 ? <h2>{left === 0 ? 'Good luck today!' : 'Ready for a new goal?'}</h2> : <>
          <h2>{topic ? 'Revisit '+label(topic) : 'Mixed practice'}</h2>
          <p>{topic ? misses[topic]+' missed in this subject over the last 7 days.' : 'Aim for five questions at your own pace.'}</p>
          <p>{done} {done===1?'answer':'answers'} today{done>=5?' · Goal met':''}</p>
          <Link className="lm-btn lm-btn--primary" to={topic?'/study-quiz?category='+topic+'&difficulty=beginner':'/study-quiz'}>{done?'Keep practicing':'Start practice'} →</Link></>}
        </section>
        <section><span className="lm-kicker">Last 7 days</span>
          <h2>{recent.length ? recent.filter(r=>r.correct).length+' of '+recent.length+' correct' : 'Start your first session'}</h2>
          <p>Counts your first answer per question each day across quizzes, cases and mock exams.</p>
          <Link to="/case-study-simulator">Explore case studies →</Link>
        </section>
      </div>
      <section>
        <span className="lm-kicker">In-app reminders</span>
        <h2>{left<=0?'Stopped':!plan.reminder?'Off':done?'Studied today · reminder skipped':reminderDue(plan,now,log)?'Ready for today’s review?': 'Study days at '+new Date(today+'T'+plan.reminder).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</h2>
        <p>{plan.reminder && left>0 ? 'Local time · '+days.filter((_,i)=>plan.days.includes(i)).join(', ') : 'Manage your schedule in Edit plan.'}</p>
      </section>
    </>}
    {error && <p role="alert">{error}</p>}
    <small>Saved in this browser only. No email or text messages.</small>
  </main>;
}
