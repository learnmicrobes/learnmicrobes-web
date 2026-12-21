import { useStudyStorage } from '../../hooks/useStudyStorage';
import { readStudyJson, type StudyStorage } from '../../utils/studyStorage';
import { practiceFocus } from './practiceFocus';
import { catalog, casePassEnabled } from '../../data/caseCatalog.generated';
import { logStudyBatch } from '../../utils/studyPlan';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faClock, faCompress, faExpand, faFlag, faXmarkCircle } from '@fortawesome/free-solid-svg-icons';
import { questionBank } from '../../data/questionBank';
import type { QuestionBankItem } from '../../data/questionBank';
import { useAuth } from '../../context/AuthContext';
import { activateExam, commitCurrent, durationMs, restoreExam, scoreAt, STATE_KEY, type ExamState } from './examSession';
import { recordResult } from './examHistory';
import { useExamTab } from './useExamTab';
import { useExamPass } from '../../hooks/useExamPass';
import { EXAM_PASS_ON_SALE, EXAM_PASS_PRICE, EXAM_PASS_DAILY_NOTE, formatPassDate } from '../../config/examPass';
import FoundingPriceNote from '../../components/Pro/FoundingPriceNote';
import { SUPPORT_EMAIL } from '../../config/contact';
import { supabase } from '../../lib/supabaseClient';
import { observeOffer, trackEvent } from '../../utils/analytics';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import {
  MOCK_AREA_LABELS,
  MOCK_DIFFICULTY_LABELS,
  MOCK_EXAM_LENGTH,
  buildSchedule,
  pickQuestion,
  planBlueprint,
  reviseAnswer,
  shuffle,
  summarizeExam,
  toggleFlag
} from './mockExamEngine';
import type { MockResponse } from './mockExamEngine';
import './MockExam.css';

const SEEN_KEY = 'learnmicrobes_mock_exam_seen';
const SEEN_LIMIT = 1000;
const LOW_TIME_SECONDS = 5 * 60;

const publishedQuestions = questionBank.filter((question) => question.status === 'published');
const questionsById = new Map(publishedQuestions.map((question) => [question.id, question]));

const loadSeen = (storage: StudyStorage) => {
  const seen = readStudyJson<string[]>(storage, SEEN_KEY);
  return new Set<string>(Array.isArray(seen) ? seen : []);
};

const nextQuestion = (state: ExamState, storage: StudyStorage): MockResponse | null => {
  const slot = state.responses.length;
  if (slot >= state.schedule.length) {
    return null;
  }
  const question = pickQuestion({
    pool: publishedQuestions,
    area: state.schedule[slot],
    ability: state.ability,
    usedIds: new Set(state.responses.map((response) => response.id)),
    seenIds: loadSeen(storage),
    random: Math.random
  });
  if (!question) {
    return null;
  }
  return {
    id: question.id,
    area: question.area,
    difficulty: question.difficulty,
    choices: shuffle(question.choices, Math.random),
    selected: null,
    correct: false
  };
};

