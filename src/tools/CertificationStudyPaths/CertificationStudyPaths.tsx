import { useStudyStorage } from '../../hooks/useStudyStorage';
import type { StudyStorage } from '../../utils/studyStorage';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  faArrowLeft,
  faCheck,
  faFlaskVial,
  faLightbulb,
  faPlay,
  faRoute,
  faTrophy,
  faXmark
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AlphaValidationCTA from '../../components/AlphaValidationCTA/AlphaValidationCTA';
import { trackEvent } from '../../utils/analytics';
import StudyQuiz from '../StudyQuiz/StudyQuiz';
import type { StudyQuizCategory, StudyQuizDifficulty } from '../StudyQuiz/StudyQuiz';
import './CertificationStudyPaths.css';

type ExamLevel = 'M' | 'SM';

type ExamPath = {
  badge: ExamLevel;
  title: string;
  audience: string;
  focus: string[];
};

type StudyArea = {
  id: string;
  title: string;
  // Fits under a stop on the study-route diagram, even at phone width.
  shortTitle: string;
  status: 'Covered' | 'Partial' | 'Coming soon';
  highYield: string;
  quizCategory: StudyQuizCategory;
  quizDifficulty: StudyQuizDifficulty;
  mFocus: string;
  smFocus: string;
  tools: { label: string; path: string }[];
};

type QuizTarget = {
  title: string;
  category: StudyQuizCategory;
  difficulty: StudyQuizDifficulty;
};

const COMPLETION_STORAGE_KEY = 'learnmicrobes_cert_path_completed_steps';
const LEVEL_STORAGE_KEY = 'learnmicrobes_cert_path_level';

const examPaths: ExamPath[] = [
  {
    badge: 'M',
    title: 'M(ASCP) Scientist in Microbiology',
    audience: 'Best first path for students, new microbiology learners, exam takers, and new bench professionals.',
    focus: [
      'Core organism identification',
      'Specimen and culture workflow',
      'Test principles and expected reactions',
      'Foundational mycology, parasitology, virology, and molecular methods'
    ]
  },
  {
    badge: 'SM',
    title: 'SM(ASCP) Specialist in Microbiology',
    audience: 'Advanced path for experienced microbiology professionals building specialist-level depth.',
    focus: [
      'Advanced interpretation and troubleshooting',
      'Method limits, validation, QC, and safety',
      'Consultation-level organism and syndrome patterns',
      'Laboratory operations and administration depth'
    ]
  }
];

