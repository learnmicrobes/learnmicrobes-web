import { FollowSeries, Finale } from './Continuity';
import Maya from "./Maya";
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faArrowLeft, faArrowRight, faCheck, faChevronLeft, faCircleCheck, faClock, faLock, faPlay, faRotateLeft, faVolumeHigh, faXmark } from '@fortawesome/free-solid-svg-icons';
import { AnyEpisode, isFree, labRuns, labSeasons, LabEpisode, posterSrc, runPath, seasonEpisodes, thumbSrc } from '../../data/labRun';
import { ExamPassState, useExamPass } from '../../hooks/useExamPass';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import NotFound from '../NotFound';
import { trackEvent } from '../../utils/analytics';
import { episodeStudy } from '../../data/episodeStudy';
import { getLearnTopicBySlug } from '../../data/learnTopics';
import './LabRun.css';


import { clock, Progress, readProgress, saveProgress } from './progress';

// Preserve the original files for older players during the rollout.
type Playback = { seconds: number; paused: boolean; muted: boolean; rate: number; captions?: TextTrackMode };
type Session = { current: Playback | null };

// One source at a time. Keep the same progress key across both cuts.
function useEpisodeMedia(e: LabEpisode) {
  const session = useRef<Playback | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const query = '(max-width: 768px) and (orientation: portrait)';
  const responsive = e.season === 1 || e.season === 2 || e.season === 3;
  const [mobile, setMobile] = useState(() => responsive && typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    if (!responsive || !window.matchMedia) return;
    const media = window.matchMedia(query);
    const change = () => {
      const video = container.current?.querySelector('video');
      if (video?.readyState && !video.ended) {
        session.current = {seconds: video.currentTime, paused: video.paused, muted: video.muted,
          rate: video.playbackRate, captions: video.textTracks[0]?.mode};
      }
      setMobile(media.matches);
    };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, [responsive]);
  const format = responsive ? (mobile ? 'mobile' : 'desktop') : 'portrait';
  // Keep the previous private objects available to players still on the older build.
  const privateFolder = e.season === 2 ? 'workshops3/' :
    e.season === 3 ? 'web3/' : (responsive ? 'web2/' : 'cc-v1/');
  const folder = isFree(e) ? '/lab-run/' : privateFolder;
  const revision = !isFree(e) ? '' :
    e.season === 2 ? '?v=workshops3' : e.season === 3 ? '?v=harbor3' : '';
  const base = folder + e.slug;
  return {session, container, format,
    // The legacy poster is vertical. Let the desktop cut display its own first frame.
    poster: format === 'desktop' ? undefined : posterSrc(e),
    video: responsive ? base + '-' + format + '.mp4' + revision : base + (isFree(e) ? '.mp4?v=cc1' : '.mp4'),
    track: base + (responsive && isFree(e) ? '-web2.vtt' + revision : '.vtt')};
}
type EpisodeMedia = ReturnType<typeof useEpisodeMedia>;

function EpisodeTitle({episode: e}: {episode: AnyEpisode}) {
  if (!e.organism) return <>{e.name}</>;
  const [first, second] = e.name.split(' and ');
  return <><i>{first}</i>{second && <> and <i>{second}</i></>}</>;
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
  const locked = !free && !passActive;
  const status = progress?.complete && !progress.seconds ? <span className="lr-status-done"><FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" /> Watched</span>
    : progress?.seconds ? 'In progress'
    : free ? 'Free' : !locked ? 'Included' : <><FontAwesomeIcon icon={faLock} aria-hidden="true" /> Exam Pass</>;
  return <li><Link to={runPath(e)} className="lr-card">
    <span className={'lr-art' + (locked ? ' lr-art--locked' : '')}>{art}
      {locked && <span className="lr-lock" title="Exam Pass"><FontAwesomeIcon icon={faLock} aria-hidden="true" /></span>}
      <span className="lr-duration">{e.duration}</span></span>
    {body(status)}
    <FontAwesomeIcon className="lr-card-icon" icon={faPlay} aria-hidden="true" />
  </Link></li>;
}

function Library() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!/^#lr-season-\d+$/.test(hash)) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({block: 'start'}));
    return () => cancelAnimationFrame(frame);
  }, [hash]);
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
    <nav className="lr-jump" aria-label="Jump to season">
      {labSeasons.map(season => <Link key={season.number} to={'/lab-run#lr-season-' + season.number}>
        <span>Season {season.number}</span> {season.title}
      </Link>)}
    </nav>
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

