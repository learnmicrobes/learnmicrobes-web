import { useStudyStorage } from '../../hooks/useStudyStorage';
import { readStudyJson, type StudyStorage } from '../../utils/studyStorage';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCheck, faFire, faXmark } from '@fortawesome/free-solid-svg-icons';
import { getDailyQuestion } from '../../data/dailyQuestion';
import {
  formatDateStamp,
  formatShortDateStamp,
  getDateDayNumber,
  getLocalDateStamp,
  getRecentDateStamps,
  isValidDateStamp
} from '../../data/dailyRotation';
import './DailyQuestion.css';

/**
 * One question a day, at a permanent URL.
 *
 * The posting loop this serves is: the question goes out on social, and the link
 * in the comments brings people here for the answer. A post keeps getting found
 * for weeks, so the link has to name its day — "today's question" would answer
 * the wrong one by the time half the readers tap it.
 *
 * The day is a query parameter, `/daily?d=2026-11-29`, and not a path segment.
 * GitHub Pages serves a file per path and 404s anything it has no file for, so
 * `/daily/2026-11-29` would mean pre-rendering every past day forever: a rolling
 * window would turn every older link into a hard 404 exactly when the long tail
 * matters. A query string never changes which file is served, so one page
 * answers for every date, for good.
 */

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const ARCHIVE_DAYS = 14;

type StoredResult = { choice: number; revealed: boolean };
type StoredStreak = { count: number; lastStamp: string };

const resultKey = (stamp: string) => `learnmicrobes_daily_result_${stamp}`;
const STREAK_KEY = 'learnmicrobes_daily_streak';

/**
 * A streak only moves on today's question. Answering an old one from the archive
 * is reading, not a return visit, and counting it would make the number a lie.
 */
const advanceStreak = (storage: StudyStorage, today: string): StoredStreak => {
  const current = readStudyJson<StoredStreak>(storage, STREAK_KEY);
  if (current?.lastStamp === today) {
    return current;
  }
  const yesterday = getDateDayNumber(today) - 1;
  const continuing = current && getDateDayNumber(current.lastStamp) === yesterday;
  const next: StoredStreak = { count: continuing ? current.count + 1 : 1, lastStamp: today };
  storage.setItem(STREAK_KEY, JSON.stringify(next));
  return next;
};

