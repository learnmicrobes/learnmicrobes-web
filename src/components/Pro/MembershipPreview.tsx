import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { catalog, freeIds, casePassEnabled } from '../../data/caseCatalog.generated';
import { isFree, labRuns, runPath, thumbSrc } from '../../data/labRun';
import { useAuth } from '../../context/AuthContext';
import { useExamPass } from '../../hooks/useExamPass';
import { formatPassDate, EXAM_PASS_ON_SALE, EXAM_PASS_PRICE, EXAM_PASS_DAILY_NOTE, buildExamPassCheckoutUrl } from '../../config/examPass';
import FoundingPriceNote, { CircledPrice } from './FoundingPriceNote';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import { observeOffer, trackEvent } from '../../utils/analytics';
import { tabPreferences } from '../../utils/studyStorage';
import { supabase } from '../../lib/supabaseClient';
import { SUPPORT_EMAIL } from '../../config/contact';
import './MembershipPreview.css';

export { casePassEnabled };
export const freeCase = (id: string) => freeIds.includes(id);
const lrFree = labRuns.filter(isFree).length;
export const freeCount = freeIds.length;

// Only published, paid catalog entries can become return destinations.
function destination(params: URLSearchParams) {
  const episode = labRuns.find(e => !isFree(e) && e.slug === params.get('episode'));
  const item = catalog.find(c => casePassEnabled && !freeCase(c.id) && c.id === params.get('case'));
  if (episode) return { episode, query: 'episode=' + encodeURIComponent(episode.slug), title: episode.story || episode.name, organism: episode.organism && episode.story ? episode.name : '',
    label: 'Watch now', path: runPath(episode), entry: 'lab_run' };
  if (item) return { query: 'case=' + encodeURIComponent(item.id), title: item.title,
    label: 'Start ' + item.title, path: '/case-study-simulator?start=' + encodeURIComponent(item.id), entry: 'case_preview' };
  if (params.get('from') === 'mock') return { query: 'from=mock', title: 'Adaptive mock exam',
    label: 'Return to mock exam', path: '/mock-exam', entry: 'mock_exam' };
  return { query: '', title: '', label: 'Explore Lab Run', path: '/lab-run', entry: 'comparison' };
}

const extraEpisodes = labRuns.length - lrFree;
const extraCases = catalog.length - freeCount;
const sample = labRuns.find(e => isFree(e) && e.season === 3) ?? labRuns.find(isFree);
const episodeLabel = extraEpisodes === 1 ? 'episode' : 'episodes';
const caseLabel = extraCases === 1 ? 'case' : 'cases';

function PassComparison() {
  return (
    <div className="membership-comparison">
      <table aria-label="Free and Exam Pass comparison">
        <thead><tr><th scope="col">Practice</th><th scope="col">Free</th><th scope="col">Exam Pass</th></tr></thead>
        <tbody>
          <tr><th scope="row">Mock exams</th><td>1</td><td>Unlimited</td></tr>
          <tr><th scope="row">Lab Run episodes</th><td>{lrFree}</td><td>All {labRuns.length}</td></tr>
          {casePassEnabled && <tr><th scope="row">Clinical cases</th><td>{freeCount}</td><td>All {catalog.length}</td></tr>}
        </tbody>
      </table>
      <p>Each account gets one free mock exam. If you haven’t used it, you can still take it after your pass ends.</p>
    </div>
  );
}

function FreeOptions({ fromMock }: { fromMock: boolean }) {
  return (
    <section className="membership-samples" aria-labelledby="membership-sample-title">
      <h2 id="membership-sample-title">Explore the free options</h2>
      <div className="membership-links">
        {sample && <Link to="/lab-run">
          <img src={thumbSrc(sample)} alt="" />
          <span>Browse Lab Run<small>{lrFree} free episodes</small></span>
        </Link>}
        <Link to="/case-study-simulator?tier=free">
          <img src="/review-tasks/case-studies.webp" alt="" />
          <span>Browse {freeCount} free cases<small>Get feedback at each step</small></span>
        </Link>
        {fromMock ? (
          <Link to="/study-quiz">
            <img src="/home-tasks/practice.webp" alt="" />
            <span>Practice for free<small>Choose a Study Quiz topic</small></span>
          </Link>
        ) : (
          <Link to="/mock-exam">
            <img src="/review-tasks/mock-exam.webp" alt="" />
            <span>View mock exam<small>1 free attempt per account</small></span>
          </Link>
        )}
      </div>
    </section>
  );
}