// The episode after this one, for the end screen. Locked when this viewer has no access.
type UpNext = {episode: LabEpisode; locked: boolean};
// done(true) also scrolls to the knowledge check.
type Done = (scroll?: boolean) => void;

function EnglishTrack({src, fail, mode}: {src: string; mode?: TextTrackMode; fail: (error: boolean) => void}) {
  const ref = useRef<HTMLTrackElement>(null);
  // Track errors do not bubble to the video element. A cached failure may precede the effect.
  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    if (mode) track.track.mode = mode;
    const unavailable = () => fail(true);
    track.addEventListener('error', unavailable);
    if (track.readyState === HTMLTrackElement.ERROR) unavailable();
    return () => track.removeEventListener('error', unavailable);
  }, [src, fail, mode]);
  return <track kind="captions" src={src} srcLang="en" label="English" default ref={ref} />;
}

// A track signed in the private bucket must never be cached by the site worker.
// Fetch it only after access is confirmed and release its URL with the player.
function PassCaptions({path, expires, fail, mode}: {path: string; mode?: TextTrackMode; expires: number; fail: (error: boolean) => void}) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = '';
    const load = async () => {
      const seconds = Math.min(600, Math.floor((expires - Date.now()) / 1000));
      if (!supabase || seconds < 1) return fail(true);
      const {data} = await supabase.storage.from('lab-run-premium').createSignedUrl(path, seconds);
      if (controller.signal.aborted) return;
      if (!data?.signedUrl) return fail(true);
      const response = await fetch(data.signedUrl, {signal: controller.signal, cache: 'no-store'});
      if (!response.ok) throw new Error("Captions unavailable");
      const text = await response.text();
      if (controller.signal.aborted) return;
      if (Date.now() >= expires || !text.startsWith('WEBVTT')) return fail(true);
      objectUrl = URL.createObjectURL(new Blob([text], {type: 'text/vtt'}));
      setSrc(objectUrl);
    };
    void load().catch(() => { if (!controller.signal.aborted) fail(true); });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, expires, fail]);
  return src ? <EnglishTrack src={src} fail={fail} mode={mode} /> : null;
}

function reportEpisode(name: string, episode: LabEpisode) {
  const code = 'S' + String(episode.season).padStart(2, '0') + 'E' + String(episode.position).padStart(2, '0');
  trackEvent(name, { episode: code });
}

