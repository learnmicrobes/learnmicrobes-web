import { SUPPORT_EMAIL } from '../../config/contact';
import { useStudyStorage } from '../../hooks/useStudyStorage';
import type { StudyStorage } from '../../utils/studyStorage';
import { logStudy } from '../../utils/studyPlan';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLock,
  faArrowRight,
  faCheckCircle,
  faCircleQuestion,
  faFlaskVial,
  faRotate,
  faVial,
  faXmarkCircle
} from '@fortawesome/free-solid-svg-icons';
import {
  type CaseImage,
  type CaseDifficulty,
  type CaseStudy
} from '../../data/caseStudies';
import { casePassEnabled, freeCase, freeCount } from '../../components/Pro/MembershipPreview';
import { useExamPass } from '../../hooks/useExamPass';
import { catalog as publicCases } from '../../data/caseCatalog.generated';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { trackEvent } from '../../utils/analytics';
import { subjectStainClass } from '../../data/subjectStains';
import { benchAreaKey, benchAreaLabel, benchAreaOrder } from '../../data/benchAreas';
import './CaseStudySimulator.css';

/**
 * Where the right answer appears.
 *
 * Everyone drafts a question with the right answer first, and every case here
 * was written that way: all 15 correct answers sat at A. That was a latent tell
 * until the lettered badges went on, and then it became one a student reads off
 * in two questions. Fixing the data would only last until the next case is
 * written, so the order is decided here instead.
 *
 * It has to be stable. Reshuffling on every render would move the choices the
 * moment one is tapped, so each position comes from a hash (FNV-1a) of the case
 * and stage ids and is the same every time that stage is shown.
 *
 * A hash alone was not enough. It spread the bank well but put all three
 * answers of the schistosoma case at B - the same tell again, just inside one
 * case. So the position is planned per case: hashed, but never the same as the
 * stage before it. Across the bank that gives no back-to-back repeats at all.
 */
const stableOffset = (key: string, length: number): number => {
  let hash = 2166136261;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return length > 0 ? hash % length : 0;
};

/** Where the right answer should sit on screen, for every stage of a case. */
const planCorrectPositions = (item: CaseStudy): number[] => {
  const positions: number[] = [];

  item.stages.forEach((stage, index) => {
    const length = stage.choices.length;
    let target = stableOffset(`${item.id}:${stage.id}`, length);

    if (index > 0 && length > 1 && target === positions[index - 1]) {
      target = (target + 1) % length;
    }

    positions.push(target);
  });

  return positions;
};

/** Rotates the choices so the correct one lands on `target`, order otherwise kept. */
const orderChoices = <T extends { correct: boolean }>(choices: T[], target: number): T[] => {
  const length = choices.length;
  const correctIndex = choices.findIndex((choice) => choice.correct);

  if (length === 0 || correctIndex < 0) {
    return choices;
  }

  const offset = (((correctIndex - target) % length) + length) % length;
  return [...choices.slice(offset), ...choices.slice(0, offset)];
};

// Below this a stage photo sits beside its caption on a wide screen instead of
// above it. The DPDx malaria frames are 300px; the India ink frame is 700.
const COMPACT_IMAGE_WIDTH = 480;

