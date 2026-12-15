import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { caseStudies } from '../../data/caseStudies';
import { pilotCases } from '../../data/pilotCases';
import { useExamPass } from '../../hooks/useExamPass';
import { formatPassDate } from '../../config/examPass';
import './MembershipPreview.css';

// Only for local editorial testing. This is not an authorization boundary.
export const previewEnabled = process.env.REACT_APP_PRO_PREVIEW === 'true' &&
  typeof window !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

const freeIds = new Set(['sputum-rejection', 'staph-wound', 'crypto-meningitis',
  'falciparum-traveler', 'hiv-acute-window']);
export const freeCase = (id: string) => !previewEnabled || freeIds.has(id);
export const catalog = previewEnabled ? [...caseStudies, ...pilotCases] : caseStudies;
export const freeCount = previewEnabled ? freeIds.size : caseStudies.length;
const demoKey = 'lm.preview.member.v1';
const priorKey = 'lm.preview.prior.v1';

export function earlierAccess() {
  if (!previewEnabled) return new Set<string>();
  try {
    const snapshot = localStorage.getItem(priorKey);
    if (snapshot) return new Set<string>(JSON.parse(snapshot));
    const history = JSON.parse(localStorage.getItem('lm.caseLibrary.v1') || '{}');
    const prior = caseStudies.filter(item => history?.[item.id]?.choices?.length).map(item => item.id);
    localStorage.setItem(priorKey, JSON.stringify(prior));
    return new Set(prior);
  } catch { return new Set<string>(); }
}

export function useDemo() {
  const [member, setMember] = useState(() => {
    try { return previewEnabled && sessionStorage.getItem(demoKey) === 'yes'; }
    catch { return false; }
  });
  function change(value: boolean) {
    try { sessionStorage.setItem(demoKey, value ? 'yes' : 'no'); } catch { /* tab storage unavailable */ }
    setMember(value);
  }
  return {member, change};
}

export default function MembershipPreview() {
  const [params] = useSearchParams();
  const item = catalog.find(c => c.id === params.get('case') && !freeCase(c.id));
  const { activeUntil, isLoading } = useExamPass();
  const { member, change } = useDemo();
  const active = member || !!activeUntil;
  const back = '/case-study-simulator';
  return (
    <main className="lm-membership">
      <Link to={back}>← Case library</Link>
      <section>
        <span className="lm-kicker">Learn Microbes Pro · Local preview</span>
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
        {isLoading ? <p>Checking your pass…</p> : active ?
          <Link className="membership-cta" to={item ? back + '?start=' + encodeURIComponent(item.id) : back}>
            {item ? 'Start selected case' : 'Explore all cases'} →
          </Link> :
          <button className="membership-cta" onClick={() => change(true)}>Preview Pro access →</button>}
        {member && <button className="membership-reset" onClick={() => change(false)}>End simulation</button>}
        <small>Preview only. No charge or account changes. Simulated access applies to cases in this tab.</small>
      </section>
    </main>
  );
}