export default function MembershipPreview() {
  const [params] = useSearchParams();
  const { user, isAuthReady } = useAuth();
  const { activeUntil, isLoading, failed, refresh } = useExamPass();
  const returning = params.get('pass') === 'success';
  const contextKey = 'learnmicrobes_pass_destination_' + user?.id;
  const target = destination(returning && user ? new URLSearchParams(tabPreferences.getItem(contextKey) ?? '') : params);
  const redirect = returning ? '/pro?pass=success' : '/pro' + (target.query ? '?' + target.query : '');
  const [late, setLate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(false);
  const navigate = useNavigate();
  const canGoBack = !returning && (window.history.state?.idx ?? 0) > 0;
  const seen = useRef('');
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const reset = () => setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => { mounted.current = false; window.removeEventListener('pageshow', reset); };
  }, []);
  useEffect(() => {
    if (seen.current === redirect) return;
    seen.current = redirect;
    trackEvent('pro_page_viewed', { entry: target.entry });
  }, [target.entry, redirect]);

  useEffect(() => {
    if (!returning || !user || activeUntil || isLoading || late) return;
    let checking = false;
    const timer = window.setInterval(() => {
      if (checking) return;
      checking = true;
      void refresh().finally(() => { checking = false; });
    }, 3000);
    const stop = window.setTimeout(() => setLate(true), 30000);
    return () => { window.clearInterval(timer); window.clearTimeout(stop); };
  }, [returning, user, activeUntil, isLoading, late, refresh]);

  async function checkout() {
    if (!user || busy || failed || isLoading || activeUntil || returning || !EXAM_PASS_ON_SALE) return;
    setBusy(true);
    setProblem(false);
    try {
      if (!supabase) throw Error();
      const { data, error } = await supabase.rpc('begin_exam_checkout');
      if (!mounted.current) return;
      if (error || typeof data !== 'string') throw Error();
      if (data === 'active') {
        await refresh();
        setBusy(false);
        return;
      }
      const url = buildExamPassCheckoutUrl(data);
      tabPreferences.setItem(contextKey, target.query);
      trackEvent('exam_pass_checkout_opened', { placement: target.entry });
      window.location.assign(url);
    } catch {
      setBusy(false);
      setProblem(true);
    }
  }

  const signIn = <Link className="membership-cta" to={buildAuthRedirectPath('/login', redirect)}
    onClick={() => trackEvent('pro_signin_clicked')}>{returning || !EXAM_PASS_ON_SALE ? 'Sign in to check access' : 'Sign in to get the pass'}</Link>;
  const ready = isAuthReady && !isLoading;
  const showOffer = ready && !returning && !activeUntil && !failed;
  const summary = labRuns.length + ' Lab Run episodes, ' + (casePassEnabled ? catalog.length + ' clinical cases, ' : '') + 'and unlimited mock exams';
  return (
    <main className={showOffer ? 'lm-membership membership-offer' : 'lm-membership'}>
      {canGoBack ? <button className="membership-reset membership-back" onClick={() => navigate(-1)}>Back</button>
        : <Link to={target.title ? target.path.split('?')[0] : '/practice'}>
          {target.entry === 'case_preview' ? 'Case library' : target.entry === 'lab_run' ? 'Back to episode' : target.entry === 'mock_exam' ? 'Mock exam' : 'Review'}
        </Link>}
      <section className={showOffer ? 'membership-panel membership-grid' : 'membership-panel membership-status'}>
        {!showOffer && <span className="lm-kicker">Learn Microbes Exam Pass</span>}
        {!ready ? <p role="status">Checking your pass.</p> :
        returning && !user ? <>
          <h1>Check your Exam Pass</h1>
          <p>Sign in with the account you used at checkout. You do not need to pay again.</p>{signIn}
        </> : activeUntil ? <>
          <h1>Your Exam Pass is active</h1>
          <p>{summary}.</p>
          <p>Access ends {formatPassDate(activeUntil)}. No automatic renewal.</p>
          {target.title && <strong>{target.title}</strong>}
          <Link className="membership-cta" to={target.path}>{target.label}</Link>
          <div className="membership-free">
            {target.entry !== 'lab_run' && target.title && <Link to="/lab-run">Lab Run</Link>}
            {target.entry !== 'case_preview' && <Link to="/case-study-simulator">Case library</Link>}
            {target.entry !== 'mock_exam' && <Link to="/mock-exam">Mock exam</Link>}
            <Link to="/refund-policy">Refunds and support</Link>
          </div>
        </> : returning ? <>
          <h1>{late || failed ? 'Your pass is not confirmed yet' : 'Confirming your Exam Pass'}</h1>
          <p role="status">{late || failed ? 'Check that you are signed in to the account you used at checkout.' : 'We are checking your payment. This can take a moment.'} Please do not pay again.</p>
          <button className="membership-cta" onClick={() => { setLate(false); void refresh(); }}>Check again</button>
          <p>If you paid and still need help, email <a href={'mailto:' + SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a> with your receipt number.</p>
        </> : failed ? <><h1>We couldn't verify your access</h1>
          <p>Check your connection and try again. If you already paid, <a href={'mailto:' + SUPPORT_EMAIL}>contact support</a> for help.</p>
          <button className="membership-cta" onClick={() => refresh()}>Check again</button></> : <>
          <div className="membership-intro">
            <span className="lm-kicker">Learn Microbes Exam Pass</span>
            {target.episode ? (
              <div className="membership-selection">
                <img src={thumbSrc(target.episode)} alt="" />
                <div>
                  <h1>Watch {target.title}</h1>
                  {target.organism && <em>{target.organism}</em>}
                </div>
              </div>
            ) : <h1>{target.entry === 'case_preview' ? target.title : 'Unlimited mock exams'}</h1>}
            {target.entry === 'case_preview' && <p>Finish this case and get feedback on each decision.</p>}
            {target.entry === 'mock_exam' && <p>Review the questions you missed, then take another adaptive exam.</p>}
            <p>
              {target.episode || target.entry === 'case_preview' ? 'Get unlimited mock exams, ' : 'Get '}
              <strong>{extraEpisodes} more Lab Run {episodeLabel}</strong>
              {casePassEnabled && <> and <strong>{extraCases} more clinical {caseLabel}</strong></>}.
            </p>
          </div>
          <div className="membership-order">
            <div className="membership-terms">
              <strong>{EXAM_PASS_PRICE && EXAM_PASS_ON_SALE ? <><span className="membership-price"><CircledPrice>{EXAM_PASS_PRICE}</CircledPrice></span> for 90 days</> : '90 days of access'}</strong>
              {EXAM_PASS_DAILY_NOTE && <span className="membership-daily">{EXAM_PASS_DAILY_NOTE}</span>}
              <span>One payment. No automatic renewal.</span>
              <FoundingPriceNote />
              <Link to="/refund-policy">Full refund within 14 days</Link>
            </div>
            {!user ? (
              <>
                {signIn}
                <p>New here? <Link to={buildAuthRedirectPath('/register', redirect)}
                  onClick={() => trackEvent('signup_cta_clicked', {location: 'exam_pass'})}>Create a free account</Link></p>
              </>
            ) : EXAM_PASS_ON_SALE && (
              <>
                <button type="button" className="membership-cta" ref={observeOffer} data-offer={target.entry}
                  disabled={busy} onClick={checkout}>{busy ? 'Opening checkout…' : 'Continue to Stripe checkout'}</button>
                {problem && <p role="alert">Checkout could not open. Check your connection and try again.</p>}
              </>
            )}
            {!EXAM_PASS_ON_SALE && <p role="status">Checkout is currently unavailable.</p>}
            {user && <button className="membership-reset" disabled={busy} onClick={() => refresh()}>Already paid? Check access</button>}
            {EXAM_PASS_ON_SALE && <p className="membership-start">Your 90 days start when payment is confirmed.</p>}
          </div>
          <PassComparison />
        </>}
      </section>
      {ready && !activeUntil && !returning && <FreeOptions fromMock={target.entry === 'mock_exam' && Boolean(user)} />}
    </main>
  );
}