function CasePhoto({ image }: { image: CaseImage }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  function resize(next: number) {
    const box = field.current;
    if (!box) return;
    const x = (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth;
    const y = (box.scrollTop + box.clientHeight / 2) / box.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() => {
      box.scrollLeft = x * box.scrollWidth - box.clientWidth / 2;
      box.scrollTop = y * box.scrollHeight - box.clientHeight / 2;
    });
  }

  return <>
    <figure
      className={`case-image${
        image.width < COMPACT_IMAGE_WIDTH ? ' case-image--compact' : ''
      }`}
    >
      <button type="button" className="case-open-photo" aria-label="Enlarge photograph" onClick={() => viewer.current?.showModal()}>
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
      />
        <span>⤢ Enlarge</span>
      </button>
      <figcaption>
        <p>{image.caption}</p>
        <span className="case-image-credit">
          {image.credit} | {image.license} |{' '}
          <a
            href={image.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Original
          </a>
        </span>
      </figcaption>
    </figure>
    <dialog ref={viewer} className="case-viewer" aria-label="Photograph viewer" onClose={() => setZoom(1)}>
      <div className="case-viewer-bar">
        <button type="button" disabled={zoom === 1} aria-label="Zoom out" onClick={() => resize(zoom - 1)}>−</button>
        <output>{zoom}×</output>
        <button type="button" disabled={zoom === 3} aria-label="Zoom in" onClick={() => resize(zoom + 1)}>+</button>
        <button type="button" onClick={() => viewer.current?.close()}>Close</button>
      </div>
      <div className="case-field" ref={field} tabIndex={0} role="region" aria-label="Scrollable photograph">
        <img src={image.src} alt={image.alt} style={{width: zoom * 100 + '%'}} />
      </div>
      <p>{image.caption}</p>
      <small>{image.credit} · {image.license}</small>
    </dialog>
  </>;
}

const difficultyOrder: CaseDifficulty[] = ['beginner', 'intermediate', 'advanced'];

const difficultyLabels: Record<CaseDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced'
};

const difficultyDescriptions: Record<CaseDifficulty, string> = {
  beginner: 'Common organisms with a clear branch at each step.',
  intermediate: 'Sterile sites and results that need confirmation.',
  advanced: 'Safety judgement, escalation, and reporting consequences.'
};

type StageAnswer = {
  choiceId: string;
  correct: boolean;
};


type Bookmark = { scores?: number[]; index: number; choices: string[]; completed: boolean };
type Library = Record<string, Bookmark>;

const storageKey = 'lm.caseLibrary.v1';

function readLibrary(storage: StudyStorage, catalog: CaseStudy[]): Library {
  const library: Library = {};
  try {
    const raw = JSON.parse(storage.getItem(storageKey) || '{}');
    for (const item of catalog) {
      const entry: Bookmark = raw?.[item.id];
      if (!entry || !Array.isArray(entry.choices) || !Number.isInteger(entry.index)
        || entry.index < 0 || entry.index > item.stages.length
        || entry.choices.length < entry.index || entry.choices.length > entry.index + 1
        || !entry.choices.every((id, i) => item.stages[i]?.choices.some(c => c.id === id))) continue;
      const scores = Array.isArray(entry.scores)
        ? entry.scores.filter(score => Number.isInteger(score) && score >= 0 && score <= item.stages.length) : [];
      if (!scores.length && entry.index === item.stages.length) {
        scores.push(entry.choices.filter((id, i) => item.stages[i].choices.some(c => c.id === id && c.correct)).length);
      }
      library[item.id] = { ...entry, scores };
    }
  } catch { /* Storage can be unavailable in private browsing. */ }
  return library;
}

type LibraryCase = CaseStudy & {reading?: [string, string]};

export default function CaseStudySimulator() {
  const { user, isAuthReady } = useAuth();
  if (!casePassEnabled || !user) return <CaseLibrary catalog={publicCases} paid={false} />;
  if (!isAuthReady) return <p>Checking your pass…</p>;
  return <PassLibrary key={user.id} />;
}

