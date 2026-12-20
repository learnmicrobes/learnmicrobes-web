import React, { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { catalog, freeIds } from '../../data/caseCatalog.generated';
import { isFree, labRuns } from '../../data/labRun';
import { useAuth } from '../../context/AuthContext';
import { useExamPass } from '../../hooks/useExamPass';
import { formatPassDate, EXAM_PASS_ON_SALE, EXAM_PASS_PRICE, buildExamPassCheckoutUrl } from '../../config/examPass';
import FoundingPriceNote, { CircledPrice } from './FoundingPriceNote';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import { observeOffer, trackEvent } from '../../utils/analytics';
import './MembershipPreview.css';

export { casePassEnabled } from '../../data/caseCatalog.generated';
export const freeCase = (id: string) => freeIds.includes(id);
const lrFree = labRuns.filter(isFree).length;
export const freeCount = freeIds.length;

export default function MembershipPreview() {
  const [params] = useSearchParams();
  const item = catalog.find(c => c.id === params.get('case') && !freeCase(c.id));
  const { user, isAuthReady } = useAuth();
  const { activeUntil, isLoading, failed, refresh } = useExamPass();
  const redirect = item ? '/pro?case=' + encodeURIComponent(item.id) : '/pro';
  const back = '/case-study-simulator';
  const navigate = useNavigate();
  // Visitors arrive here from Lab Run, the mock exam, the account page and the
  // cases. Send Back to wherever they came from, the same way the mobile Back
  // button does, and fall back to the case library on a direct visit.
  const cameFromSite = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;
  const seen = useRef('');
  useEffect(() => {
    if (seen.current === redirect) return;
    seen.current = redirect;
    trackEvent('pro_page_viewed', { entry: item ? 'case_preview' : 'comparison' });
  }, [item, redirect]);

  return (
    <main className="lm-membership">
      {cameFromSite
        ? <a href={back} onClick={(event) => { event.preventDefault(); navigate(-1); }}>← Back</a>
        : <Link to={back}>← Case library</Link>}
      <section>
        <span className="lm-kicker">Learn Microbes Exam Pass</span>
        {!isAuthReady || isLoading ? <p role="status">Checking your pass…</p> :
        failed ? <><h1>We couldn’t verify your access</h1>
          <button className="membership-cta" onClick={() => refresh()}>Check again</button></> :
        activeUntil ? <>
          <h1>Your Exam Pass is active</h1>
          <p>All {catalog.length} cases and unlimited mock exams are available through {formatPassDate(activeUntil)}.</p>
          <Link className="membership-cta" to={item ? back + '?start=' + encodeURIComponent(item.id) : back}>
            {item ? 'Start ' + item.title : 'Explore all cases'}
          </Link>
          <Link to="/mock-exam">Take a mock exam</Link>
        </> : <>
          <h1>More cases and unlimited mock exams</h1>
          {item && <div className="membership-selection">
            <span className="lm-kicker">Your selected case</span>
            <strong>{item.title}</strong>
            <span>{item.stages.length} decisions with feedback at each step</span>
          </div>}
          <p>Work through {catalog.length - freeCount} additional clinical cases and retake the timed exam as often as you like for 90 days.</p>
          <table aria-label="Free and Exam Pass comparison">
            <thead><tr><th scope="col">Study tools</th><th scope="col">Free</th><th scope="col">Exam Pass</th></tr></thead>
            <tbody>
              <tr><th scope="row">Clinical cases</th><td>{freeCount}</td><td>All {catalog.length}</td></tr>
              <tr><th scope="row">Mock exams</th><td>1 with a free account</td><td>Unlimited</td></tr>
              {lrFree < labRuns.length && <tr><th scope="row">Lab Run episodes</th><td>{lrFree}</td><td>All {labRuns.length}</td></tr>}
            </tbody>
          </table>
          <p>Learn, the Visual Atlas and the Study Quiz stay free for everyone.</p>
          <div className="membership-terms">
            <strong>{EXAM_PASS_PRICE ? <><CircledPrice>{EXAM_PASS_PRICE}</CircledPrice> for 90 days</> : '90 days of access'}</strong>
            <FoundingPriceNote />
            <span>One payment · No automatic renewal</span>
          </div>
          {!user ? <>
            <Link className="membership-cta" to={buildAuthRedirectPath('/login', redirect)}
              onClick={() => trackEvent('pro_signin_clicked')}>{EXAM_PASS_ON_SALE ? 'Sign in to get the pass' : 'Sign in to check access'}</Link>
            <p>New here? <Link to={buildAuthRedirectPath('/register', redirect)}
              onClick={() => trackEvent('signup_cta_clicked', {location: 'exam_pass'})}>Create a free account</Link></p>
          </> : EXAM_PASS_ON_SALE ? <a className="membership-cta" ref={observeOffer} data-offer="case_library"
            href={buildExamPassCheckoutUrl(user.id, user.email)}
            onClick={() => trackEvent('exam_pass_checkout_opened', { placement: 'case_library' })}>
            Continue to Stripe checkout
          </a> : null}
          {EXAM_PASS_ON_SALE ? <small>Stripe shows the total before you pay. <Link to="/refund-policy">Refund policy</Link></small>
            : <small>Checkout is currently unavailable.</small>}
          {user && <button className="membership-reset" onClick={() => refresh()}>Already paid? Check access</button>}
        </>}
        {!activeUntil && <div className="membership-free">
          <Link to={back + '?tier=free'} onClick={() => trackEvent('pro_free_cases_clicked')}>Browse {freeCount} free cases</Link>
          <Link to="/mock-exam">View mock exam</Link>
        </div>}
      </section>
    </main>
  );
}