const studyAreas: StudyArea[] = [
  {
    id: 'preanalytic-safety',
    title: 'Preanalytic + Safety',
    shortTitle: 'Preanalytic',
    status: 'Covered',
    highYield: 'Start here',
    quizCategory: 'preanalytics',
    quizDifficulty: 'beginner',
    mFocus: 'Specimen quality, rejection logic, transport, setup, and basic safety choices.',
    smFocus: 'Escalation decisions, exposure risk, workflow policy, and consult-level specimen guidance.',
    tools: [
      { label: 'Syndrome Path', path: '/syndrome-diagnostic-path' },
      { label: 'Do Not Routine Culture', path: '/do-not-routine-culture' },
      { label: 'Unknown Isolate Workup', path: '/unknown-isolate-workup' }
    ]
  },
  {
    id: 'bacteriology',
    title: 'Bacteriology',
    shortTitle: 'Bacteriology',
    status: 'Covered',
    highYield: 'Largest exam lane',
    quizCategory: 'bacteriology',
    quizDifficulty: 'intermediate',
    mFocus: 'Gram stain, colony morphology, common biochemical tests, and routine organism branches.',
    smFocus: 'Fastidious organisms, unusual patterns, mixed cultures, resistance clues, and advanced workup strategy.',
    tools: [
      { label: 'Gram Positive Roadmap', path: '/gram-positive-roadmap' },
      { label: 'Gram Negative Roadmap', path: '/gram-negative-roadmap' },
      { label: 'Anaerobe Roadmap', path: '/obligate-anaerobe-roadmap' },
      { label: 'Biochemical Tests', path: '/biochemical-tests' }
    ]
  },
  {
    id: 'mycobacteriology',
    title: 'Mycobacteriology + Nocardia',
    shortTitle: 'AFB',
    status: 'Partial',
    highYield: 'Safety heavy',
    quizCategory: 'mycobacteriology',
    quizDifficulty: 'intermediate',
    mFocus: 'AFB logic, safety, stains, culture basics, and when molecular methods matter.',
    smFocus: 'MTB/NTM interpretation, slow growth pitfalls, rule-out safety, and reference testing decisions.',
    tools: [
      { label: 'Special Pathogens Hub', path: '/special-pathogens' },
      { label: 'Do Not Routine Culture', path: '/do-not-routine-culture' },
      { label: 'Guides', path: '/guides?guide=mycobacteria' }
    ]
  },
  {
    id: 'mycology',
    title: 'Mycology',
    shortTitle: 'Mycology',
    status: 'Partial',
    highYield: 'Morphology traps',
    quizCategory: 'mycology',
    quizDifficulty: 'intermediate',
    mFocus: 'Yeast and mold basics, morphology language, dimorphic clues, and clinically important patterns.',
    smFocus: 'Advanced mold ID, antifungal interpretation, reference decisions, and uncommon organism patterns.',
    tools: [
      { label: 'Guides', path: '/guides?guide=fungal-identification-overview' },
      { label: 'Search', path: '/search' }
    ]
  },
  {
    id: 'parasitology',
    title: 'Parasitology',
    shortTitle: 'Parasitology',
    status: 'Partial',
    highYield: 'Image recognition',
    quizCategory: 'parasitology',
    quizDifficulty: 'intermediate',
    mFocus: 'Specimen choice, ova and parasite methods, blood parasite basics, and high-yield organism recognition.',
    smFocus: 'Advanced life-cycle interpretation, uncommon parasites, method limitations, and consult support.',
    tools: [
      { label: 'Guides', path: '/guides?guide=parasitology-lab-methods-overview' },
      { label: 'Search', path: '/search' }
    ]
  },
  {
    id: 'virology',
    title: 'Virology',
    shortTitle: 'Virology',
    status: 'Partial',
    highYield: 'Method selection',
    quizCategory: 'virology',
    quizDifficulty: 'intermediate',
    mFocus: 'Syndrome-based method selection, antigen/NAAT/serology basics, and result timing.',
    smFocus: 'Complex interpretation, viral load/resistance context, transplant patterns, and molecular limits.',
    tools: [
      { label: 'Guides', path: '/guides?guide=virology-methods-and-strategies' },
      { label: 'Syndrome Path', path: '/syndrome-diagnostic-path' }
    ]
  },
  {
    id: 'molecular',
    title: 'Molecular Microbiology',
    shortTitle: 'Molecular',
    status: 'Partial',
    highYield: 'Know when to use it',
    quizCategory: 'virology',
    quizDifficulty: 'advanced',
    mFocus: 'NAAT principles, direct detection, resistance targets, and when molecular testing beats culture.',
    smFocus: 'Validation, contamination control, result limitations, and advanced interpretation.',
    tools: [
      { label: 'Guides', path: '/guides?guide=nucleic-acid-based-analysis' },
      { label: 'Special Pathogens Hub', path: '/special-pathogens' }
    ]
  },
  {
    id: 'lab-operations-qc',
    title: 'Lab Operations + QC',
    shortTitle: 'Lab ops + QC',
    status: 'Partial',
    highYield: 'Easy points if organized',
    quizCategory: 'postanalytics',
    quizDifficulty: 'advanced',
    mFocus: 'Quality control basics, test performance, safety, instrumentation, and workflow awareness.',
    smFocus: 'Quality management, validation, risk management, personnel, budget, and administration topics.',
    tools: [
      { label: 'Biochemical Tests', path: '/biochemical-tests' },
      { label: 'Study Quiz', path: '/study-quiz' }
    ]
  }
];

const statusClass = (status: StudyArea['status']) => status.toLowerCase().replace(/\s+/g, '-');

const readCompletedSteps = (storage: StudyStorage) => {
  try {
    const saved = storage.getItem(COMPLETION_STORAGE_KEY);
    return saved ? JSON.parse(saved) as string[] : [];
  } catch {
    return [];
  }
};

type PathHeaderProps = {
  completedCount: number;
  totalCount: number;
  onOpenDiagnostic: () => void;
};