function PassLibrary() {
  const { activeUntil, isLoading, failed, refresh } = useExamPass();
  const expires = activeUntil?.getTime();
  const [attempt, retry] = useState(0);
  const [loaded, setLoaded] = useState<{expires:number; cases:LibraryCase[]; missing:Set<string>}>();
  useEffect(() => {
    if (!expires) {
      setLoaded(undefined);
      return;
    }
    let cancelled = false;
    const load = async () => {
      const rows = new Map<string, LibraryCase>();
      try {
        const result = await supabase?.from('pro_cases').select('id,content');
        if (result && !result.error) for (const row of result.data ?? []) rows.set(row.id, row.content);
      } catch { /* Free cases and retry stay available. */ }
      if (cancelled) return;
      const missing = new Set<string>();
      const cases = publicCases.map(item => {
        if (freeCase(item.id)) return item;
        const row = rows.get(item.id);
        if (row && row.id === item.id && row.area === item.area && row.title === item.title &&
            Array.isArray(row.takeaways) && Array.isArray(row.relatedLinks) &&
            Array.isArray(row.stages) && row.stages.length === item.stages.length &&
            row.stages.every(stage => stage?.id && Array.isArray(stage.findings) && Array.isArray(stage.choices) &&
              stage.choices.every(choice => choice?.id && typeof choice.correct === 'boolean') &&
              stage.choices.filter(choice => choice.correct).length === 1)) return row;
        missing.add(item.id);
        return item;
      });
      setLoaded({ expires, cases, missing });
    };
    void load();
    return () => { cancelled = true; };
  }, [expires, attempt]);
  if (isLoading || (expires && loaded?.expires !== expires)) return <p>Checking your pass.</p>;
  const ready = expires && loaded?.expires === expires ? loaded : undefined;
  return <>
    {failed && <p role="alert">Could not verify access. Free cases are available. <button onClick={() => refresh()}>Retry</button></p>}
    {!!ready?.missing.size && <p role="alert">
      {ready.missing.size === 1 ? 'One case is temporarily unavailable.' : ready.missing.size + ' cases are temporarily unavailable.'}
      {' '}Your pass is active. <button onClick={() => retry(n => n + 1)}>Retry loading cases</button>
      {' '}<a href={'mailto:' + SUPPORT_EMAIL}>Contact support</a>
    </p>}
    <CaseLibrary key={ready ? 'paid-' + ready.missing.size : 'free'} catalog={ready?.cases ?? publicCases} paid={!!ready} missing={ready?.missing} />
  </>;
}

