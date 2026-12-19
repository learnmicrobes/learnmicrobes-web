import { practiceFocus } from './practiceFocus';
import { catalog, casePassEnabled } from '../../data/caseCatalog.generated';
import { logStudy } from '../../utils/studyPlan';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCheckCircle, faClock, faCompress, faExpand, faFlag, faXmarkCircle } from '@fortawesome/free-solid-svg-icons';
import { questionBank } from '../../data/questionBank';
import type { QuestionBankItem } from '../../data/questionBank';
import { useAuth } from '../../context/AuthContext';
import { useQuizHistory } from '../../hooks/useQuizHistory';
import { useExamPass } from '../../hooks/useExamPass';
import { EXAM_PASS_ON_SALE, EXAM_PASS_PRICE, buildExamPassCheckoutUrl, formatPassDate } from '../../config/examPass';
import FoundingPriceNote from '../../components/Pro/FoundingPriceNote';
import { SUPPORT_EMAIL } from '../../config/contact';
import { supabase } from '../../lib/supabaseClient';
import { observeOffer, trackEvent } from '../../utils/analytics';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import {
  MOCK_AREA_LABELS,
  MOCK_DIFFICULTY_LABELS,
  MOCK_EXAM_LENGTH,
  MOCK_EXAM_SECONDS,
  buildSchedule,
  pickQuestion,
  planBlueprint,
  reviseAnswer,
  shuffle,
  summarizeExam,
  toggleFlag,
  updateAbility
} from './mockExamEngine';
import type { MockResponse } from './mockExamEngine';
import './MockExam.css';

const STATE_KEY = 'learnmicrobes_mock_exam_state';
const SEEN_KEY = 'learnmicrobes_mock_exam_seen';
const STATE_VERSION = 1;
const SEEN_LIMIT = 1000;
const LOW_TIME_SECONDS = 5 * 60;

type ExamState = {
  version: number;
  // reviewing: every question has been served, the clock still runs, and
  // answers can be changed before scoring, as on the real exam.
  status: 'running' | 'reviewing' | 'finished';
  startedAt: number;
  deadline: number;
  finishedAt: number | null;
  timedOut: boolean;
  schedule: string[];
  ability: number;
  responses: MockResponse[];
  saved: boolean;
  // Optional so exams saved before flagging existed still load.
  flagged?: string[];
};

const publishedQuestions = questionBank.filter((question) => question.status === 'published');
const questionsById = new Map(publishedQuestions.map((question) => [question.id, question]));

const readJson = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full quota: the exam still runs, it just will not survive a reload.
  }
};

const clearState = () => {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    // Nothing to clear.
  }
};

// A saved exam is only trusted if every question in it still exists.
const loadState = (): ExamState | null => {
  const saved = readJson<ExamState>(STATE_KEY);
  if (!saved || saved.version !== STATE_VERSION || !Array.isArray(saved.responses)) {
    return null;
  }
  return saved.responses.every((response) => questionsById.has(response.id)) ? saved : null;
};

const loadSeen = () => new Set(readJson<string[]>(SEEN_KEY) ?? []);