const PathHeader: React.FC<PathHeaderProps> = ({
  completedCount,
  totalCount,
  onOpenDiagnostic
}) => {
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <>
      <header className="cert-path-header">
        <div className="cert-path-header-actions">
          <button type="button" onClick={onOpenDiagnostic} className="cert-path-diagnostic-btn">
            <FontAwesomeIcon icon={faRoute} />
            Find my start
          </button>
        </div>
        <span className="cert-path-kicker">Certification study paths</span>
        <h1>M first, SM later: build your microbiology study map by exam goal.</h1>
        <p>
          Each ASCP microbiology content area, linked to the Learn Microbes tools that teach it. Start with
          M(ASCP) if you are a student or new learner, then quiz each area before moving on.
        </p>
      </header>
      <aside className="cert-did-you-know" aria-labelledby="cert-dyk-title">
        <span className="cert-dyk-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faLightbulb} />
        </span>
        <div>
          <strong id="cert-dyk-title">Did you know?</strong>
          <p>
            ASCP publishes an official content guideline for the M and SM exams that lists every area the exam
            draws from. The stops on this page follow that outline. This is a Learn Microbes study organizer, not
            an ASCP product, so confirm eligibility and the current guideline with ASCP before you book.
          </p>
          <div className="cert-dyk-links">
            <a
              href="https://ascpcontentwebsite.blob.core.windows.net/boccontent/docs/default-source/explore-credentials/content-guidelines/ascp_ascpi_m_sm_content_guideline2eefb50b-d1b5-4206-9347-7f21af63bf1d.pdf?sfvrsn=b3fa9d78_1"
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the M/SM content guideline
            </a>
            <a href="https://www.ascp.org/boc/explore-credentials/view-all-credentials/M" target="_blank" rel="noopener noreferrer">
              M(ASCP) credential
            </a>
            <a href="https://www.ascp.org/boc/explore-credentials/view-all-credentials/SM" target="_blank" rel="noopener noreferrer">
              SM(ASCP) credential
            </a>
          </div>
        </div>
      </aside>
      <div className="cert-path-sticky-progress" aria-label="Certification study path progress">
        <div className="cert-path-progress-copy">
          <span>Certification Study Paths</span>
          <strong>{completedCount}/{totalCount} reviewed | {progressPercent}%</strong>
        </div>
        <div
          className="cert-path-progress"
          role="progressbar"
          aria-label={`${completedCount} of ${totalCount} study areas reviewed`}
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-valuenow={completedCount}
        >
          <span style={{ width: `${progressPercent}%` }} />
        </div>
      </div>
    </>
  );
};

type PathCardProps = {
  area: StudyArea;
  level: ExamLevel;
  completed: boolean;
  highlighted: boolean;
  onNavigate: (path: string) => void;
  onQuiz: () => void;
  onComplete: (area: StudyArea) => void;
};

const PathCard: React.FC<PathCardProps> = ({ area, level, completed, highlighted, onNavigate, onQuiz, onComplete }) => (
  <article
    id={`cert-card-${area.id}`}
    className={`cert-area-card ${completed ? 'completed' : ''} ${highlighted ? 'return-highlight' : ''}`}
    tabIndex={-1}
  >
    <div className="cert-area-card-top">
      <div>
        <span className="cert-high-yield-badge">{area.highYield}</span>
        <h3>{area.title}</h3>
      </div>
      <div className="cert-area-status-stack">
        {completed && (
          <span className="cert-complete-tick" aria-label={`${area.title} area reviewed`}>
            <FontAwesomeIcon icon={faCheck} />
          </span>
        )}
        <span className={`cert-status ${statusClass(area.status)}`}>{area.status}</span>
      </div>
    </div>
    <p className="cert-area-focus">{level === 'M' ? area.mFocus : area.smFocus}</p>
    <div className="cert-tool-links" aria-label={`${area.title} Learn Microbes tools`}>
      {area.tools.map((tool) => (
        <button key={`${area.title}-${tool.label}`} type="button" onClick={() => onNavigate(tool.path)}>
          {tool.label}
        </button>
      ))}
    </div>
    <div className="cert-card-actions">
      <button
        type="button"
        className="cert-quiz-btn"
        onClick={onQuiz}
        aria-label={`Quiz this area: ${area.title}`}
      >
        <FontAwesomeIcon icon={faPlay} />
        Quiz this area
      </button>
      <button
        type="button"
        className="cert-complete-btn"
        onClick={() => onComplete(area)}
        aria-pressed={completed}
      >
        <FontAwesomeIcon icon={completed ? faCheck : faFlaskVial} />
        {completed ? 'Reviewed' : 'Mark reviewed'}
      </button>
    </div>
  </article>
);