function Player({session, src, poster, done, upNext, renew, captions}: {session: Session; src: string; captions: string | {path: string; expires: number}; renew?: () => void; poster?: string; done: Done; upNext?: UpNext}) {
  const [error, setError] = useState(false);
  const captionMode = useRef(session.current?.captions);
  const [captionError, setCaptionError] = useState(false);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const { user } = useAuth();
  const { slug = '' } = useParams();
  const finishAction = useRef<HTMLButtonElement>(null);
  const last = useRef(-1);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // Keep keyboard users in the player without interrupting anyone reading below.
    if (ended && document.activeElement === ref.current) {
      finishAction.current?.focus({preventScroll: true});
    }
  }, [ended]);
  // GA4 video events, each sent at most once per visit to the episode page.
  const sent = useRef(new Set<string>());
  const report = (name: string) => {
    if (sent.current.has(name)) return;
    sent.current.add(name);
    const episode = labRuns.find(e => e.slug === slug);
    if (episode) reportEpisode(name, episode);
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
  // Opening an episode starts it, like a video site. The click that opened the page usually
  // allows sound; when the browser refuses, play muted and offer sound with one tap.
  const autoplay = (v: HTMLVideoElement) => {
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      v.play().catch(() => { v.muted = false; setMuted(false); });
    });
  };
  const replay = () => {
    const v = ref.current;
    setEnded(false);
    if (v) {
      v.currentTime = 0;
      v.focus({preventScroll: true});
      void v.play().catch(() => undefined);
    }
  };
  if (error) return <p className="lr-player-note">Video unavailable. Read the takeaway below or <button type="button" className="lr-text-btn" onClick={renew ?? (() => setError(false))}>retry playback</button>.</p>;
  return <>
    <div className="lr-video">
      <video src={src} poster={poster} aria-labelledby="lr-episode-title" aria-description="Lab Run video with English captions" controls playsInline preload="metadata" ref={ref}
        onLoadedMetadata={({currentTarget:v}) => {
          const previous = session.current;
          if (previous) {
            session.current = null;
            v.currentTime = Math.min(previous.seconds, v.duration);
            v.playbackRate = previous.rate;
            v.muted = previous.muted;
            setMuted(previous.muted);
            if (previous.captions && v.textTracks[0]) v.textTracks[0].mode = previous.captions;
            if (!previous.paused) autoplay(v);
            return;
          }
          const saved = readProgress(slug, user?.id);
          if (saved?.seconds && saved.seconds < v.duration) v.currentTime = saved.seconds;
          if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) autoplay(v);
        }}
        onVolumeChange={({currentTarget:v}) => { if (!v.muted) setMuted(false); }}
        onTimeUpdate={({currentTarget:v}) => {
          const second = Math.floor(v.currentTime);
          if (v.paused || second === last.current) return;
          last.current = second;
          saveProgress(slug, user?.id, v);
          if (v.duration > 0 && v.currentTime / v.duration >= 0.5) report('lab_run_halfway');
        }}
        onPlay={() => { setEnded(false); report('lab_run_play'); }}
        onPause={({currentTarget:v}) => saveProgress(slug, user?.id, v)}
        onEnded={({currentTarget:v}) => {
          saveProgress(slug, user?.id, v);
          report('lab_run_complete');
          setEnded(true);
          done(false);
        }} onError={event => {
          if (event.target === event.currentTarget) setError(true);
        }}>
        {typeof captions === 'string'
          ? <EnglishTrack src={captions} fail={setCaptionError} />
          : <PassCaptions mode={captionMode.current} key={captions.expires} {...captions} fail={setCaptionError} />}
      </video>
      {muted && !ended && <button type="button" className="lr-unmute" onClick={() => {
        const v = ref.current;
        if (v) { v.muted = false; v.focus({preventScroll: true}); void v.play().catch(() => undefined); }
        setMuted(false);
      }}><FontAwesomeIcon icon={faVolumeHigh} aria-hidden="true" /> Tap for sound</button>}
      {ended && <div className="lr-endscreen" role="group" aria-label="Episode finished">
        <button ref={finishAction} type="button" className="lm-btn lm-btn--primary" onClick={() => done(true)}>Answer the question <FontAwesomeIcon icon={faArrowDown} aria-hidden="true" /></button>
        {upNext && <Link className="lr-endscreen-next" to={runPath(upNext.episode)}>
          <span className={'lr-art' + (upNext.locked ? ' lr-art--locked' : '')}>
            <img src={thumbSrc(upNext.episode)} alt="" width="640" height="480" />
            {upNext.locked && <span className="lr-lock" title="Exam Pass"><FontAwesomeIcon icon={faLock} aria-hidden="true" /></span>}
            <span className="lr-duration">{upNext.episode.duration}</span>
          </span>
          <span className="lr-endscreen-label">Next{upNext.locked ? ' · Exam Pass' : ''}</span>
          <strong><EpisodeTitle episode={upNext.episode} /></strong>
        </Link>}
        <button type="button" className="lr-endscreen-replay" onClick={replay}><FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" /> Replay</button>
      </div>}
    </div>
    {captionError && <p className="lr-player-note" role="status">English captions couldn’t load. Reload the page to try again.</p>}
  </>;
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
      <Link className="lm-btn lm-btn--primary" to={'/pro?episode=' + encodeURIComponent(episode.slug)}>Get Exam Pass</Link>
      {!signedIn && <p className="lr-locked-more">Already have a pass? <Link to={buildAuthRedirectPath('/login', runPath(episode))}>Sign in</Link></p>}
    </div>
  </div>;
}

function PassPlayer({media, episode, done, pass, upNext}: {media: EpisodeMedia; episode: LabEpisode; done: Done; pass: ExamPassState; upNext?: UpNext}) {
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
      supabase.storage.from('lab-run-premium').createSignedUrl(media.video, Math.max(1, Math.min(600, Math.floor((expires - Date.now()) / 1000))))
        .then(({data}) => {
          if (!current) return;
          if (data?.signedUrl) setUrl(data.signedUrl);
          else setError(true);
        }).catch(() => { if (current) setError(true); });
    }
    return () => { current = false; };
  }, [user?.id, expires, media.video, attempt]);
  if (!user) return <LockedPlayer episode={episode} signedIn={false} />;
  if (isLoading) return <p className="lr-player-note">Checking access…</p>;
  if (failed || error) return <p className="lr-player-note">Playback unavailable. <button type="button" className="lr-text-btn" onClick={() => { retry(n => n + 1); void refresh(); }}>Try again</button></p>;
  if (!activeUntil || activeUntil.getTime() <= Date.now()) return <LockedPlayer episode={episode} signedIn />;
  return url ? <Player session={media.session} key={url} src={url} captions={{path: media.track, expires}} renew={() => { setUrl(''); retry(n => n + 1); void refresh(); }} poster={media.poster} done={done} upNext={upNext} /> : <p className="lr-player-note">Loading episode…</p>;
}