const nextQuestion = (state: ExamState): MockResponse | null => {
  const slot = state.responses.length;
  if (slot >= state.schedule.length) {
    return null;
  }
  const question = pickQuestion({
    pool: publishedQuestions,
    area: state.schedule[slot] as QuestionBankItem['area'],
    ability: state.ability,
    usedIds: new Set(state.responses.map((response) => response.id)),
    seenIds: loadSeen(),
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
  const { user, isAuthReady } = useAuth();
  const { saveQuizAttempt } = useQuizHistory();
  const [exam, setExam] = useState<ExamState | null>(() => loadState());
  const [selected, setSelected] = useState<string | null>(null);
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
  const [freeAttemptUsed, setFreeAttemptUsed] = useState<boolean | null>(null);
  const { activeUntil: passActiveUntil, isLoading: isPassLoading, failed: passFailed, refresh: refreshPass } = useExamPass();
  // Stripe sends buyers back to /mock-exam?pass=success. The webhook usually
  // lands within seconds, so the page checks again for about 30 seconds.
  const [searchParams] = useSearchParams();
  const returnedFromCheckout = searchParams.get('pass') === 'success';
  const [confirmStatus, setConfirmStatus] = useState<'idle' | 'waiting' | 'late'>('idle');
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
    setExam(next);
    if (next) {
      writeJson(STATE_KEY, next);
    } else {
      clearState();
    }
  }, []);

  const finish = useCallback((state: ExamState, timedOut: boolean) => {
    const { responses } = state;
    const finished: ExamState = { ...state, responses, status: 'finished', finishedAt: Date.now(), timedOut };
    persist(finished);

    const seen = loadSeen();
    responses.forEach((response) => seen.add(response.id));
    writeJson(SEEN_KEY, Array.from(seen).slice(-SEEN_LIMIT));

    const summary = summarizeExam(responses, state.ability);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    }
    trackEvent(timedOut ? 'mock_timed_out' : 'mock_completed', {
      answered: summary.answered,
      score_band: Math.floor(summary.percent / 10) * 10,
      level: summary.levelReached
    });
    window.scrollTo({ top: 0 });
  }, [persist]);

  // Has this account already started its free attempt? A row is written at the
  // start of an attempt (see start below), so quitting does not reset it. If the
  // check itself fails, the learner is let in rather than locked out of a free
  // feature by a network or setup problem.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) {
      setFreeAttemptUsed(null);
      return undefined;
    }
    if (!supabase) {
      setFreeAttemptUsed(false);
      return undefined;
    }
    let cancelled = false;
    setFreeAttemptUsed(null);
    supabase
      .from('mock_exam_attempts')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
      .then(({ data, error }) => {
        if (!cancelled) {
          setFreeAttemptUsed(!error && Array.isArray(data) && data.length > 0);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!returnedFromCheckout || !userId || isPassLoading || passActiveUntil) {
      setConfirmStatus('idle');
      return undefined;
    }
    setConfirmStatus('waiting');
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      refreshPass().then((until) => {
        if (until) {
          window.clearInterval(timer);
        } else if (tries >= 10) {
          window.clearInterval(timer);
          setConfirmStatus('late');
        }
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, [returnedFromCheckout, userId, isPassLoading, passActiveUntil, refreshPass]);

  const hasPass = Boolean(passActiveUntil);

  const start = () => {
    if (userId && supabase) {
      // Not awaited: the clock starts at once, and a failed write only means
      // this attempt is not counted.
      supabase
        .from('mock_exam_attempts')
        .insert({ user_id: userId, kind: hasPass ? 'pass' : 'free' })
        .then(() => undefined);
    }
    setFreeAttemptUsed(true);
    const startedAt = Date.now();
    const base: ExamState = {
      version: STATE_VERSION,
      status: 'running',
      startedAt,
      deadline: startedAt + MOCK_EXAM_SECONDS * 1000,
      finishedAt: null,
      timedOut: false,
      schedule: buildSchedule(planBlueprint(publishedQuestions), Math.random),
      ability: 0,
      responses: [],
      saved: false
    };
    const first = nextQuestion(base);
    persist(first ? { ...base, responses: [first] } : base);
    setSelected(null);
    setNow(startedAt);
    trackEvent('mock_started', { signed_in: Boolean(user), with_pass: hasPass });
    window.scrollTo({ top: 0 });
  };

  // The clock is wall time against a fixed deadline, so it keeps running while
  // the tab is hidden or the phone is locked, the same as a real timed exam.
  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if ((exam?.status === 'running' || exam?.status === 'reviewing') && now >= exam.deadline) {
      // Drop the question that was on screen but never answered.
      const answered = exam.responses.filter((response) => response.selected !== null);
      finish({ ...exam, responses: answered }, true);
    }
  }, [exam, now, finish]);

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
    if (exam) {
      persist({ ...exam, flagged: toggleFlag(flagged, id) });
    }
  };

  // Answered questions only: the one on screen when the exam moved to review
  // was never answered and counts as not reached.
  const goToReview = (state: ExamState) => {
    const answered = state.responses.filter((response) => response.selected !== null);
    const answeredIds = new Set(answered.map((response) => response.id));
    persist({
      ...state,
      responses: answered,
      flagged: (state.flagged ?? []).filter((id) => answeredIds.has(id)),
      status: 'reviewing'
    });
    setReviewingId(null);
    setFlaggedOnly(false);
    window.scrollTo({ top: 0 });
  };

  const changeAnswer = (response: MockResponse, choice: string) => {
    const question = questionsById.get(response.id);
    if (!exam || !question) {
      return;
    }
    persist({ ...exam, responses: reviseAnswer(exam.responses, response.id, choice, question.answer) });
  };

  const backToList = () => {
    setReviewingId(null);
    window.scrollTo({ top: 0 });
  };

  const submitAnswer = () => {
    if (!exam || !current || !currentQuestion || selected === null) {
      return;
    }
    const correct = selected === currentQuestion.answer;
    logStudy('mock-' + current.id, 'mock', correct);
    const answered: MockResponse = { ...current, selected, correct };
    const responses = [...exam.responses.slice(0, -1), answered];
    const ability = updateAbility(exam.ability, current.difficulty, correct);
    const updated: ExamState = { ...exam, responses, ability };
    setSelected(null);

    const following = nextQuestion(updated);
    if (!following) {
      goToReview(updated);
      return;
    }
    persist({ ...updated, responses: [...responses, following] });
    window.scrollTo({ top: 0 });
  };

  const endEarly = () => {
    if (!exam) {
      return;
    }
    setConfirmingEnd(false);
    goToReview(exam);
  };

  const summary = useMemo(() => (
    exam?.status === 'finished' ? summarizeExam(exam.responses, exam.ability) : null
  ), [exam]);

  // Signed-in learners get the result in their quiz history, once.
  useEffect(() => {
    if (!exam || exam.status !== 'finished' || exam.saved || !user || !summary) {
      return;
    }
    persist({ ...exam, saved: true });
    saveQuizAttempt({
      quizName: 'Mock Exam',
      category: 'Mock exam (100 questions)',
      difficulty: 'Adaptive',
      questionCount: summary.total,
      correctCount: summary.correct,
      missedCount: summary.total - summary.correct,
      scorePercent: summary.percent,
      weakAreas: summary.weakAreas
    }).then((result) => {
      setSaveMessage(result.ok ? 'Saved to your quiz history.' : 'This result could not be saved to your history.');
    });
  }, [exam, user, summary, persist, saveQuizAttempt]);

  const restart = () => {
    persist(null);
    setSaveMessage('');
    setMissedOnly(true);
    setReviewingId(null);
    window.scrollTo({ top: 0 });
  };

  if (!exam) {
    const plan = planBlueprint(publishedQuestions);
    return (
      <div className="mock-exam">
        <header className="mock-exam-intro">
          <span className="lm-kicker">M(ASCP) microbiology practice</span>
          <h1>Adaptive mock exam</h1>
          <p className="mock-exam-lead">
            {MOCK_EXAM_LENGTH} questions in 2 hours 30 minutes. Each answer moves the next question:
            a correct answer makes it slightly harder, a miss slightly easier.
          </p>
          {!user && <p className="mock-exam-note">One free attempt with an account. Starting the exam uses your attempt, so set aside the full time before you begin.</p>}
        </header>

        {user && confirmStatus !== 'idle' && (
          <section className="mock-exam-panel mock-exam-used" aria-live="polite" aria-labelledby="mock-exam-confirm-title">
            <h2 id="mock-exam-confirm-title">
              {confirmStatus === 'waiting' ? 'Confirming your Exam Pass' : 'Your pass has not shown up yet'}
            </h2>
            <p>
              {confirmStatus === 'waiting'
                ? 'Thanks for your purchase. This usually takes a few seconds.'
                : `Payments sometimes take a minute to reach us. Refresh this page in a minute. If your pass is still missing, email ${SUPPORT_EMAIL} with your Link receipt and we will sort it out.`}
            </p>
          </section>
        )}

        <section className="mock-exam-panel" aria-labelledby="mock-exam-rules-title">
          <h2 id="mock-exam-rules-title">Before you start</h2>
          <ul className="mock-exam-rules">
            <li>The clock keeps running if you leave the page or lock your phone.</li>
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

        {!isAuthReady || (user && (freeAttemptUsed === null || isPassLoading || confirmStatus === 'waiting')) ? null : user && passFailed ? (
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
              {EXAM_PASS_ON_SALE && !returnedFromCheckout && (
                <>
                  <a
                    ref={observeOffer} data-offer="exam_intro"
                    href={buildExamPassCheckoutUrl(user.id, user.email)}
                    className="lm-btn lm-btn--primary lm-btn--block"
                    onClick={() => trackEvent('exam_pass_checkout_opened', { placement: 'exam_intro' })}
                  >
                    Get the Exam Pass{EXAM_PASS_PRICE ? `, ${EXAM_PASS_PRICE}` : ''}
                  </a>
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
            <button type="button" className="lm-btn lm-btn--primary lm-btn--block mock-exam-start" onClick={start}>
              Start the 2:30 clock
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </button>
            <p className="mock-exam-note mock-exam-signin">
              {passActiveUntil
                ? `Exam Pass active until ${formatPassDate(passActiveUntil)}. Start as many mock exams as you like until then.`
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
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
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
        {renderBar(`Question ${number} of ${MOCK_EXAM_LENGTH}`, (number - 1) / MOCK_EXAM_LENGTH)}

        <section className="mock-exam-question" aria-labelledby="mock-exam-prompt">
          {renderQuestion(current, currentQuestion, selected, setSelected)}

          <button
            type="button"
            className="lm-btn lm-btn--primary lm-btn--block"
            onClick={submitAnswer}
            disabled={selected === null}
          >
            {number === MOCK_EXAM_LENGTH ? 'Go to review' : 'Next question'}
          </button>
        </section>

        <div className="mock-exam-end">
          {confirmingEnd ? (
            <div className="mock-exam-confirm" role="group" aria-label="End the exam early">
              <p>Stop here and go to review? Questions you have not reached count as missed.</p>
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
          {listed.length === 0 && <p className="mock-exam-note">No flagged questions.</p>}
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

        <button type="button" className="lm-btn lm-btn--primary lm-btn--block" onClick={() => finish(exam, false)}>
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
          <strong>{MOCK_DIFFICULTY_LABELS[summary.levelReached]}</strong>
          <span>Level reached</span>
        </div>
        <div>
          <strong>{formatDuration(duration)}</strong>
          <span>{summary.answered} answered</span>
        </div>
      </section>
      {saveMessage && <p className="mock-exam-note" role="status">{saveMessage}</p>}

      <section className="mock-exam-panel" aria-labelledby="mock-exam-areas-title">
        <h2 id="mock-exam-areas-title">By area</h2>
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
        {user && freeAttemptUsed && !isPassLoading && !passFailed && !hasPass && EXAM_PASS_ON_SALE && !returnedFromCheckout && (
          <div className="mock-next-pass">
            <h3>Want another timed attempt?</h3>
            <p>The Exam Pass includes unlimited mock exams{casePassEnabled && ' and all ' + catalog.length + ' clinical cases'} for 90 days. One payment, no automatic renewal.</p>
            <a className="lm-btn lm-btn--primary" ref={observeOffer} data-offer="exam_results"
              href={buildExamPassCheckoutUrl(user.id, user.email)}
              onClick={() => trackEvent('exam_pass_checkout_opened', { placement: 'exam_results' })}>
              Get the Exam Pass{EXAM_PASS_PRICE ? ' · ' + EXAM_PASS_PRICE : ''}
            </a>
            <FoundingPriceNote className="mock-exam-founding" />
            {casePassEnabled && <Link to="/pro" onClick={() => trackEvent('mock_compare_clicked')}>Compare plans</Link>}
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
          <p className="mock-exam-note">Nothing missed among the questions you answered.</p>
        )}
        {summary.answered < summary.total && (
          <p className="mock-exam-note">
            {summary.total - summary.answered} questions were not reached and count as missed.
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


      <button type="button" className="lm-btn lm-btn--primary lm-btn--block" onClick={restart}>
        Done
      </button>
    </div>
  );
}