type RouteLayout = {
  className: string;
  viewBox: string;
  track: string;
  stops: { x: number; y: number }[];
};

// Desktop runs the eight stops along one line; phones fold it into two rows of
// four so the labels stay readable instead of shrinking with the drawing.
const routeLayouts: RouteLayout[] = [
  {
    className: 'cert-route-svg cert-route-svg--wide',
    viewBox: '0 0 1000 108',
    track: 'M 62 38 H 938',
    stops: studyAreas.map((_, index) => ({ x: 62 + index * 125.14, y: 38 }))
  },
  {
    className: 'cert-route-svg cert-route-svg--narrow',
    viewBox: '0 0 360 196',
    track: 'M 45 36 H 315 A 46 46 0 0 1 315 128 H 45',
    stops: studyAreas.map((_, index) => (
      index < 4
        ? { x: 45 + index * 90, y: 36 }
        : { x: 315 - (index - 4) * 90, y: 128 }
    ))
  }
];

type StudyRouteProps = {
  completed: Set<string>;
  onPick: (area: StudyArea) => void;
};

const StudyRoute: React.FC<StudyRouteProps> = ({ completed, onPick }) => (
  <>
    {routeLayouts.map((layout) => (
      <svg
        key={layout.className}
        className={layout.className}
        viewBox={layout.viewBox}
        role="group"
        aria-label="Study route: tap a stop to jump to that area"
      >
        <path className="cert-route-track" d={layout.track} />
        {studyAreas.map((area, index) => {
          const { x, y } = layout.stops[index];
          const reviewed = completed.has(area.id);

          return (
            <g
              key={area.id}
              className={`cert-route-stop ${reviewed ? 'reviewed' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`Stop ${index + 1}, ${area.title}, ${reviewed ? 'reviewed' : 'not reviewed yet'}`}
              onClick={() => onPick(area)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onPick(area);
                }
              }}
            >
              <circle cx={x} cy={y} r="17" />
              <text className="cert-route-num" x={x} y={y + 5}>{reviewed ? '✓' : index + 1}</text>
              <text className="cert-route-label" x={x} y={y + 42}>{area.shortTitle}</text>
            </g>
          );
        })}
      </svg>
    ))}
  </>
);

type MiniDiagnosticModalProps = {
  onClose: () => void;
  onChoose: (area: StudyArea) => void;
};

const MiniDiagnosticModal: React.FC<MiniDiagnosticModalProps> = ({ onClose, onChoose }) => (
  <div className="cert-modal-backdrop" role="presentation">
    <section className="cert-mini-modal" role="dialog" aria-modal="true" aria-labelledby="cert-mini-diagnostic-title">
      <div className="cert-modal-header">
        <div>
          <span className="cert-path-kicker">Mini diagnostic</span>
          <h2 id="cert-mini-diagnostic-title">Pick your starting weakness</h2>
        </div>
        <button type="button" className="cert-path-icon-btn" onClick={onClose} aria-label="Close mini diagnostic">
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>
      <div className="cert-diagnostic-options">
        {[
          { label: 'Specimen setup, rejection, safety', areaId: 'preanalytic-safety' },
          { label: 'Gram stain to organism ID', areaId: 'bacteriology' },
          { label: 'Fungi, parasites, viruses, AFB', areaId: 'mycology' }
        ].map((option) => {
          const area = studyAreas.find((item) => item.id === option.areaId) ?? studyAreas[0];
          return (
            <button key={option.areaId} type="button" onClick={() => onChoose(area)}>
              <span>{option.label}</span>
              <strong>Start with {area.title}</strong>
            </button>
          );
        })}
      </div>
    </section>
  </div>
);

const CertificationStudyPaths: React.FC = () => {
  const storage = useStudyStorage();
  const navigate = useNavigate();
  const [completedSteps, setCompletedSteps] = useState<string[]>(() => readCompletedSteps(storage));
  const [quizTarget, setQuizTarget] = useState<QuizTarget | null>(null);
  const [activeAreaId, setActiveAreaId] = useState('');
  const [highlightedAreaId, setHighlightedAreaId] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [level, setLevel] = useState<ExamLevel>(() => {
    try {
      return storage.getItem(LEVEL_STORAGE_KEY) === 'SM' ? 'SM' : 'M';
    } catch {
      return 'M';
    }
  });
  const completedSet = useMemo(() => new Set(completedSteps), [completedSteps]);
  const allAreasReviewed = completedSteps.length >= studyAreas.length;

  useEffect(() => {
    trackEvent('certification_path_opened', {
      page: 'certification_study_paths'
    });
  }, []);

  useEffect(() => {
    storage.setItem(COMPLETION_STORAGE_KEY, JSON.stringify(completedSteps));
  }, [completedSteps, storage]);

  useEffect(() => {
    document.body.classList.toggle('cert-quiz-modal-open', Boolean(quizTarget));

    return () => {
      document.body.classList.remove('cert-quiz-modal-open');
    };
  }, [quizTarget]);

  useEffect(() => {
    if (!quizTarget) {
      return undefined;
    }

    // Guarded: React's development double-mount would otherwise stack two
    // entries and swallow the first Back press.
    if (!window.history.state?.lmCertQuiz) {
      window.history.pushState({ ...window.history.state, lmCertQuiz: true }, '');
    }
    const handlePopState = () => finishQuizModal();
    window.addEventListener('popstate', handlePopState);

    return () => window.removeEventListener('popstate', handlePopState);
  }, [quizTarget]);

  useEffect(() => {
    if (!quizTarget && !isDiagnosticOpen) {
      return undefined;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      if (quizTarget) {
        closeQuizModal();
        return;
      }

      setIsDiagnosticOpen(false);
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isDiagnosticOpen, quizTarget]);

  const chooseLevel = (nextLevel: ExamLevel) => {
    setLevel(nextLevel);
    try {
      storage.setItem(LEVEL_STORAGE_KEY, nextLevel);
    } catch {
      // Private windows can refuse storage; the choice still applies for this visit.
    }
  };

  const handleComplete = (area: StudyArea) => {
    setCompletedSteps((steps) => {
      const nextSteps = steps.includes(area.id)
        ? steps.filter((step) => step !== area.id)
        : [...steps, area.id];
      const didComplete = !steps.includes(area.id);
      setAnnouncement(`${area.title} ${didComplete ? 'marked reviewed' : 'marked not reviewed'}.`);
      return nextSteps;
    });
  };

  const returnToArea = (areaId: string) => {
    if (!areaId) {
      return;
    }

    window.setTimeout(() => {
      const card = document.getElementById(`cert-card-${areaId}`);
      setHighlightedAreaId(areaId);
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card?.focus({ preventScroll: true });
    }, 80);
    window.setTimeout(() => setHighlightedAreaId(''), 2200);
  };

  function finishQuizModal() {
    const returnAreaId = activeAreaId;
    setQuizTarget(null);
    setAnnouncement('Returned to your certification study path.');
    returnToArea(returnAreaId);
  }

  // The quiz is a modal, so the phone's Back gesture should close it and land
  // back on the area card. Without a history entry of its own, Back left the
  // page entirely and the student lost their place.
  function closeQuizModal() {
    if (window.history.state?.lmCertQuiz) {
      window.history.back();
      return;
    }

    finishQuizModal();
  }

  // Leaving for the full quiz page means the modal's history entry is never
  // popped, so clear its marker before navigating away.
  const openFullQuizPage = () => {
    if (window.history.state?.lmCertQuiz) {
      const { lmCertQuiz, ...rest } = window.history.state;
      window.history.replaceState(rest, '');
    }

    navigate('/study-quiz');
  };

  const handleQuiz = (area: StudyArea) => {
    const target = {
      title: area.title,
      category: area.quizCategory,
      difficulty: area.quizDifficulty
    };

    setActiveAreaId(area.id);
    setQuizTarget(target);
    setAnnouncement(`Quiz opened for ${target.title}.`);
  };

  const handleDiagnosticChoose = (area: StudyArea) => {
    setIsDiagnosticOpen(false);
    setAnnouncement(`Suggested starting step: ${area.title}.`);
    returnToArea(area.id);
  };

  return (
    <div className="cert-path-page">
      <div className="cert-path-live-region" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <PathHeader
        completedCount={completedSteps.length}
        totalCount={studyAreas.length}
        onOpenDiagnostic={() => setIsDiagnosticOpen(true)}
      />

      {allAreasReviewed && (
        <section className="cert-streak-badge" aria-label="Certification path streak complete">
          <FontAwesomeIcon icon={faTrophy} />
          <div>
            <span>Path cleared</span>
            <strong>Every area reviewed</strong>
          </div>
          <button type="button" onClick={() => navigate('/study-quiz')}>
            Take a mixed review quiz
          </button>
        </section>
      )}

      <section className="cert-path-choice-wrap" aria-labelledby="cert-path-choice-title">
        <h2 id="cert-path-choice-title" className="cert-path-choice-title">I am studying for</h2>
        <div className="cert-path-choice" role="group" aria-labelledby="cert-path-choice-title">
          {examPaths.map((path) => (
            <button
              type="button"
              className={`cert-exam-card ${level === path.badge ? 'active' : ''}`}
              key={path.badge}
              aria-pressed={level === path.badge}
              onClick={() => chooseLevel(path.badge)}
            >
              <span className="cert-exam-card-top">
                <span className="cert-exam-badge">{path.badge}</span>
                <strong>{path.title}</strong>
              </span>
              <span className="cert-exam-audience">{path.audience}</span>
              <span className="cert-exam-focus">
                {path.focus.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="cert-route" aria-labelledby="cert-route-title">
        <div className="cert-route-head">
          <span className="cert-path-kicker">Your study route</span>
          <h2 id="cert-route-title">Eight stops, two passes.</h2>
          <p>
            Pass 1 covers the M(ASCP) core at every stop. Pass 2 goes back to your weak stops for SM(ASCP) depth.
            Tap a stop to jump to it.
          </p>
        </div>
        <StudyRoute completed={completedSet} onPick={(area) => returnToArea(area.id)} />
        <ol className="cert-route-loop" aria-label="At every stop">
          <li>Read the linked tools</li>
          <li>Quiz the area</li>
          <li>Mark it reviewed</li>
        </ol>
      </section>

      <section className="cert-area-section" aria-labelledby="cert-area-title">
        <div className="cert-area-heading">
          <span className="cert-path-kicker">Study areas</span>
          <h2 id="cert-area-title">
            {level === 'M' ? 'What M(ASCP) expects at each stop' : 'What SM(ASCP) adds at each stop'}
          </h2>
          <p>
            Covered: full tools and questions here. Partial: some practice sets and visual ID work are
            still being built.
          </p>
        </div>

        <div className="cert-area-grid">
          {studyAreas.map((area) => (
            <PathCard
              key={area.id}
              area={area}
              level={level}
              completed={completedSet.has(area.id)}
              highlighted={highlightedAreaId === area.id}
              onNavigate={navigate}
              onQuiz={() => handleQuiz(area)}
              onComplete={handleComplete}
            />
          ))}
        </div>
      </section>

      <AlphaValidationCTA
        location="certification_study_paths"
        title="Help validate certification study paths"
        body="Tell us which exam path you are studying for, which areas feel missing, and whether saved progress or bookmarks would help your review."
      />

      {quizTarget && (
        <div className="cert-modal-backdrop quiz" role="presentation" onClick={closeQuizModal}>
          <section
            className="cert-quiz-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-quiz-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cert-quiz-modal-bar">
              <button type="button" className="cert-back-to-path-btn" onClick={closeQuizModal}>
                <FontAwesomeIcon icon={faArrowLeft} />
                Study path
              </button>
              <button type="button" className="cert-open-full-quiz-btn" onClick={openFullQuizPage}>
                Full quiz page
              </button>
            </div>
            <div className="cert-modal-header">
              <div>
                <h2 id="cert-quiz-modal-title">{quizTarget.title}</h2>
                <p>{quizTarget.category} / {quizTarget.difficulty}</p>
              </div>
            </div>
            <div className="cert-quiz-shell">
              <StudyQuiz
                embedded
                initialCategory={quizTarget.category}
                initialDifficulty={quizTarget.difficulty}
              />
            </div>
          </section>
        </div>
      )}

      {isDiagnosticOpen && (
        <MiniDiagnosticModal
          onClose={() => setIsDiagnosticOpen(false)}
          onChoose={handleDiagnosticChoose}
        />
      )}
    </div>
  );
};

export default CertificationStudyPaths;