function CaseLibrary({ paid, catalog, missing }: { paid: boolean; catalog: LibraryCase[]; missing?: Set<string> }) {
  const storage = useStudyStorage();
  const [params, setParams] = useSearchParams();
  const pro = paid;
  const canOpen = (item: CaseStudy) => (pro && !missing?.has(item.id)) || freeCase(item.id);
  const [offer, setOffer] = useState<CaseStudy | null>(null);
  const [tier, setTier] = useState(casePassEnabled && params.get('tier') === 'free' ? 'Free' : 'All');
  const [library, setLibrary] = useState(() => readLibrary(storage, catalog));
  const requested = catalog.find(item => item.id === params.get('start') && canOpen(item) && casePassEnabled);
  const bookmark = requested ? library[requested.id] : undefined;
  const resumeAt = requested && bookmark && bookmark.index < requested.stages.length ? bookmark : undefined;
  const [difficulty, setDifficulty] = useState<CaseDifficulty | 'all'>('all');
  const [activeCase, setActiveCase] = useState<CaseStudy | null>(requested ?? null);
  const [stageIndex, setStageIndex] = useState(resumeAt?.index ?? 0);
  const [answers, setAnswers] = useState<StageAnswer[]>(() => resumeAt?.choices.map((choiceId, i) => ({
    choiceId, correct: !!requested?.stages[i].choices.find(c => c.id === choiceId)?.correct
  })) ?? []);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  // Bench order, then difficulty - the same order the Practice page drills in.
  // The array is in the order cases happened to be written, which put
  // preanalytics sixth and virology after postanalytics. A student should meet
  // the cases the way a specimen meets the lab: before the bench, at it, after.
  // Case numbers come from that full order, before any filter, so "Case 7" is
  // the same case whichever difficulty is showing.
  const numberedCases = useMemo(() => (
    [...catalog]
      .sort((first, second) => (
        Number(freeCase(second.id)) - Number(freeCase(first.id)) || benchAreaOrder.indexOf(first.area) - benchAreaOrder.indexOf(second.area)
        || difficultyOrder.indexOf(first.difficulty) - difficultyOrder.indexOf(second.difficulty)
      ))
      .map((item, index) => ({ item, number: index + 1 }))
  ), [catalog]);


  const collection = catalog;
  const [subject, setSubject] = useState('all');
  const [photos, setPhotos] = useState(false);
  const [saved, setSaved] = useState(true);
  const visibleCases = numberedCases.filter(({item}) =>
    (tier === 'All' || (tier === 'Free' ? freeCase(item.id) : !freeCase(item.id))) &&
    (difficulty === 'all' || difficulty === item.difficulty)
    && (subject === 'all' || subject === item.area)
    && (!photos || item.stages.some(stage => stage.image))
  );

  function saveStep(index: number, responses: StageAnswer[]) {
    if (!activeCase) return;
    const id = activeCase.id;
    const entry = {
      index,
      choices: responses.map(answer => answer.choiceId),
      scores: [
        ...(library[id]?.scores ?? []),
        ...(index === activeCase.stages.length ? [responses.filter(answer => answer.correct).length] : [])
      ].slice(-20),
      completed: index === activeCase.stages.length || !!library[id]?.completed
    };
    const next = { ...library, ...readLibrary(storage, catalog), [id]: entry };
    setLibrary(next);
    try {
      // Keep inaccessible bookmarks so a renewal can resume previous work.
      const previous = JSON.parse(storage.getItem(storageKey) || '{}');
      setSaved(storage.setItem(storageKey, JSON.stringify({ ...previous, ...next })));
    } catch { setSaved(false); }
  }

  const completed = collection.filter(item => library[item.id]?.scores?.length);
  const latest = (item: CaseStudy) => {
    const scores = library[item.id]?.scores ?? [];
    return scores[scores.length - 1] ?? 0;
  };
  const latestTotal = completed.reduce((n, item) => n + latest(item), 0);
  const possible = completed.reduce((n, item) => n + item.stages.length, 0);

  const startCase = (caseStudy: CaseStudy, bookmark?: Bookmark) => {
    if (missing?.has(caseStudy.id)) return;
    if (!canOpen(caseStudy)) {
      trackEvent('case_preview_opened', { caseId: caseStudy.id });
      setOffer(caseStudy);
      window.scrollTo(0, 0);
      return;
    }
    if (!bookmark) trackEvent('case_study_started', { caseId: caseStudy.id, difficulty: caseStudy.difficulty });
    setActiveCase(caseStudy);
    const index = bookmark?.index ?? 0;
    setStageIndex(index);
    setAnswers(bookmark?.choices.map((choiceId, i) => ({
      choiceId, correct: !!caseStudy.stages[i].choices.find(c => c.id === choiceId)?.correct
    })) ?? []);
    setSelectedChoice(bookmark?.choices[index] ?? null);
    window.scrollTo(0, 0);
  };

  const exitCase = () => {
    window.scrollTo(0, 0);
    if (params.has('start')) setParams({}, {replace: true});
    setActiveCase(null);
    setStageIndex(0);
    setAnswers([]);
    setSelectedChoice(null);
  };

  const currentStage = activeCase?.stages[stageIndex] ?? null;
  const correctPositions = useMemo(
    () => (activeCase ? planCorrectPositions(activeCase) : []),
    [activeCase]
  );
  const currentAnswer = answers[stageIndex] ?? null;
  const isCaseComplete = Boolean(activeCase) && stageIndex >= (activeCase?.stages.length ?? 0);

  const submitChoice = (choiceId: string) => {
    if (!currentStage || currentAnswer) {
      return;
    }

    const choice = currentStage.choices.find((item) => item.id === choiceId);
    if (!choice) {
      return;
    }

    setSelectedChoice(choiceId);
    requestAnimationFrame(() => {
      const feedback = document.querySelector<HTMLElement>('.case-runner .case-feedback');
      feedback?.focus({ preventScroll: true });
      feedback?.scrollIntoView({ block: 'nearest' });
    });
    if (activeCase) logStudy(storage, activeCase.id + '/' + currentStage.id, benchAreaKey[activeCase.area], choice.correct);
    const next = [...answers, { choiceId, correct: choice.correct }];
    setAnswers(next);
    saveStep(stageIndex, next);

    trackEvent('case_study_answered', {
      caseId: activeCase?.id ?? '',
      stage: currentStage.id,
      correct: choice.correct
    });
  };

  const advance = () => {
    if (activeCase && stageIndex + 1 === activeCase.stages.length) trackEvent('case_study_completed');
    saveStep(stageIndex + 1, answers);
    setSelectedChoice(null);
    setStageIndex((current) => current + 1);
    window.scrollTo(0, 0);
  };

  const correctCount = answers.filter((item) => item?.correct).length;

  if (offer) return (
    <main className="case-page">
      <section className="case-offer">
        <button className="case-exit" onClick={() => setOffer(null)}>← Case library</button>
        <span className="case-kicker"><FontAwesomeIcon icon={faLock} /> Exam Pass · Case preview</span>
        <h1>{offer.title}</h1>
        <small>{difficultyLabels[offer.difficulty]} · {offer.stages.length} decisions</small>
        <h2>Case introduction</h2>
        <p>{offer.presentation}</p>
        <aside><strong>Continue with the Exam Pass</strong><br />Finish this case with feedback at each decision. The 90-day Exam Pass includes all {catalog.length} cases and unlimited mock exams.</aside>
        <Link className="membership-cta" onClick={() => trackEvent('case_compare_clicked')} to={'/pro?case=' + encodeURIComponent(offer.id)}>Compare the free account and Exam Pass</Link>
        <button className="membership-reset" onClick={() => {
          trackEvent('case_preview_free_clicked');
          setOffer(null); setTier('Free'); setDifficulty('all'); setSubject('all'); setPhotos(false);
        }}>Browse {freeCount} free cases</button>
      </section>
    </main>
  );

  // ---- Case picker ----
  if (!activeCase) {
    const completedCount = collection.filter(c => library[c.id]?.completed).length;
    return (

      <main className="case-page case-library">
        <section className="case-hero" aria-labelledby="case-title">
          <div>
            <Link className="case-kicker" to="/practice">← Review</Link>
            <h1 id="case-title">Clinical case studies</h1>
            <p>Follow a patient story, make decisions and see why each answer matters.</p>
          </div>
          <div className="case-meter">
            <strong>{completedCount} of {collection.length} completed</strong>
            <progress max={collection.length} value={completedCount} aria-label="Cases completed" />
            {possible > 0 && <small>Latest scores · {latestTotal}/{possible} decisions correct</small>}
            <small>{saved ? 'Progress on this browser' : 'Progress available only until reload'}</small>
          </div>
        </section>
        {casePassEnabled && <>
          <div className="case-access">
            <strong>{pro ? (missing?.size ? 'Exam Pass active' : 'Exam Pass · All cases unlocked') : freeCount + ' free · ' + (catalog.length - freeCount) + ' more with the Exam Pass'}</strong>
            <Link to="/pro">{paid ? 'My pass' : 'What the pass adds →'}</Link>
          </div>
          {!pro && <div className="case-difficulty pilot-switch" role="group" aria-label="Case access">
            {['All','Free','Pro'].map(value => (
              <button type="button" key={value} aria-pressed={tier === value}
                className={tier === value ? 'active' : ''} onClick={() => setTier(value)}>{value === 'Pro' ? 'Exam Pass' : value}</button>
            ))}
          </div>}
        </>}
        <section aria-label="Case library">
          <div className="case-picker-heading">
            <select aria-label="Subject" value={subject} onChange={e => setSubject(e.target.value)}>
              <option value="all">All subjects</option>
              {benchAreaOrder.filter(area => collection.some(c => c.area === area)).map(area =>
                <option key={area} value={area}>{casePassEnabled && area === 'postanalytic-procedures' ? 'Lab operations' : benchAreaLabel[area]}</option>)}
            </select>
            <div className="case-difficulty" role="group" aria-label="Filter cases by difficulty">
              <button
                type="button"
                className={difficulty === 'all' ? 'active' : ''}
                onClick={() => setDifficulty('all')}
                aria-pressed={difficulty === 'all'}
              >
                All
              </button>
              {difficultyOrder.map((level) => (
                <button
                  type="button"
                  key={level}
                  className={difficulty === level ? 'active' : ''}
                  onClick={() => setDifficulty(level)}
                  aria-pressed={difficulty === level}
                  title={casePassEnabled ? undefined : difficultyDescriptions[level]}
                >
                  {difficultyLabels[level]}
                </button>
              ))}
            </div>

            <label><input type="checkbox" checked={photos} onChange={e => setPhotos(e.target.checked)} /> With photos</label>
          </div>
          <div className="case-summary">
            <strong aria-live="polite">{visibleCases.length} {visibleCases.length === 1 ? 'case' : 'cases'}</strong>
            {(tier !== 'All' || photos || subject !== 'all' || difficulty !== 'all') &&
              <button onClick={() => { setPhotos(false); setSubject('all'); setDifficulty('all'); setTier('All'); }}>Clear filters</button>}
          </div>
          {!visibleCases.length && <p>No cases match this combination. Clear filters to see the full library.</p>}
          <div className="case-grid">
            {visibleCases.map(({item, number}) => {
              const photo = item.stages.find(stage => stage.image)?.image;
              const mark = library[item.id];
              const resume = mark && mark.index < item.stages.length;
              const art = item.area.replace(/^analytic-/, '').replace('-procedures', 's');
              return (
                <button type="button" className="case-card" key={item.id} disabled={missing?.has(item.id)}
                  onClick={() => startCase(item, resume ? mark : undefined)}>
                  <span className="case-card-number">Case {String(number).padStart(2, '0')} · {item.id === 'pilot-ppv' ? 'Laboratory math' : benchAreaLabel[item.area]}</span>
                  <img className={photo ? 'case-thumb photo' : 'case-thumb'} alt="" loading="lazy"
                    src={photo?.src || '/review-tasks/' + art + '.webp'} />
                  <strong>{item.title}</strong>
                  <span className="case-card-meta">{difficultyLabels[item.difficulty]} · {item.stages.length} steps · ~{Math.ceil(item.stages.length * 1.5)} min</span>
                  {!!mark?.scores?.length && <span className="case-card-meta">Latest score · {latest(item)}/{item.stages.length}</span>}
                  <span className="case-action">
                    {missing?.has(item.id) ? 'Temporarily unavailable' : !canOpen(item) ? 'Preview case' : resume ? 'Resume step ' + (mark.index + 1) : mark?.completed ? '✓ Completed · Retry' : 'Start case'} →
                    <small>{!missing?.has(item.id) && !canOpen(item) && <FontAwesomeIcon icon={faLock} />}{!freeCase(item.id) ? 'Exam Pass' : casePassEnabled ? 'Free' : photo ? 'Photo case' : ''}</small>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="case-foot">Times are estimates. <Link to="/image-credits">Photo credits</Link></p>
          {!casePassEnabled && <aside className="case-future"><span className="case-kicker">Pro · In development</span>
            <h2>More photo cases</h2>
            <p>We’re planning new challenges with multiple views of each case. All {catalog.length} cases above remain free.</p>
          </aside>}
        </section>
      </main>
    );
  }

  // ---- Case complete ----
  if (isCaseComplete) {
    const total = activeCase.stages.length;
    const scores = library[activeCase.id]?.scores ?? [];
    const previous = scores[scores.length - 2];
    const missed = answers.filter(a => !a.correct).length;
    const available = collection.filter(canOpen);
    const next = available.find(item => item.area === activeCase.area && !library[item.id]?.completed && !library[item.id]?.index && !library[item.id]?.choices.length)
      ?? available.find(item => !library[item.id]);
    const reading = (activeCase as LibraryCase).reading;

    return (
      <main className="case-page">
        <section className="case-result" aria-labelledby="case-result-title">
          <span className="case-label">Case complete</span>
          <h1 id="case-result-title">{activeCase.title}</h1>
          <div className="case-performance">
            <div className="case-ratio" style={{background: 'conic-gradient(var(--accent-fill) ' + (correctCount / total * 100) + '%, var(--rule) 0)'}}>
              <strong>{correctCount}/{total}</strong>
            </div>
            <div>
              <strong>{missed ? (missed === 1 ? 'One decision to review' : missed + ' decisions to review') : 'All decisions correct'}</strong>
              <p>{previous === undefined ? 'First recorded attempt' : 'Previous score · ' + previous + '/' + total}</p>
              <small>{completed.length} of {collection.length} cases completed</small>
            </div>
          </div>
          <div className="case-review-list">
            <h2>Review your decisions</h2>
            {activeCase.stages.map((stage, i) => {
              const answer = answers[i];
              const choice = stage.choices.find(c => c.id === answer.choiceId);
              const correct = stage.choices.find(c => c.correct);
              return (
                <details key={stage.id} open={i === answers.findIndex(a => !a.correct)}>
                  <summary>
                    {i + 1} · {stage.stageLabel}
                    <span className={answer.correct ? 'passed' : 'missed'}>{answer.correct ? 'Correct' : 'Review'}</span>
                  </summary>
                  <p><strong>{stage.question}</strong></p>
                  {stage.image && <CasePhoto image={stage.image} />}
                  {!stage.image && <ul>{stage.findings.map(note => <li key={note}>{note}</li>)}</ul>}
                  <p>Your answer · {choice?.label}</p>
                  <p>{choice?.feedback}</p>
                  {!answer.correct && <div className="case-key"><strong>Correct answer · {correct?.label}</strong><p>{correct?.feedback}</p></div>}
                </details>
              );
            })}
          </div>

          <div className="case-answer-block">
            <span className="case-label">Final answer</span>
            <strong>{activeCase.finalAnswer}</strong>
          </div>

          <div className="case-answer-block">
            <span className="case-label">Reporting</span>
            <p>{activeCase.reportingNote}</p>
          </div>

          <div className="case-takeaways">
            <span className="case-label">Takeaways</span>
            <ul>
              {activeCase.takeaways.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {!next && casePassEnabled && !pro && <Link to="/pro">More cases with the Exam Pass →</Link>}
          {next && <button className="case-next" type="button" onClick={() => startCase(next)}>
            <span className="case-label">Next case →</span>
            <strong>{next.title}</strong>
          </button>}
          <div className="case-related">
            <span className="case-label">Go deeper</span>
            <div>
              {reading && <a href={reading[1]} target="_blank" rel="noopener noreferrer">{reading[0]}</a>}
              {casePassEnabled && activeCase.stages.map(stage => stage.image && (
                <a key={stage.id} href={stage.image.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {stage.image.caption} · {stage.image.credit}
                </a>
              ))}
              {activeCase.relatedLinks.map((link) => (
                <Link key={link.path} to={link.path}>{link.label}</Link>
              ))}
            </div>
          </div>

          <div className="case-result-actions">
            <button type="button" className="primary" onClick={() => startCase(activeCase)}>
              <FontAwesomeIcon icon={faRotate} aria-hidden="true" />
              Run this case again
            </button>
            <button type="button" onClick={exitCase}>Choose another case</button>
            <Link to="/practice">Back to Practice</Link>
          </div>
        </section>
      </main>
    );
  }

  // ---- Active stage ----
  return (
    <main className="case-page">
      <section className="case-runner" aria-labelledby="case-runner-title">
        <div className="case-nav">
          <button type="button" className="case-exit" onClick={exitCase}>← Cases</button>
          <strong>Step {stageIndex + 1} of {activeCase.stages.length}</strong>
        </div>
        <div className="case-track" aria-hidden="true">
          {activeCase.stages.map((stage, index) =>
            <span key={stage.id} className={index <= stageIndex ? 'filled' : ''} />)}
        </div>

        <div className="case-runner-head">
          <span className="case-label">
            {subjectStainClass(benchAreaKey[activeCase.area]) && (
              <i
                className={`subject-stain-drop ${subjectStainClass(benchAreaKey[activeCase.area])}`}
                aria-hidden="true"
              />
            )}
            {activeCase.id === 'pilot-ppv' ? 'Laboratory math' : benchAreaLabel[activeCase.area]} / {difficultyLabels[activeCase.difficulty]}
          </span>
          {!freeCase(activeCase.id) && <span className="case-label pilot-tag">Exam Pass</span>}
          <h1 id="case-runner-title">{activeCase.title}</h1>
          <details className="case-history" key={stageIndex} open={stageIndex === 0}>
            <summary>Patient history</summary>
            <p className="case-presentation">{activeCase.presentation}</p>
          </details>
          {stageIndex > 0 && (
            <details className="case-history" key={'notes-' + stageIndex}>
              <summary>Earlier findings ({stageIndex})</summary>
              {activeCase.stages.slice(0, stageIndex).map((stage, index) => (
                <div className="case-note" key={stage.id}>
                  <strong>{index + 1} · {stage.stageLabel}</strong>
                  <ul>{stage.findings.map(text => <li key={text}>{text}</li>)}</ul>
                  {stage.image && <CasePhoto image={stage.image} />}
                  <p>Your choice · {stage.choices.find(c => c.id === answers[index]?.choiceId)?.label}</p>
                </div>
              ))}
            </details>
          )}
        </div>

        {currentStage && (
          <>
            <div className="case-findings">
              <div className="case-findings-head">
                <span className="case-label">
                  <FontAwesomeIcon icon={faFlaskVial} aria-hidden="true" />
                  {currentStage.stageLabel}
                </span>
                <span className="case-specimen-chip">
                  <FontAwesomeIcon icon={faVial} aria-hidden="true" />
                  {activeCase.specimen}
                </span>
              </div>
              <ul>
                {currentStage.findings.map((finding) => (
                  <li key={finding}>{finding}</li>
                ))}
              </ul>
            </div>

            {currentStage.image && <CasePhoto key={currentStage.id} image={currentStage.image} />}

            <div className="case-question">
              <span className="case-label">
                <FontAwesomeIcon icon={faCircleQuestion} aria-hidden="true" />
                Your call
              </span>
              <h2>{currentStage.question}</h2>
              <div className="case-choices" role="group" aria-label="Answer choices">
                {orderChoices(currentStage.choices, correctPositions[stageIndex] ?? 0).map((choice, position) => {
                  const isPicked = currentAnswer?.choiceId === choice.id || selectedChoice === choice.id;
                  const revealed = Boolean(currentAnswer);
                  const state = !revealed
                    ? ''
                    : choice.correct
                      ? 'correct'
                      : isPicked ? 'incorrect' : 'muted';

                  return (
                    <button
                      type="button"
                      key={choice.id}
                      className={`case-choice ${state}`}
                      onClick={() => submitChoice(choice.id)}
                      disabled={revealed}
                    >
                      {/* The position on screen, not the data id: once the order is
                          rotated, the id would read C, A, B down the column. */}
                      <span className="case-choice-letter" aria-hidden="true">
                        {String.fromCharCode(65 + position)}
                      </span>
                      <span className="case-choice-body">{choice.label}</span>
                      {revealed && choice.correct && (
                        <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                      )}
                      {revealed && isPicked && !choice.correct && (
                        <FontAwesomeIcon icon={faXmarkCircle} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {currentAnswer && (
              <div className={`case-feedback ${currentAnswer.correct ? 'correct' : 'incorrect'}`} role="status" tabIndex={-1}>
                <strong>{currentAnswer.correct ? 'Correct' : 'Not quite'}</strong>
                <p>
                  {currentStage.choices.find((c) => c.id === currentAnswer.choiceId)?.feedback}
                </p>
                {currentStage.teachingPoint !== currentStage.findings.join(' · ') && <p className="case-teaching">
                  <em>{currentStage.teachingPoint}</em>
                </p>}
                <button type="button" className="primary" onClick={advance}>
                  {stageIndex + 1 < activeCase.stages.length ? 'Next step' : 'See the wrap-up'}
                  <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                </button>
              </div>
            )}

          </>
        )}
      </section>
    </main>
  );
}
