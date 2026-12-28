import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBookOpen,
  faClipboardList,
  faFlaskVial,
  faImages,
  faMagnifyingGlass,
  faRoute,
  faShieldHalved,
  faStopwatch,
  faTrophy
} from '@fortawesome/free-solid-svg-icons';
import { mockExamLabel, useMockAccess } from '../../hooks/useMockAccess';
import './ASCPReviewPage.css';

// Accents are study-module categories from the design system.
const studyModules = [
  {
    icon: faRoute,
    title: 'M(ASCP) microbiology study path',
    path: '/certification-study-paths',
    action: 'Open study path',
    accent: 'var(--teal-600)'
  },
  {
    icon: faFlaskVial,
    title: 'High-yield biochemical tests',
    path: '/biochemical-tests',
    action: 'Review tests',
    accent: 'var(--lm-biochem)'
  },
  {
    icon: faClipboardList,
    title: 'Clinical microbiology study quiz',
    path: '/study-quiz',
    action: 'Start quiz',
    accent: 'var(--sage-600)'
  },
  {
    icon: faStopwatch,
    title: 'Adaptive mock exam',
    path: '/mock-exam',
    action: 'Start mock exam',
    accent: 'var(--teal-600)'
  },
  {
    icon: faImages,
    title: 'Visual Atlas bench cards',
    path: '/visuals',
    action: 'Browse visuals',
    accent: 'var(--lm-gram-neg)'
  }
];

const reviewLoopSteps = [
  { icon: faBookOpen, number: '1', title: 'Foundations', detail: 'Gram stain logic' },
  { icon: faFlaskVial, number: '2', title: 'Bench tests', detail: 'QC and reactions' },
  { icon: faRoute, number: '3', title: 'Organism ID', detail: 'Roadmaps' },
  { icon: faClipboardList, number: '4', title: 'Quiz reps', detail: 'Saved misses' }
];

const searchIntents = [
  { icon: faBookOpen, label: 'M(ASCP) microbiology study path', path: '/learn/ascp-m-microbiology-study-path' },
  { icon: faRoute, label: 'Gram-positive organism ID review', path: '/gram-positive-roadmap' },
  { icon: faRoute, label: 'Gram-negative organism ID review', path: '/gram-negative-roadmap' },
  { icon: faShieldHalved, label: 'Safety and special-pathogen traps', path: '/do-not-routine-culture' },
  { icon: faBookOpen, label: 'Mycology and fungal ID review', path: '/learn#mycology' },
  { icon: faBookOpen, label: 'Parasitology review', path: '/learn#parasitology' },
  { icon: faMagnifyingGlass, label: 'Search all Learn Microbes review content', path: '/search' }
];

// The mock exam leads until its free attempt is used, then the study path does.
function ReviewStart() {
  const access = useMockAccess();
  const mockFirst = access !== 'used';
  const mock = (
    <Link className={`lm-btn ${mockFirst ? 'lm-btn--primary' : 'lm-btn--secondary'} lm-btn--block`} to="/mock-exam">
      <FontAwesomeIcon icon={faStopwatch} aria-hidden="true" />
      {mockExamLabel[access]}
    </Link>
  );
  const path = (
    <Link className={`lm-btn ${mockFirst ? 'lm-btn--secondary' : 'lm-btn--primary'} lm-btn--block`} to="/certification-study-paths">
      <FontAwesomeIcon icon={faTrophy} aria-hidden="true" />
      Start ASCP study path
    </Link>
  );
  if (!mockFirst) return <>{path}{mock}</>;
  return (
    <>
      {mock}
      {access !== 'open' && <small className="ascp-mock-note">
        100 timed questions. Allow 2 hours 30 minutes.{access === 'guest' && ' Free account required.'}
      </small>}
      {path}
    </>
  );
}

const ASCPReviewPage: React.FC = () => (
  <div className="ascp-review-page">
    <section className="ascp-hero" aria-labelledby="ascp-review-title">
      <div className="ascp-hero-copy">
        <span className="lm-kicker">Built for the boards</span>
        <h1 id="ascp-review-title">Clinical microbiology review for MLS students and M(ASCP) prep.</h1>
        <p>
          Learn Microbes organizes microbiology study around bench logic: organism identification, biochemical tests,
          safety escalation, visual readouts, and quiz reps. Use this page as a practical ASCP microbiology review
          hub while you prepare for M(ASCP), MLS coursework, or clinical bench onboarding. The same
          microbiology fundamentals also help if you&rsquo;re reviewing for AMT, the Philippine MTLE, or
          another local board exam.
        </p>
      </div>
      <div className="ascp-hero-actions">
        <ReviewStart />
        <Link className="lm-btn lm-btn--secondary lm-btn--block" to="/study-quiz">
          <FontAwesomeIcon icon={faClipboardList} aria-hidden="true" />
          Practice questions
        </Link>
        <Link className="ascp-pass-link" to="/pro">See the Exam Pass</Link>
      </div>
    </section>

    <section className="ascp-loop" aria-labelledby="ascp-flow-title">
      <span className="lm-kicker">Study loop map</span>
      <h2 id="ascp-flow-title">Study, quiz, then target the miss.</h2>
      <ol className="ascp-loop-grid">
        {reviewLoopSteps.map((step) => (
          <li className="ascp-loop-step" key={step.title}>
            <span className="ascp-loop-marker" aria-hidden="true">
              <span>{step.number}</span>
              <FontAwesomeIcon icon={step.icon} />
            </span>
            <strong>{step.title}</strong>
            <small>{step.detail}</small>
          </li>
        ))}
      </ol>
      <div className="lm-callout lm-callout--info ascp-loop-callout">
        <span className="lm-callout-eyebrow">Weak-area loop</span>
        <p>Missed questions become the next review block, so every session is more targeted than the last.</p>
      </div>
    </section>

    <section className="ascp-modules" aria-labelledby="ascp-review-modules-title">
      <span className="lm-kicker">Study modules</span>
      <h2 id="ascp-review-modules-title">Start with the highest-yield routes.</h2>
      <div className="ascp-module-grid">
        {studyModules.map((module) => (
          <Link
            key={module.title}
            to={module.path}
            className="ascp-module lm-tinted"
            style={{ '--lm-accent': module.accent } as React.CSSProperties}
          >
            <span className="lm-icon-sq" aria-hidden="true">
              <FontAwesomeIcon icon={module.icon} />
            </span>
            <span className="ascp-module-copy">
              <strong>{module.title}</strong>
              <span className="ascp-module-action">
                {module.action}
                <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>

    <section className="ascp-intents" aria-labelledby="ascp-search-intent-title">
      <span className="lm-kicker">Common search goals</span>
      <h2 id="ascp-search-intent-title">If you are searching for ASCP microbiology review, start here.</h2>
      <div className="ascp-intent-list">
        {searchIntents.map((intent) => (
          <Link key={intent.path} to={intent.path}>
            <FontAwesomeIcon icon={intent.icon} aria-hidden="true" />
            {intent.label}
          </Link>
        ))}
      </div>
    </section>

    <section className="ascp-disclaimer" aria-label="ASCP relationship note">
      <div className="lm-callout">
        <span className="lm-callout-eyebrow">Independent educational review</span>
        <p>
          Learn Microbes is not an official ASCP product and does not replace ASCP content guidelines, eligibility rules,
          or exam policies. Use official ASCP resources for final exam requirements.
        </p>
      </div>
    </section>
  </div>
);

export default ASCPReviewPage;