const letters = ['A', 'B', 'C', 'D', 'E'];

function Watch({episode: e}: {episode: LabEpisode}) {
  const media = useEpisodeMedia(e);
  const { user } = useAuth();
  const [watched, setWatched] = useState(() => !!readProgress(e.slug, user?.id)?.complete);
  const [choice, select] = useState<number>();
  const why = useRef<HTMLDivElement>(null);
  const index = labRuns.indexOf(e);
  const prev = labRuns[index - 1];
  const next = labRuns[index + 1];
  const study = episodeStudy(e);
  const topic = study && getLearnTopicBySlug(study.topic);
  const practice = labSeasons.find(season => season.number === e.season)?.practice;
  const done = (scroll = true) => {
    setWatched(true);
    if (scroll) {
      why.current?.querySelector<HTMLButtonElement>('.lr-choice')?.focus({preventScroll: true});
      why.current?.scrollIntoView({block: 'center'});
    }
  };
  const pass = useExamPass();
  // Paid episodes show only the hook question as a preview; the explanation and knowledge check need an active pass.
  const passActive = !!pass.activeUntil && pass.activeUntil.getTime() > Date.now();
  const checkOpen = isFree(e) || passActive;
  const checkLocked = !isFree(e) && !passActive && !(user && pass.isLoading);
  // The end screen offers the next episode; it shows locked when this viewer can't play it.
  const upNext = next ? {episode: next, locked: !isFree(next) && !passActive} : undefined;
  return <main className="lr-page lr-watch">
    <section className="lr-watch-head" aria-labelledby="lr-episode-title">
      <Link to={'/lab-run#lr-season-' + e.season} className="lr-back"><FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" /> All episodes</Link>
      <span className="lm-kicker">Lab Run · Season {e.season} · Episode {e.position}</span>
      <h1 id="lr-episode-title"><EpisodeTitle episode={e} /></h1>
      {e.story && <p className="lr-story">{e.story}</p>}
    </section>
    <section className="lr-detail" data-format={media.format} aria-label="Episode">
      <div className="lr-player" ref={media.container}>
        {isFree(e) ? <Player session={media.session} src={media.video} captions={media.track} poster={media.poster} done={done} upNext={upNext} /> : <PassPlayer media={media} key={user?.id} episode={e} done={done} pass={pass} upNext={upNext} />}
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
        <div className="lr-study">
          {topic && <Link to={'/learn/' + topic.slug}>{topic.title}</Link>}
          {study && <Link to={'/guides?guide=' + study.guide}>{study.label} guide</Link>}
          {watched && <Link to={'/visuals/' + e.atlas}>Atlas: {e.atlasTitle} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>}
          {practice && <Link to={'/study-quiz?category=' + practice.category}>{practice.label} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>}
        </div>
        {watched && !next && <Finale path={runPath(e)} />}
      </div>
    </section>
    {(prev || next) && <nav className="lr-episode-nav" aria-label="Episodes">
      {prev && <Link className="lr-episode-link lr-episode-link--prev" to={runPath(prev)}>
        <span className="lr-episode-dir"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Previous</span>
        <EpisodeTitle episode={prev} />
      </Link>}
      {next && <Link className="lr-episode-link lr-episode-link--next" to={runPath(next)}>
        <span className="lr-episode-dir">Next <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></span>
        <EpisodeTitle episode={next} />
      </Link>}
    </nav>}
  </main>;
}

export default function LabRun(){
  const {user, isAuthReady} = useAuth();
  const {slug} = useParams();
  const episode = labRuns.find(e => e.slug===slug);
  const opened = useRef<LabEpisode | undefined>(undefined);
  useEffect(() => {
    if (episode && opened.current !== episode) reportEpisode('lab_run_open', episode);
    opened.current = episode;
  }, [episode]);
  if (isAuthReady === false) return <main className="lr-page"><p className="lr-player-note">Loading Lab Run…</p></main>;
  if (!slug) return <Library />;
  return episode ? <Watch key={slug + (user?.id ?? 'guest')} episode={episode}/> : <NotFound />;
}
