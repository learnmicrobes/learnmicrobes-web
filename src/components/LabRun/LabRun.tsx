import { FollowSeries, Finale } from './Continuity';
import Maya from "./Maya";
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCheck, faChevronLeft, faCircleCheck, faClock, faLock, faPlay, faXmark } from '@fortawesome/free-solid-svg-icons';
import { AnyEpisode, isFree, labRuns, labSeasons, LabEpisode, posterSrc, runPath, seasonEpisodes, thumbSrc } from '../../data/labRun';
import { ExamPassState, useExamPass } from '../../hooks/useExamPass';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import NotFound from '../NotFound';
import { trackEvent } from '../../utils/analytics';
import './LabRun.css';


import { clock, Progress, readProgress, saveProgress } from './progress';

function EpisodeTitle({episode: e}: {episode: AnyEpisode}) {
  return <>{e.organism ? <i>{e.name}</i> : e.name}</>;
}

function EpisodeCard({episode: e, progress, passActive}: {episode: AnyEpisode; progress?: Progress; passActive?: boolean}) {
  const art = <img src={thumbSrc(e)} alt="" width="640" height="480" loading="lazy" />;
  const body = (status: ReactNode) => <span className="lr-card-body">
    <span className="lr-meta">Episode {e.position}<span aria-hidden="true"> · </span><span className="lr-status">{status}</span></span>
    <strong><EpisodeTitle episode={e} /></strong>
    {e.story && <span className="lr-story">{e.story}</span>}
    <span className="lr-question">{e.question}</span>
    {!!progress?.seconds && <progress aria-label={e.name + ' position'} value={progress.seconds} max={progress.duration} />}
  </span>;
  if (!e.released) return <li className="lr-card lr-card--soon">
    <span className="lr-art">{art}</span>
    {body(<><FontAwesomeIcon icon={faClock} aria-hidden="true" /> Coming soon</>)}
  </li>;
  const free = isFree(e);
  const status = progress?.complete && !progress.seconds ? <span className="lr-status-done"><FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" /> Watched</span>
    : progress?.seconds ? 'In progress'
    : free ? 'Free' : <><FontAwesomeIcon icon={faLock} aria-hidden="true" /> Exam Pass</>;
  return <li><Link to={runPath(e)} className="lr-card">
    <span className={'lr-art' + (free || passActive ? '' : ' lr-art--locked')}>{art}
      {!free && <span className="lr-lock" title="Exam Pass"><FontAwesomeIcon icon={faLock} aria-hidden="true" /></span>}
      <span className="lr-duration">{e.duration}</span></span>
    {body(status)}
    <FontAwesomeIcon className="lr-card-icon" icon={faPlay} aria-hidden="true" />
  </Link></li>;
}

function Library() {
  const { user } = useAuth();
  const { activeUntil } = useExamPass();
  const passActive = !!activeUntil && activeUntil.getTime() > Date.now();
  const progressOf = (slug: string) => readProgress(slug, user?.id);
  const resume = labRuns.map(episode => ({ episode, progress: progressOf(episode.slug) }))
    .filter(item => item.progress?.seconds)
    .sort((a,b) => (b.progress?.updated ?? 0) - (a.progress?.updated ?? 0))[0];
  return <main className="lr-page">
    <section className="lr-hero" aria-labelledby="lr-title">
      <div>
        <span className="lm-kicker">Animated series</span>
        <h1 id="lr-title">Lab Run</h1>
        <p>Follow Maya through the lab. Discover the why behind each test.</p>
        <FollowSeries path="/lab-run" />
      </div>
      <Maya />
    </section>
    {resume?.progress && <section aria-label="Continue watching">
      <Link to={runPath(resume.episode)} className="lr-resume lm-panel">
        <span><span className="lm-kicker">Continue watching</span><strong><EpisodeTitle episode={resume.episode} /></strong></span>
        <span className="lr-resume-time">{clock(resume.progress.seconds)} <FontAwesomeIcon icon={faPlay} aria-hidden="true" /></span>
        <progress aria-label="Playback position" value={resume.progress.seconds} max={resume.progress.duration} />
      </Link>
    </section>}
    {labSeasons.map(season => {
      const episodes = seasonEpisodes(season.number);
      if (!episodes.length) return null;
      const id = 'lr-season-' + season.number;
      return <section key={season.number} className="lr-season" aria-labelledby={id}>
        <header className="lr-season-head">
          <span className="lm-kicker">Season {String(season.number).padStart(2, '0')}</span>
          <h2 id={id}>{season.title}</h2>
          <p>{season.blurb}</p>
        </header>
        <ul className="lr-grid">{episodes.map(e =>
          <EpisodeCard key={e.slug} episode={e} progress={e.released ? progressOf(e.slug) : undefined} passActive={passActive} />)}</ul>
      </section>;
    })}
  </main>;
}

