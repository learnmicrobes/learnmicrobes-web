import { useStudyStorage } from '../../hooks/useStudyStorage';
import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { trackEvent } from '../../utils/analytics';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import { logStudy } from '../../utils/studyPlan';
import { benchAreaKey } from '../../data/benchAreas';
import { guestQuestionsLeft, consumeGuestQuestion } from '../../tools/StudyQuiz/StudyQuiz';
import { selectCheck } from './selectCheck';

export default function AtlasCheck({slug, title, subject}: {slug: string; title: string; subject: string}) {
  const {user, isAuthReady} = useAuth();
  const storage = useStudyStorage();
  const [choice, setChoice] = useState('');
  const [blocked, setBlocked] = useState(() => !guestQuestionsLeft());
  const feedback = useRef<HTMLDivElement>(null);
  const question = selectCheck(slug, title, subject);
  if (!isAuthReady) return <p role="status">Checking access…</p>;
  if (!user && blocked && !choice) return <p>
    <Link to={buildAuthRedirectPath('/login', '/visuals/' + slug)}>Sign in</Link> or{' '}
    <Link to={buildAuthRedirectPath('/register', '/visuals/' + slug)}>create a free account</Link> to keep practicing.
  </p>;
  const path = '/study-quiz?category=' + subject;
  if (!question) return <Link to={path}>Open the study quiz</Link>;
  const q = question;
  const tags = { visual_slug: slug, subject };
  function pick(value: string) {
    if (choice) return;
    if (!user && !consumeGuestQuestion()) { setBlocked(true); return; }
    setChoice(value);
    logStudy(storage, q.id, benchAreaKey[q.area], value === q.answer);
    trackEvent('atlas_check_answered', tags);
    requestAnimationFrame(() => feedback.current?.scrollIntoView({block: 'nearest'}));
  }
  return <div className="atlas-check-body">
    <strong>{q.prompt}</strong>
    {q.choices.map((value, index) => <button type="button" key={value}
      disabled={!!choice} onClick={() => pick(value)}
      className={choice && value === q.answer ? 'right' : choice === value ? 'miss' : ''}>
      <b>{String.fromCharCode(65 + index)}</b> {value}
    </button>)}
    <div role="status" ref={feedback}>
      {choice && <><strong>{choice === q.answer ? 'Correct.' : 'Answer — ' + q.answer}</strong>
        <p>{q.explanation}</p>
        <Link className="lm-btn lm-btn--primary" to={path + '&difficulty=' + q.difficulty}
          state={{fromAtlas: slug}} onClick={() => trackEvent('atlas_practice_clicked', tags)}>
          Continue with {subject}
        </Link></>}
    </div>
  </div>;
}
