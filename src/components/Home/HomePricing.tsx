import React from 'react';
import { Link } from 'react-router-dom';
import { catalog, freeIds, casePassEnabled } from '../../data/caseCatalog.generated';
import { isFree, labRuns } from '../../data/labRun';
import { EXAM_PASS_ON_SALE, EXAM_PASSES, foundingPriceNote } from '../../config/examPass';
import { useAuth } from '../../context/AuthContext';
import { useExamPass } from '../../hooks/useExamPass';
import { useExamCheckout } from '../../hooks/useExamCheckout';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import './HomePricing.css';

const fit = { 30: 'Your exam is close', 90: 'A full review season', 180: 'Starting early or still in school' };
const freeEpisodes = labRuns.filter(isFree).length;

// Free next to the Exam Pass. Price and counts come from the same sources as /pro.
export default function HomePricing({ onCreateAccount }: { onCreateAccount: () => void }) {
  const { user, isAuthReady } = useAuth();
  const pass = useExamPass();
  const { busy, problem, checkout } = useExamCheckout(pass, 'comparison');
  if (!EXAM_PASS_ON_SALE || !isAuthReady || pass.isLoading || pass.failed || pass.activeUntil) return null;
  const founding = foundingPriceNote();
  return (
    <section className="home-pricing" aria-labelledby="home-pricing-title">
      <h2 id="home-pricing-title">What it costs</h2>
      <p>Most of Learn Microbes is free. The Exam Pass adds more practice before your exam.</p>
      <div className="home-pricing-plans">
        <div className="home-pricing-plan lm-panel">
          <h3>Free</h3>
          <p className="home-pricing-price"><strong>$0</strong></p>
          <p className="home-pricing-terms">No card needed.</p>
          <ul>
            <li>Learn, the Visual Atlas and the lab tools</li>
            <li>Study Quiz with explanations</li>
            <li>{freeEpisodes} Lab Run episodes</li>
            {casePassEnabled && <li>{freeIds.length} clinical cases</li>}
            <li>1 mock exam with a free account</li>
          </ul>
          {user
            ? <Link className="lm-btn lm-btn--secondary" to="/practice">Browse practice</Link>
            : <button type="button" className="lm-btn lm-btn--secondary" onClick={onCreateAccount}>Create a free account</button>}
        </div>
        <div className="home-pricing-plan lm-panel">
          <h3>Exam Pass</h3>
          <p className="home-pricing-terms">Pick how long you need. Every length includes the same things.</p>
          <div className="home-pricing-lengths">
            {EXAM_PASSES.map(({ days, price, link }) => {
              const buttonClass = days === 90 ? 'lm-btn lm-btn--primary' : 'lm-btn lm-btn--secondary';
              return (
                <div className={`home-pricing-length${days === 90 ? ' is-recommended' : ''}`} key={days}>
                  <h4>{days} days{days === 90 && <> <span className="home-pricing-badge">Recommended</span></>}</h4>
                  <p className="home-pricing-price"><strong>{price}</strong></p>
                  <p className="home-pricing-terms">{fit[days]}</p>
                  {user || !link ? (
                    <button type="button" disabled={busy || !link} onClick={() => checkout(days)}
                      className={buttonClass}>
                      {link ? 'Get ' + days + ' days' : 'Unavailable'}
                    </button>
                  ) : (
                    <Link className={buttonClass}
                      to={buildAuthRedirectPath('/register', '/pro?days=' + days)}>Get {days} days</Link>
                  )}
                </div>
              );
            })}
          </div>
          {problem && <p role="alert">Checkout could not open. Please try again.</p>}
          <ul>
            <li>Everything in Free</li>
            <li>Unlimited mock exams</li>
            <li>All {labRuns.length} Lab Run episodes</li>
            {casePassEnabled && <li>All {catalog.length} clinical cases</li>}
          </ul>
          <p className="home-pricing-terms">One payment. No automatic renewal.{founding && <> {founding}</>}</p>
        </div>
      </div>
      <p className="home-pricing-note">
        <Link to="/refund-policy">Full refund within 14 days</Link>. Sales tax may be added at checkout.
      </p>
    </section>
  );
}