function Player({src, poster, done}: {src: string; poster?: string; done: () => void}) {
  const [error, setError] = useState(false);
  const { user } = useAuth();
  const { slug = '' } = useParams();
  const last = useRef(-1);
  const ref = useRef<HTMLVideoElement>(null);
  // GA4 video events, each sent at most once per visit to the episode page.
  const sent = useRef(new Set<string>());
  const report = (name: string) => {
    if (sent.current.has(name)) return;
    sent.current.add(name);
    trackEvent(name, { episode: slug });
  };
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const flush = () => {
      if (!video.paused) saveProgress(slug, user?.id, video);
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [user?.id, slug, error, src]);
  return error ? <p className="lr-player-note">Video unavailable. Read the takeaway below or <button type="button" className="lr-text-btn" onClick={() => setError(false)}>retry playback</button>.</p> :
    <video src={src} poster={poster} aria-label="Lab Run episode with built-in captions" controls playsInline preload="metadata" ref={ref}
      onLoadedMetadata={({currentTarget:v}) => {
        const saved = readProgress(slug, user?.id);
        if (saved?.seconds && saved.seconds < v.duration) v.currentTime = saved.seconds;
      }}
      onTimeUpdate={({currentTarget:v}) => {
        const second = Math.floor(v.currentTime);
        if (v.paused || second === last.current) return;
        last.current = second;
        saveProgress(slug, user?.id, v);
        if (v.duration > 0 && v.currentTime / v.duration >= 0.5) report('lab_run_halfway');
      }}
      onPlay={() => report('lab_run_play')}
      onPause={({currentTarget:v}) => saveProgress(slug, user?.id, v)}
      onEnded={({currentTarget:v}) => { saveProgress(slug, user?.id, v); report('lab_run_complete'); done(); }} onError={() => setError(true)} />;
}

// Paid episode without an active pass: the episode art with a lock, and one way in.
function LockedPlayer({episode, signedIn}: {episode: LabEpisode; signedIn: boolean}) {
  return <div className="lr-locked">
    <div className="lr-locked-art">
      <img src={thumbSrc(episode)} alt="" width="640" height="480" />
      <span className="lr-locked-badge"><FontAwesomeIcon icon={faLock} aria-hidden="true" /></span>
    </div>
    <div className="lr-locked-body">
      <p className="lr-locked-title">Watch with an Exam Pass</p>
      <p>Includes the full episode and its knowledge check.</p>
      {signedIn
        ? <Link className="lm-btn lm-btn--primary" to="/pro">Get Exam Pass</Link>
        : <>
          <Link className="lm-btn lm-btn--primary" to={buildAuthRedirectPath('/login', runPath(episode))}>Sign in to watch</Link>
          <Link className="lr-locked-more" to="/pro">See what Exam Pass includes</Link>
        </>}
    </div>
  </div>;
}

function PassPlayer({episode, done, pass}: {episode: LabEpisode; done: () => void; pass: ExamPassState}) {
  const { user } = useAuth();
  const { activeUntil, isLoading, failed, refresh } = pass;
  const expires = activeUntil?.getTime() ?? 0;
  const [attempt, retry] = useState(0);
  const [url, setUrl] = useState('');
  const [error, setError] = useState(false);
  useEffect(() => {
    let current = true;
    setUrl('');
    setError(false);
    if (user?.id && expires > Date.now() && supabase) {
      supabase.storage.from('lab-run-premium').createSignedUrl(episode.slug + '.mp4', 600)
        .then(({data}) => {
          if (!current) return;
          if (data?.signedUrl) setUrl(data.signedUrl);
          else setError(true);
        }).catch(() => { if (current) setError(true); });
    }
    return () => { current = false; };
  }, [user?.id, expires, episode.slug, attempt]);
  if (!user) return <LockedPlayer episode={episode} signedIn={false} />;
  if (isLoading) return <p className="lr-player-note">Checking access…</p>;
  if (failed || error) return <p className="lr-player-note">Playback unavailable. <button type="button" className="lr-text-btn" onClick={() => { retry(n => n + 1); void refresh(); }}>Try again</button></p>;
  if (!activeUntil || activeUntil.getTime() <= Date.now()) return <LockedPlayer episode={episode} signedIn />;
  return url ? <Player src={url} poster={posterSrc(episode)} done={done} /> : <p className="lr-player-note">Loading episode…</p>;
}