const formatClock = (totalSeconds: number) => {
  const seconds = Math.max(0, totalSeconds);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

// iPhone Safari has no Fullscreen API for pages, so the button only shows where it works.
const canFullscreen = () => (
  typeof document !== 'undefined' &&
  Boolean(document.fullscreenEnabled) &&
  typeof document.documentElement.requestFullscreen === 'function'
);

const formatDuration = (ms: number) => {
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) {
    return 'Under 1 min';
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};

export default function MockExam() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const returned = params.get('pass') === 'success';
  const access = useExamTab(returned ? undefined : user?.id);
  if (returned) return <Navigate replace to="/pro?pass=success" />;
  if (access === 'waiting') return <p role="status">Checking for an open exam.</p>;
  if (access === 'busy') return (
    <div className="mock-exam">
      <h1>Check your other tabs</h1>
      <p>Continue in the original exam tab, or close it and try again here. A running timer continues.</p>
      <button className="lm-btn lm-btn--secondary" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
  return <ExamPage />;
}

function ExamPage() {
  const { user, isAuthReady } = useAuth();
  const userId = user?.id;
  const storage = useStudyStorage();
  const [initial] = useState(() => user ? restoreExam(storage, questionsById) : null);
  const [exam, setExam] = useState<ExamState | null>(initial === 'invalid' ? null : initial);
  const [invalid, setInvalid] = useState(initial === 'invalid');
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState('');
  const [writeFailed, setWriteFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const active = useRef(exam);
  const claiming = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const [now, setNow] = useState(() => Date.now());
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const [missedOnly, setMissedOnly] = useState(true);
  const [saveMessage, setSaveMessage] = useState('');
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const fullscreenSupported = useMemo(canFullscreen, []);
  // One free attempt per account. null while the check is still loading.
  const [freeAttemptUsed, setFreeAttemptUsed] = useState<boolean | null | 'error'>(null);
  const [eligibilityCheck, setEligibilityCheck] = useState(0);
  const { activeUntil: passActiveUntil, isLoading: isPassLoading, failed: passFailed, refresh: refreshPass } = useExamPass();
  const isRunning = exam?.status === 'running' || exam?.status === 'reviewing';
  const flagged = exam?.flagged ?? [];

  // Focus mode: while an exam runs, the site header, footer and floating buttons
  // step away so only the clock, the question and End exam early remain.
  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }
    document.body.classList.add('mock-exam-focus');
    return () => document.body.classList.remove('mock-exam-focus');
  }, [isRunning]);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    request.catch(() => {
      // The browser refused; the exam works the same without it.
    });
  };

  // The clock bar sticks just under the site header, whose height changes with
  // screen width, so it is measured rather than guessed per breakpoint.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.lm-header');
    if (!header || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const measure = () => setHeaderHeight(Math.round(header.getBoundingClientRect().height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const persist = useCallback((next: ExamState | null) => {
    if (!mounted.current) return;
    const ok = next ? storage.setItem(STATE_KEY, JSON.stringify(next)) : storage.removeItem(STATE_KEY);
    setWriteFailed(!ok);
    if (!next && !ok) return;
    active.current = next;
    setExam(next);
  }, [storage]);

  const finish = useCallback((state: ExamState, time: number) => {
    if (active.current !== state || (state.status !== 'running' && state.status !== 'reviewing')) return;
    const finished = scoreAt(state, time);
    persist(finished);
    const { responses } = finished;
    logStudyBatch(storage, responses.map(r => ({ id: 'mock-' + r.id, subject: 'mock', correct: r.correct })));

    const seen = loadSeen(storage);
    responses.forEach((response) => seen.add(response.id));
    storage.setItem(SEEN_KEY, JSON.stringify(Array.from(seen).slice(-SEEN_LIMIT)));

    const summary = summarizeExam(responses, finished.ability);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    }
    trackEvent(finished.timedOut ? 'mock_timed_out' : 'mock_completed', {
      answered: summary.answered,
      score_band: Math.floor(summary.percent / 10) * 10,
      level: summary.levelReached
    });
    window.scrollTo({ top: 0 });
  }, [persist, storage]);

  // A paid start leaves the free attempt available after expiry.
  useEffect(() => {
    if (!userId || (exam?.status && exam.status !== 'finished')) return;
    let cancelled = false;
    setFreeAttemptUsed(null);
    async function check() {
      try {
        if (!supabase) throw new Error();
        const { data, error } = await supabase.from('mock_exam_attempts')
          .select('id').eq('user_id', userId).eq('kind', 'free').limit(1);
        if (!cancelled) setFreeAttemptUsed(error || !Array.isArray(data) ? 'error' : data.length > 0);
      } catch { if (!cancelled) setFreeAttemptUsed('error'); }
    }
    void check();
    return () => { cancelled = true; };
  }, [userId, eligibilityCheck, exam?.status]);

  const hasPass = Boolean(passActiveUntil);

  const start = async () => {
    if (!userId || !supabase || claiming.current || (exam && exam.status !== 'pending')) return;
    claiming.current = true;
    setStarting(true);
    setStartError('');
    try {
      let pending = exam;
      if (!pending) {
        const schedule = buildSchedule(planBlueprint(publishedQuestions), Math.random);
        if (schedule.length !== MOCK_EXAM_LENGTH || !globalThis.crypto?.randomUUID) {
          setStartError('This browser could not prepare the exam. Your attempt has not started.');
          return;
        }
        const base: ExamState = {
          version: 2, attemptId: crypto.randomUUID(), kind: hasPass ? 'pass' : 'free',
          status: 'pending', startedAt: 0, deadline: durationMs, finishedAt: null,
          timedOut: false, schedule, ability: 0, responses: [], saved: false, flagged: []
        };
        const first = nextQuestion(base, storage);
        if (!first) {
          setStartError('No questions are available. Your attempt has not started.');
          return;
        }
        pending = { ...base, responses: [first] };
        // Write the request ID and first shuffled question before spending a start.
        if (!storage.setItem(STATE_KEY, JSON.stringify(pending))) {
          setStartError('Allow browser storage or free up space to save your progress. Your attempt has not started.');
          return;
        }
        active.current = pending;
        setExam(pending);
      }
      const { data, error } = await supabase.rpc('claim_mock_exam', {
        p_attempt_id: pending.attemptId, p_expected_kind: pending.kind
      }).single<{ outcome: string; attempt_kind: ExamState['kind']; started: string; checked_at: string }>();
      if (!mounted.current || active.current !== pending) return;
      if (error || !data) throw new Error();
      if (data.outcome === 'used' || data.outcome === 'pass_changed') {
        persist(null);
        setStartError(data.outcome === 'used'
          ? 'Your free attempt already started. To resume, use the browser where you started it.'
          : 'Your pass is no longer active. We left your free attempt unchanged.');
        void refreshPass();
        return;
      }
      if (data.outcome !== 'ok') throw new Error();
      const time = Date.now();
      const next = activateExam(pending, data.attempt_kind, data.started, data.checked_at, time);
      persist(next);
      setNow(time);
      if (next.kind === 'free') setFreeAttemptUsed(true);
      trackEvent('mock_started', { signed_in: true, with_pass: next.kind === 'pass' });
      window.scrollTo({ top: 0 });
    } catch {
      setStartError('We could not confirm your start. The clock may already be running. Reconnect and retry this same attempt.');
    } finally {
      claiming.current = false;
      if (mounted.current) setStarting(false);
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      const state = active.current;
      if (state && time >= state.deadline) finish(state, time);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [isRunning, finish]);

  // Event handlers also check the deadline. A delayed interval after phone
  // sleep must never grant another answer or allow a late review edit.
  function canEdit(state: ExamState) {
    if (state !== active.current || !isRunning) return false;
    const time = Date.now();
    if (time < state.deadline) return true;
    finish(state, time);
    return false;
  }

  const current = exam?.status === 'running' ? exam.responses[exam.responses.length - 1] : undefined;
  const currentQuestion = current ? questionsById.get(current.id) : undefined;

  const reviewing = exam?.status === 'reviewing' && reviewingId
    ? exam.responses.find((response) => response.id === reviewingId)
    : undefined;
  const reviewingQuestion = reviewing ? questionsById.get(reviewing.id) : undefined;

  // Move focus to each new question so screen readers announce it.
  const currentId = current?.id ?? reviewing?.id;
  useEffect(() => {
    if (currentId) {
      questionHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [currentId]);

  const flag = (id: string) => {
    if (exam && canEdit(exam)) {
      persist({ ...exam, flagged: toggleFlag(flagged, id) });
    }
  };

  const goToReview = (state: ExamState) => {
    persist({ ...state, status: 'reviewing' });
    setReviewingId(null);
    setFlaggedOnly(false);
    window.scrollTo({ top: 0 });
  };

  const changeAnswer = (response: MockResponse, choice: string) => {
    const question = questionsById.get(response.id);
    if (!exam || !question || !canEdit(exam)) {
      return;
    }
    persist({ ...exam, responses: reviseAnswer(exam.responses, response.id, choice, question.answer) });
  };

  const backToList = () => {
    setReviewingId(null);
    window.scrollTo({ top: 0 });
  };

  const submitAnswer = () => {
    if (!exam || !current || current.selected === null || !canEdit(exam)) return;
    setConfirmingEnd(false);
    const updated = commitCurrent(exam);
    const following = nextQuestion(updated, storage);
    if (!following) {
      goToReview(updated);
      return;
    }
    persist({ ...updated, responses: [...updated.responses, following] });
    window.scrollTo({ top: 0 });
  };

  const endEarly = () => {
    if (!exam || !canEdit(exam)) return;
    setConfirmingEnd(false);
    goToReview(commitCurrent(exam));
  };

  const summary = useMemo(() => (
    exam?.status === 'finished' ? summarizeExam(exam.responses, exam.ability) : null
  ), [exam]);

  useEffect(() => {
    if (!exam || exam.status !== 'finished' || exam.saved || !userId || !summary) return;
    let cancelled = false;
    setSaving(true);
    setSaveMessage('Saving to your quiz history…');
    recordResult(userId, exam, summary).catch(() => false).then(ok => {
      if (cancelled || active.current !== exam) return;
      setSaving(false);
      if (ok) persist({ ...exam, saved: true });
      setSaveMessage(ok ? 'Saved to your quiz history.' : 'Quiz history could not be updated. Reconnect and retry.');
    });
    return () => { cancelled = true; };
  }, [exam, userId, summary, persist, retry]);

  const restart = () => {
    if (!exam?.saved) return;
    setFreeAttemptUsed(null);
    persist(null);
    setSaveMessage('');
    setMissedOnly(true);
    setReviewingId(null);
    window.scrollTo({ top: 0 });
  };

  if (invalid) return (
    <div className="mock-exam">
      <h1>We could not restore this exam</h1>
      <p>The saved attempt is incomplete or its questions have changed. Your quiz history is unchanged. Contact {SUPPORT_EMAIL} before clearing this copy if you need help.</p>
      <button className="lm-btn lm-btn--secondary" onClick={() => {
        if (storage.removeItem(STATE_KEY)) setInvalid(false);
        else setWriteFailed(true);
      }}>Clear the unreadable local copy</button>
      {writeFailed && <p role="alert">Could not clear this copy. Check your browser storage.</p>}
    </div>
  );

  if (exam?.status === 'pending') return (
    <div className="mock-exam">
      <h1>{starting ? 'Confirming your start' : 'Resume your start request'}</h1>
      <p role="status">{starting ? 'Keep this tab open while we check your attempt.' :
        startError || 'Your start was interrupted. The clock may already be running. Retry to check the same attempt.'}</p>
      {!starting && <button className="lm-btn lm-btn--primary mock-exam-retry" onClick={start}>Retry this attempt</button>}
    </div>
  );

  const storageNotice = writeFailed && (
    <div role="alert" className="mock-exam-panel">
      <p>Progress could not be saved on this device. Keep this tab open, free up space and try again.</p>
      <button className="lm-btn lm-btn--secondary" onClick={() => persist(exam)}>Retry local save</button>
    </div>
  );

  if (!exam) {
    const plan = planBlueprint(publishedQuestions);
    return (
      <div className="mock-exam">
        <header className="mock-exam-intro">
          <span className="lm-kicker">M(ASCP) microbiology practice</span>
          <h1>Adaptive mock exam</h1>
          <p className="mock-exam-lead">
            {MOCK_EXAM_LENGTH} questions in 2 hours 30 minutes. Correct answers raise the target difficulty.
            Missed answers lower it.
          </p>
          {!user && <p className="mock-exam-note">One free attempt with an account. Starting the exam uses your attempt, so set aside the full time before you begin.</p>}
        </header>

        <section className="mock-exam-panel" aria-labelledby="mock-exam-rules-title">
          <h2 id="mock-exam-rules-title">Before you start</h2>
          <ul className="mock-exam-rules">
            <li>The clock keeps running if you leave the page or lock your phone.</li>
            <li>Each selection saves in this browser. Sign back in here to resume. Clearing site data removes your answers.</li>
            <li>One question at a time. You cannot skip ahead.</li>
            <li>Flag any question you are unsure of. After the last question you can review and change answers while time remains.</li>
            <li>Answers and explanations appear at the end, not during the exam.</li>
            <li>Questions left when time runs out count as missed.</li>
          </ul>
        </section>

        <section className="mock-exam-panel" aria-labelledby="mock-exam-mix-title">
          <h2 id="mock-exam-mix-title">What it covers</h2>
          <ul className="mock-exam-mix">
            {(Object.keys(plan) as Array<keyof typeof plan>).map((area) => (
              <li key={area}>
                <span>{MOCK_AREA_LABELS[area]}</span>
                <strong>{plan[area]}</strong>
              </li>
            ))}
          </ul>
        </section>

        {startError && <p role="alert">{startError}</p>}
        {!isAuthReady || (user && (freeAttemptUsed === null || isPassLoading)) ? (
          <p role="status">Checking your exam access…</p>
        ) : user && freeAttemptUsed === 'error' ? (
          <button type="button" className="lm-btn lm-btn--secondary" onClick={() => setEligibilityCheck(n => n + 1)}>Could not check your attempt. Retry</button>
        ) : user && passFailed ? (
          <button type="button" className="lm-btn lm-btn--secondary" onClick={() => refreshPass()}>Could not verify your pass. Retry</button>
        ) : user && freeAttemptUsed && !hasPass ? (
          <section className="mock-exam-panel mock-exam-used" aria-labelledby="mock-exam-used-title">
            <h2 id="mock-exam-used-title">You’ve used your free attempt</h2>
            {EXAM_PASS_ON_SALE ? (
              <p>
                Keep practicing by subject for free.
                The Exam Pass gives you unlimited mock exams{casePassEnabled && ' and all ' + catalog.length + ' clinical cases'} for 90 days.
                Pay once. Access ends automatically.
              </p>
            ) : (
              <p>
                You can still review your quiz history and practice by subject for free.
              </p>
            )}
            <div className="mock-exam-used-actions">
              {casePassEnabled && <Link to="/case-study-simulator?tier=free">Browse free clinical cases</Link>}
              {EXAM_PASS_ON_SALE && (
                <>
                  <Link ref={observeOffer} data-offer="exam_intro" to="/pro?from=mock"
                    className="lm-btn lm-btn--primary lm-btn--block">
                    Get the Exam Pass{EXAM_PASS_PRICE ? ', ' + EXAM_PASS_PRICE : ''}
                  </Link>
                  {EXAM_PASS_DAILY_NOTE && <span className="mock-exam-daily">{EXAM_PASS_DAILY_NOTE}</span>}
                  <FoundingPriceNote className="mock-exam-founding" />
                </>
              )}
              <Link
                to="/account"
                className={`lm-btn ${EXAM_PASS_ON_SALE ? 'lm-btn--secondary' : 'lm-btn--primary'} lm-btn--block`}
              >
                See my quiz history
              </Link>
              <Link to="/study-quiz" className="lm-btn lm-btn--secondary lm-btn--block">
                Practice for free
              </Link>
            </div>
            {EXAM_PASS_ON_SALE && (
              <p className="mock-exam-note">
                Payment is handled by Stripe. See the <Link to="/refund-policy">refund policy</Link>.
              </p>
            )}
          </section>
        ) : user ? (
          <>
            <button type="button" className="lm-btn lm-btn--primary lm-btn--block mock-exam-start" disabled={starting} onClick={start}>
              Start the 2 h 30 min exam
            </button>
            <p className="mock-exam-note mock-exam-signin">
              {passActiveUntil
                ? `Exam Pass active until ${formatPassDate(passActiveUntil)}. Unlimited starts until then. Paid starts preserve any unused free attempt.`
                : 'This is your one free full attempt, so start when you have 2 hours 30 minutes.'}
            </p>
            {passActiveUntil && casePassEnabled && <Link to="/case-study-simulator">Open your unlocked cases →</Link>}
            {fullscreenSupported && (
              <button type="button" className="mock-exam-link mock-exam-fullscreen" onClick={toggleFullscreen}>
                <FontAwesomeIcon icon={isFullscreen ? faCompress : faExpand} aria-hidden="true" />
                {isFullscreen ? 'Exit full screen' : 'Full screen'}
              </button>
            )}
          </>
        ) : (
          <>
            <Link
              onClick={() => trackEvent('mock_registration_clicked')}
              to={buildAuthRedirectPath('/register', '/mock-exam')}
              className="lm-btn lm-btn--primary lm-btn--block mock-exam-start"
            >
              Create a free account to start
            </Link>
            <p className="mock-exam-note mock-exam-signin">
              Your results save to your quiz history.{' '}
              <Link to={buildAuthRedirectPath('/login', '/mock-exam')}>Sign in</Link> if you already have an account.
            </p>
          </>
        )}
      </div>
    );
  }

  const secondsLeft = exam ? Math.ceil((exam.deadline - now) / 1000) : 0;
  const lowTime = secondsLeft <= LOW_TIME_SECONDS;

  const renderBar = (label: string, progress: number) => (
    <div
      className="mock-exam-bar"
      style={headerHeight > 0 ? ({ '--mx-header': `${headerHeight - 1}px` } as React.CSSProperties) : undefined}
    >
      <span className="mock-exam-count">{label}</span>
      <span className={`mock-exam-clock${lowTime ? ' is-low' : ''}`} aria-label={`Time left ${formatClock(secondsLeft)}`}>
        <FontAwesomeIcon icon={faClock} aria-hidden="true" />
        {formatClock(secondsLeft)}
      </span>
      <span className="mock-exam-progress" aria-hidden="true">
        <span style={{ width: `${progress * 100}%` }} />
      </span>
    </div>
  );

  const renderQuestion = (
    response: MockResponse,
    question: QuestionBankItem,
    value: string | null,
    onPick: (choice: string) => void
  ) => {
    const isFlagged = flagged.includes(response.id);
    return (
      <>
        <h1 id="mock-exam-prompt" ref={questionHeadingRef} tabIndex={-1}>{question.prompt}</h1>
        <fieldset className="mock-exam-choices">
          <legend className="mock-exam-sr">Choose one answer</legend>
          {response.choices.map((choice, index) => (
            <label key={choice} className={`mock-exam-choice${value === choice ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name={`mock-${response.id}`}
                value={choice}
                checked={value === choice}
                onChange={() => onPick(choice)}
              />
              <span className="mock-exam-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
              <span>{choice}</span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className={`mock-exam-flag${isFlagged ? ' is-flagged' : ''}`}
          aria-pressed={isFlagged}
          onClick={() => flag(response.id)}
        >
          <FontAwesomeIcon icon={faFlag} aria-hidden="true" />
          {isFlagged ? 'Flagged for review' : 'Flag for review'}
        </button>
      </>
    );
  };

  if (exam.status === 'running' && current && currentQuestion) {
    const number = exam.responses.length;

    return (
      <div className="mock-exam mock-exam--running">
        {storageNotice}
        {renderBar(`Question ${number} of ${MOCK_EXAM_LENGTH}`, (number - 1) / MOCK_EXAM_LENGTH)}

        <section className="mock-exam-question" aria-labelledby="mock-exam-prompt">
          {renderQuestion(current, currentQuestion, current.selected, choice => changeAnswer(current, choice))}

          <button
            type="button"
            className="lm-btn lm-btn--primary lm-btn--block"
            onClick={submitAnswer}
            disabled={current.selected === null}
          >
            {number === MOCK_EXAM_LENGTH ? 'Go to review' : 'Next question'}
          </button>
        </section>

        <div className="mock-exam-end">
          {confirmingEnd ? (
            <div className="mock-exam-confirm" role="group" aria-label="End the exam early">
              <p>Go to review now? Your selected answers will count. Unanswered questions count as missed.</p>
              <div>
                <button type="button" className="lm-btn lm-btn--secondary lm-btn--sm" onClick={endEarly}>Go to review</button>
                <button type="button" className="lm-btn lm-btn--ghost lm-btn--sm" onClick={() => setConfirmingEnd(false)}>Keep going</button>
              </div>
            </div>
          ) : (
            <button type="button" className="mock-exam-link" onClick={() => setConfirmingEnd(true)}>
              End exam early
            </button>
          )}
        </div>
      </div>
    );
  }

  if (exam.status === 'reviewing' && reviewing && reviewingQuestion) {
    const position = exam.responses.indexOf(reviewing) + 1;
    return (
      <div className="mock-exam mock-exam--running">
        {storageNotice}
        {renderBar(`Review: question ${position}`, 1)}

        <section className="mock-exam-question" aria-labelledby="mock-exam-prompt">
          {renderQuestion(reviewing, reviewingQuestion, reviewing.selected, (choice) => changeAnswer(reviewing, choice))}

          <button type="button" className="lm-btn lm-btn--primary lm-btn--block" onClick={backToList}>
            Back to the review list
          </button>
        </section>
      </div>
    );
  }

  if (exam.status === 'reviewing') {
    const unreached = MOCK_EXAM_LENGTH - exam.responses.length;
    const listed = exam.responses
      .map((response, index) => ({ response, position: index + 1 }))
      .filter(({ response }) => !flaggedOnly || flagged.includes(response.id));

    return (
      <div className="mock-exam mock-exam--running">
        {storageNotice}
        {renderBar('Review', 1)}

        <header className="mock-exam-intro">
          <h1 ref={questionHeadingRef} tabIndex={-1}>Review your answers</h1>
          <p className="mock-exam-lead">
            Open any question to change its answer. Changing an answer does not change the questions that came after it.
          </p>
        </header>

        <section className="mock-exam-panel" aria-labelledby="mock-exam-review-list-title">
          <div className="mock-exam-review-head">
            <h2 id="mock-exam-review-list-title">Questions</h2>
            <label className="mock-exam-toggle">
              <input type="checkbox" checked={flaggedOnly} onChange={(event) => setFlaggedOnly(event.target.checked)} />
              Flagged only
            </label>
          </div>
          <p className="mock-exam-note">
            {exam.responses.length} answered, {flagged.length} flagged.
            {unreached > 0 && ` ${unreached} not reached, which count as missed.`}
          </p>
          {listed.length === 0 && <p className="mock-exam-note">{flaggedOnly ? 'No flagged questions.' : 'No questions answered.'}</p>}
          <ol className="mock-exam-review-list">
            {listed.map(({ response, position }) => {
              const question = questionsById.get(response.id);
              const isFlagged = flagged.includes(response.id);
              return (
                <li key={response.id}>
                  <button
                    type="button"
                    className={`mock-exam-review-item${isFlagged ? ' is-flagged' : ''}`}
                    onClick={() => {
                      setReviewingId(response.id);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    <span className="mock-exam-review-num">Q{position}</span>
                    <span className="mock-exam-review-prompt">{question?.prompt}</span>
                    {isFlagged && <FontAwesomeIcon icon={faFlag} className="mock-exam-review-flag" aria-label="Flagged" />}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <button type="button" className="lm-btn lm-btn--primary lm-btn--block" onClick={() => finish(exam, Date.now())}>
          Finish and score
        </button>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  const duration = (exam.finishedAt ?? Date.now()) - exam.startedAt;
  const focus = practiceFocus(exam.responses);
  const reviewed = exam.responses.filter((response) => !missedOnly || !response.correct);

  return (
    <div className="mock-exam">
      <header className="mock-exam-intro">
        <span className="lm-kicker">{exam.timedOut ? 'Time ran out' : 'Exam finished'}</span>
        <h1>Your mock exam result</h1>
      </header>

      <section className="mock-exam-score" aria-label="Score">
        <div>
          <strong>{summary.percent}%</strong>
          <span>{summary.correct} of {summary.total} correct</span>
        </div>
        <div>
          <strong>{summary.answered ? MOCK_DIFFICULTY_LABELS[summary.levelReached] : '—'}</strong>
          <span>Final target level</span>
        </div>
        <div>
          <strong>{formatDuration(duration)}</strong>
          <span>{summary.answered} answered</span>
        </div>
      </section>
      {storageNotice}
      <p className="mock-exam-note">Your score is the percentage correct out of all {summary.total} questions. It does not predict an official exam result.</p>
      <p className="mock-exam-note" role="status">{exam.saved ? 'Saved to your quiz history.' : saveMessage}</p>
      {!exam.saved && !saving && (
        <button className="lm-btn lm-btn--secondary mock-exam-retry" onClick={() => setRetry(n => n + 1)}>Retry saving result</button>
      )}

      <section className="mock-exam-panel" aria-labelledby="mock-exam-areas-title">
        <h2 id="mock-exam-areas-title">By area · answered questions</h2>
        <ul className="mock-exam-areas">
          {summary.byArea.map((area) => (
            <li key={area.area} className={area.percent < 70 ? 'is-weak' : undefined}>
              <span className="mock-exam-area-name">{area.label}</span>
              <span className="mock-exam-area-bar" aria-hidden="true">
                <span style={{ width: `${area.percent}%` }} />
              </span>
              <span className="mock-exam-area-score">{area.correct}/{area.total}</span>
            </li>
          ))}
        </ul>
        <p className="mock-exam-note">
          Questions by level: {summary.byDifficulty.beginner} foundation, {summary.byDifficulty.intermediate} intermediate,{' '}
          {summary.byDifficulty.advanced} advanced. More advanced questions means the exam kept moving you up.
        </p>
      </section>

      <section className="mock-exam-panel mock-next" aria-label="Next steps">
        <h2>What to practice next</h2>
        <p>{focus ? <>You missed {focus.count} {focus.count === 1 ? 'question' : 'questions'} in <strong>{focus.label}</strong>. Review the explanations below or practice that subject now.</>
          : 'Review your answers below or choose a subject for your next study session.'}</p>
        <Link className="lm-btn lm-btn--secondary" to={focus?.path ?? '/practice'}
          onClick={() => trackEvent('mock_review_practice_clicked')}>
          {focus ? 'Practice ' + focus.label + ' for free' : 'Practice by subject for free'}
        </Link>
        {user && freeAttemptUsed === true && !isPassLoading && !passFailed && !hasPass && EXAM_PASS_ON_SALE && (
          <div className="mock-next-pass">
            <h3>Want another timed attempt?</h3>
            <p>The Exam Pass includes unlimited mock exams{casePassEnabled && ' and all ' + catalog.length + ' clinical cases'} for 90 days. One payment, no automatic renewal.</p>
            <Link className="lm-btn lm-btn--primary" ref={observeOffer} data-offer="exam_results" to="/pro?from=mock">
              Get the Exam Pass{EXAM_PASS_PRICE ? ', ' + EXAM_PASS_PRICE : ''}
            </Link>
            {EXAM_PASS_DAILY_NOTE && <span className="mock-exam-daily">{EXAM_PASS_DAILY_NOTE}</span>}
            <FoundingPriceNote className="mock-exam-founding" />

          </div>
        )}
      </section>

      <section className="mock-exam-panel" aria-labelledby="mock-exam-review-title">
        <div className="mock-exam-review-head">
          <h2 id="mock-exam-review-title">Review</h2>
          <label className="mock-exam-toggle">
            <input type="checkbox" checked={missedOnly} onChange={(event) => setMissedOnly(event.target.checked)} />
            Missed only
          </label>
        </div>
        {reviewed.length === 0 && (
          <p className="mock-exam-note">{summary.answered ? 'All your submitted answers were correct.' : 'No answers submitted.'}</p>
        )}
        {summary.answered < summary.total && (
          <p className="mock-exam-note">
            {summary.total - summary.answered} {summary.total - summary.answered === 1 ? 'question was unanswered and counts' : 'questions were unanswered and count'} as missed.
          </p>
        )}
        <ol className="mock-exam-review">
          {reviewed.map((response) => {
            const question = questionsById.get(response.id);
            if (!question) {
              return null;
            }
            const position = exam.responses.indexOf(response) + 1;
            return (
              <li key={response.id}>
                <details>
                  <summary>
                    <FontAwesomeIcon
                      icon={response.correct ? faCheckCircle : faXmarkCircle}
                      className={response.correct ? 'is-correct' : 'is-missed'}
                      aria-label={response.correct ? 'Correct' : 'Missed'}
                    />
                    <span>
                      <span className="mock-exam-review-meta">
                        Q{position} · {MOCK_AREA_LABELS[response.area]} · {MOCK_DIFFICULTY_LABELS[response.difficulty]}
                      </span>
                      {question.prompt}
                    </span>
                  </summary>
                  <div className="mock-exam-review-body">
                    {!response.correct && (
                      <p><strong>Your answer:</strong> {response.selected ?? 'Not answered'}</p>
                    )}
                    <p><strong>Correct answer:</strong> {question.answer}</p>
                    <p>{question.explanation}</p>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>


      <button type="button" className="lm-btn lm-btn--primary lm-btn--block" onClick={restart} disabled={!exam.saved || saving}>
        Done
      </button>
    </div>
  );
}
