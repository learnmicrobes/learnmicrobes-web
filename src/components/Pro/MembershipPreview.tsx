import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { catalog, freeIds } from '../../data/caseCatalog.generated';
import { useAuth } from '../../context/AuthContext';
import { useExamPass } from '../../hooks/useExamPass';
import { formatPassDate, EXAM_PASS_ON_SALE, EXAM_PASS_PRICE, buildExamPassCheckoutUrl } from '../../config/examPass';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import { trackEvent } from '../../utils/analytics';
import './MembershipPreview.css';

export { casePassEnabled } from '../../data/caseCatalog.generated';
export const freeCase = (id: string) => freeIds.includes(id);
export const freeCount = freeIds.length;

export default function MembershipPreview() {
  const [params] = useSearchParams();
  const item = catalog.find(c => c.id === params.get('case') && !freeCase(c.id));
  const { user, isAuthReady } = useAuth();
  const { activeUntil, isLoading, failed, refresh } = useExamPass();
  const active = !!activeUntil;
  const redirect = item ? '/pro?case=' + encodeURIComponent(item.id) : '/pro';
  const back = '/case-study-simulator';
  return (
    <main className="lm-membership">
      <Link to={back}>← Case library</Link>
      <section>
        <span className="lm-kicker">Learn Microbes Pro · Exam Pass</span>
        <h1>{active ? 'Your study pass' : 'Practice beyond the first five'}</h1>
        <p>{activeUntil ? 'Exam Pass active through ' + formatPassDate(activeUntil) :
          'One payment for 90 days of access. No automatic renewal.'}</p>
        <table>
          <thead><tr><th>Study tools</th><th>Free</th><th>Pro</th></tr></thead>
          <tbody>
            <tr><th>Clinical cases</th><td>{freeCount}</td><td>All {catalog.length}</td></tr>
            <tr><th>Mock exams</th><td>1*</td><td>Unlimited</td></tr>
            <tr><th>Answer review</th><td>Included</td><td>Included</td></tr>
            <tr><th>Visual Atlas</th><td>Included</td><td>Included</td></tr>
          </tbody>
        </table>
        <small>*The free mock exam requires an account.</small>
        {item && <p>Selected case · <strong>{item.title}</strong></p>}
        {!isAuthReady || isLoading ? <p>Checking your pass…</p> : active ?
          <Link className="membership-cta" to={item ? back + '?start=' + encodeURIComponent(item.id) : back}>
            {item ? 'Start selected case' : 'Explore all cases'} →
          </Link> :
          failed ? <button className="membership-cta" onClick={() => refresh()}>Unable to verify access. Retry</button> :
          !user ? <>
            <Link className="membership-cta" to={buildAuthRedirectPath('/login', redirect)}>Sign in to continue</Link>
            <Link to={buildAuthRedirectPath('/register', redirect)}>Create a free account</Link>
          </> : EXAM_PASS_ON_SALE ?
            <a className="membership-cta" href={buildExamPassCheckoutUrl(user.id, user.email)}
              onClick={() => trackEvent('exam_pass_checkout_opened', {placement:'case_library'})}>
              Get a 90-day Exam Pass {EXAM_PASS_PRICE}
            </a> : <p>Checkout is currently unavailable.</p>}
        {user && !active && !failed && <button className="membership-reset" onClick={() => refresh()}>Already paid? Check access</button>}
      </section>
    </main>
  );
}