const letters = ['A', 'B', 'C', 'D', 'E'];

function Watch({episode: e}: {episode: LabEpisode}) {
  const { user } = useAuth();
  const [watched, setWatched] = useState(() => !!readProgress(e.slug, user?.id)?.complete);
  const [choice, select] = useState<number>();
  const why = useRef<HTMLDivElement>(null);
  const next = labRuns[labRuns.indexOf(e) + 1];
  const practice = labSeasons.find(season => season.number === e.season)?.practice;
  const done = () => { setWatched(true); why.current?.scrollIntoView({block:'center'}); };
  const pass = useExamPass();
  // Paid episodes show only the hook question as a preview; the explanation and knowledge check need an active pass.
  const passActive = !!pass.activeUntil && pass.activeUntil.getTime() > Date.now();
  const checkOpen = isFree(e) || passActive;
  const checkLocked = !isFree(e) && !passActive && !(user && pass.isLoading);
  return <main className="lr-page lr-watch">
    <section className="lr-watch-head" aria-labelledby="lr-episode-title">
      <Link to="/lab-run" className="lr-back"><FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" /> All episodes</Link>
      <span className="lm-kicker">Lab Run · Season {e.season} · Episode {e.position}</span>
      <h1 id="lr-episode-title"><EpisodeTitle episode={e} /></h1>
      {e.story && <p className="lr-story">{e.story}</p>}
    </section>
    <section className="lr-detail" aria-label="Episode">
      <div className="lr-player">
        {isFree(e) ? <Player src={'/lab-run/' + e.slug + '.mp4'} poster={posterSrc(e)} done={done} /> : <PassPlayer key={user?.id} episode={e} done={done} pass={pass} />}
      </div>
      <div ref={why} className="lr-notes lm-panel">
        {watched && <p className="lr-complete" role="status"><FontAwesomeIcon icon={faCheck} aria-hidden="true" /> Episode complete</p>}
        <span className="lm-kicker">The why</span>
        <h2>{e.question}</h2>
        {checkOpen && <p>{e.why}</p>}
        {checkLocked && <p className="lr-check-locked"><FontAwesomeIcon icon={faLock} aria-hidden="true" /> The full explanation and knowledge check are included with Exam Pass.</p>}
        {checkOpen && <fieldset className="lr-check">
          <legend>{e.check}</legend>
          {e.options.map((opt,i) => {
            const state = choice !== i ? '' : i === e.answer ? ' is-correct' : ' is-wrong';
            return <button type="button" key={opt} className={'lr-choice' + state} aria-pressed={choice===i} onClick={() => select(i)}>
              <span className="lr-letter" aria-hidden="true">{letters[i]}</span>
              <span>{opt}</span>
              {choice === i && <FontAwesomeIcon className="lr-mark" icon={i === e.answer ? faCheck : faXmark} aria-hidden="true" />}
            </button>;
          })}
        </fieldset>}
        {checkOpen && <div role="status">{choice !== undefined && <p className="lr-feedback">
          <strong className={choice === e.answer ? 'is-correct' : ''}>{choice === e.answer ? 'Correct.' : 'Try again.'}</strong> {e.explanation}</p>}</div>}
        {next && <Link className="lm-btn lm-btn--secondary lr-next" to={runPath(next)}>Next episode: <EpisodeTitle episode={next} /></Link>}
        {watched && <>
          <div className="lr-study">
            <Link to={'/visuals/' + e.atlas}>Atlas: {e.atlasTitle} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>
            {practice && <Link to={'/study-quiz?category=' + practice.category}>{practice.label} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>}
          </div>
          {!next && <Finale path={runPath(e)} />}
        </>}
      </div>
    </section>
  </main>;
}

export default function LabRun(){
  const {user, isAuthReady} = useAuth();
  const {slug} = useParams();
  if (isAuthReady === false) return <main className="lr-page"><p className="lr-player-note">Loading Lab Run…</p></main>;
  const episode = labRuns.find(e => e.slug===slug);
  if (!slug) return <Library />;
  return episode ? <Watch key={slug + (user?.id ?? 'guest')} episode={episode}/> : <NotFound />;
}