export default function DailyQuestionPage() {
  const storage = useStudyStorage();
  const [searchParams] = useSearchParams();
  const today = useMemo(() => getLocalDateStamp(), []);

  const requested = searchParams.get('d') ?? today;
  const isKnownDate = isValidDateStamp(requested);
  const isFuture = isKnownDate && getDateDayNumber(requested) > getDateDayNumber(today);
  const dateStamp = isKnownDate && !isFuture ? requested : today;
  const isToday = dateStamp === today;

  const daily = useMemo(() => getDailyQuestion(dateStamp), [dateStamp]);

  const [result, setResult] = useState<StoredResult | null>(null);
  const [streak, setStreak] = useState<StoredStreak | null>(null);

  useEffect(() => {
    setResult(readStudyJson<StoredResult>(storage, resultKey(dateStamp)));
    setStreak(readStudyJson<StoredStreak>(storage, STREAK_KEY));
  }, [dateStamp, storage]);

  const answer = (choice: number) => {
    if (result) {
      return;
    }
    const next: StoredResult = { choice, revealed: false };
    setResult(next);
    storage.setItem(resultKey(dateStamp), JSON.stringify(next));
    if (isToday) {
      setStreak(advanceStreak(storage, today));
    }
  };

  const revealWithoutAnswering = () => {
    if (result) {
      return;
    }
    const next: StoredResult = { choice: -1, revealed: true };
    setResult(next);
    storage.setItem(resultKey(dateStamp), JSON.stringify(next));
  };

  const isCorrect = result ? result.choice === daily.answerIndex : false;
  const isAnswered = result !== null;
  const archive = useMemo(() => getRecentDateStamps(today, ARCHIVE_DAYS), [today]);

  return (
    <div className="daily-page">
      <header className="daily-head">
        <span className="lm-kicker">Question of the day</span>
        <h1 id="daily-title">{formatDateStamp(dateStamp)}</h1>
        <div className="daily-meta">
          <span className="daily-chip">{daily.poolLabel}</span>
          <span className="daily-chip daily-chip--quiet">{daily.question.difficulty}</span>
          {isToday && streak && streak.count > 1 && (
            <span className="daily-streak">
              <FontAwesomeIcon icon={faFire} aria-hidden="true" />
              {streak.count} days running
            </span>
          )}
        </div>
      </header>

      {!isToday && (
        <p className="daily-notice">
          {isFuture
            ? 'That question has not come up yet, so here is today’s.'
            : 'You are reading an earlier day.'}{' '}
          <Link to="/daily">Go to today&rsquo;s question</Link>
        </p>
      )}

      <section className="daily-card" aria-labelledby="daily-prompt">
        <p className="daily-prompt" id="daily-prompt">{daily.question.prompt}</p>

        <ul className="daily-choices">
          {daily.choices.map((choice, index) => {
            const chosen = result?.choice === index;
            const correct = index === daily.answerIndex;
            const state = !isAnswered ? '' : correct ? ' is-correct' : chosen ? ' is-wrong' : ' is-muted';
            return (
              <li key={choice}>
                <button
                  type="button"
                  className={`daily-choice${state}`}
                  onClick={() => answer(index)}
                  disabled={isAnswered}
                  aria-pressed={chosen}
                >
                  <span className="daily-letter" aria-hidden="true">{LETTERS[index] ?? '-'}</span>
                  <span className="daily-choice-text">{choice}</span>
                  {isAnswered && correct && (
                    <FontAwesomeIcon className="daily-mark" icon={faCheck} aria-label="Correct answer" />
                  )}
                  {isAnswered && chosen && !correct && (
                    <FontAwesomeIcon className="daily-mark" icon={faXmark} aria-label="Your answer" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {!isAnswered && (
          <button type="button" className="daily-skip" onClick={revealWithoutAnswering}>
            Just show me the answer
          </button>
        )}

        {isAnswered && (
          <div className="daily-reveal" role="status">
            <p className={`daily-verdict${isCorrect ? ' is-correct' : ''}`}>
              {result?.revealed ? 'The answer' : isCorrect ? 'Correct' : 'Not this time'}
            </p>
            <p className="daily-explanation">{daily.question.explanation}</p>
            {daily.related && (
              <Link className="daily-related" to={daily.related.path}>
                <span className="daily-related-kind">{daily.related.kind}</span>
                <span className="daily-related-title">{daily.related.title}</span>
                <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </section>

      {isAnswered && (
        <section className="daily-next" aria-label="What next">
          {isToday ? (
            <p className="daily-next-line">A new question lands at midnight.</p>
          ) : (
            <p className="daily-next-line">
              <Link to="/daily">Today&rsquo;s question</Link> is waiting.
            </p>
          )}
          <div className="daily-next-actions">
            <Link className="lm-btn lm-btn--primary" to="/study-quiz">Answer more questions</Link>
            <Link className="lm-btn lm-btn--secondary" to="/visuals">Open the Visual Atlas</Link>
          </div>
        </section>
      )}

      <section className="daily-archive" aria-labelledby="daily-archive-title">
        <h2 id="daily-archive-title">Earlier questions</h2>
        <ul className="daily-archive-list">
          {archive.map((entry) => (
            <li key={entry}>
              <Link
                className={`daily-archive-link${entry === dateStamp ? ' is-current' : ''}`}
                to={entry === today ? '/daily' : `/daily?d=${entry}`}
                aria-current={entry === dateStamp ? 'page' : undefined}
              >
                {entry === today ? 'Today' : formatShortDateStamp(entry)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
