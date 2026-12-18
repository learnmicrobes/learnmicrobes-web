import { FollowSeries, ComingSoon, Finale } from './Continuity';
import Maya from "./Maya";
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faLock } from '@fortawesome/free-solid-svg-icons';
import { isFreeRun, labRuns, LabEpisode, runPath } from '../../data/labRun';
import { useExamPass } from '../../hooks/useExamPass';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import NotFound from '../NotFound';


import { clock, readProgress, saveProgress } from './progress';

function Library() {
  const { user } = useAuth();
  const entries = labRuns.map(episode => ({ episode, progress: readProgress(episode.slug, user?.id) }));
  const resume = entries.filter(item => item.progress?.seconds)
    .sort((a,b) => (b.progress?.updated ?? 0) - (a.progress?.updated ?? 0))[0];
  const count = entries.filter(item => item.progress?.complete).length;
  return <div className="lr">
    <header className="lr-intro">
      <div><small>Learn Microbes original series</small><h1>Lab Run</h1>
        <p>Follow Maya through the lab. Discover the why behind each test.</p></div>
      <Maya />
    </header>
    <FollowSeries path="/lab-run" />
    {(resume || count > 0) && <div className="lr-summary">
      <small>{count} of {entries.length} watched · On this device</small>
      {resume?.progress && <Link to={runPath(resume.episode)} className="lr-resume">
        <span>Continue watching<strong>{resume.episode.name}</strong></span>
        <span>{clock(resume.progress.seconds)} <FontAwesomeIcon icon={faPlay} /></span>
        <progress aria-label="Playback position" value={resume.progress.seconds} max={resume.progress.duration} />
      </Link>}
    </div>}
    {Array.from(new Set(labRuns.map(e => e.topic))).map(topic =>
      <section key={topic}>
        <small>Season 1</small><h2>{topic}</h2>

        <div className="lr-list">{entries.filter(item => item.episode.topic === topic).map(({episode:e,progress}) =>
          <Link key={e.slug} to={runPath(e)} className="lr-card">
            <div className="lr-art"><img src={'/lab-run/' + e.slug + '.webp'} alt="" />
              <span>{e.duration}</span></div>
            <div><small>EP {e.number} · {isFreeRun(e.position) ? 'Free' : 'Exam Pass'}</small>
              <h3>{e.name}</h3><p>{e.question}</p>
              {progress?.complete && <small className="lr-badge">✓ Watched</small>}
              {!!progress?.seconds && <progress aria-label={e.name + ' position'} value={progress.seconds} max={progress.duration} />}</div>
            <FontAwesomeIcon icon={isFreeRun(e.position) ? faPlay : faLock} aria-hidden="true" />
          </Link>)}</div>
      </section>)}
    <ComingSoon />
    <Link className="lr-return" to="/learn">Back to Learn</Link>
  </div>;
}

function Player({src, done}: {src: string; done: () => void}) {
  const [error, setError] = useState(false);
  const { user } = useAuth();
  const { slug = '' } = useParams();
  const last = useRef(-1);
  const ref = useRef<HTMLVideoElement>(null);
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
  return error ? <p>Video unavailable. Read the takeaway below or <button onClick={() => setError(false)}>retry playback</button>.</p> :
    <video src={src} aria-label="Lab Run episode with built-in captions" controls playsInline preload="metadata" ref={ref}
      onLoadedMetadata={({currentTarget:v}) => {
        const saved = readProgress(slug, user?.id);
        if (saved?.seconds && saved.seconds < v.duration) v.currentTime = saved.seconds;
      }}
      onTimeUpdate={({currentTarget:v}) => {
        const second = Math.floor(v.currentTime);
        if (v.paused || second === last.current) return;
        last.current = second;
        saveProgress(slug, user?.id, v);
      }}
      onPause={({currentTarget:v}) => saveProgress(slug, user?.id, v)}
      onEnded={({currentTarget:v}) => { saveProgress(slug, user?.id, v); done(); }} onError={() => setError(true)} />;
}

function PassPlayer({episode, done}: {episode: LabEpisode; done: () => void}) {
  const { user } = useAuth();
  const { activeUntil, isLoading, failed, refresh } = useExamPass();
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
  if (!user) return <p>Watch with an Exam Pass. <Link to={buildAuthRedirectPath('/login', runPath(episode))}>Sign in</Link></p>;
  if (isLoading) return <p>Checking access…</p>;
  if (failed || error) return <p>Playback unavailable. <button onClick={() => { retry(n => n + 1); void refresh(); }}>Try again</button></p>;
  if (!activeUntil || activeUntil.getTime() <= Date.now()) return <Link to="/pro">View Exam Pass</Link>;
  return url ? <Player src={url} done={done} /> : <p>Loading episode…</p>;
}

function Watch({episode: e}: {episode: LabEpisode}) {
  const { user } = useAuth();
  const [watched, setWatched] = useState(() => !!readProgress(e.slug, user?.id)?.complete);
  const [choice, select] = useState<number>();
  const why = useRef<HTMLDivElement>(null);
  const next = labRuns[labRuns.indexOf(e) + 1];
  const done = () => { setWatched(true); why.current?.scrollIntoView({block:'center'}); };
  return <div className="lr lr-watch">
    <Link to="/lab-run">‹ All Lab Run episodes</Link>
    <h1>{e.name}</h1>
    <div className="lr-detail">
      {isFreeRun(e.position) ? <Player src={'/lab-run/' + e.slug + '.mp4'} done={done} /> : <PassPlayer key={user?.id} episode={e} done={done} />}
      <div ref={why} className="lr-notes">
        {watched && <div role="status"><small className="lr-badge">✓ Episode complete</small></div>}
        <small>Episode {e.number} · The why</small><h2>{e.question}</h2><p>{e.why}</p>
        <fieldset><legend>{e.check}</legend>
          {e.options.map((opt,i) => <button key={opt} aria-pressed={choice===i} onClick={() => select(i)}>{opt}</button>)}
        </fieldset>
        <div role="status">{choice !== undefined && <p>{choice === e.answer ? 'Correct. ' + e.explanation : 'Try again. ' + e.explanation}</p>}</div>
        {next && <Link to={runPath(next)}>Next episode · {next.name}</Link>}
        {watched && <>
          {!next && <Finale path={runPath(e)} />}
          <div className="lr-study">
            <Link to={'/visuals/' + e.atlas}>Atlas · {e.atlasTitle}</Link>
            <Link to="/study-quiz?category=preanalytics">Practice specimen questions</Link>
          </div>
        </>}
      </div>
    </div>
  </div>;
}

export default function LabRun(){
  const {user, isAuthReady} = useAuth();
  const {slug} = useParams();
  if (isAuthReady === false) return <p>Loading Lab Run…</p>;
  const episode = labRuns.find(e => e.slug===slug);
  if (!slug) return <Library />;
  return episode ? <Watch key={slug + (user?.id ?? 'guest')} episode={episode}/> : <NotFound />;
}
