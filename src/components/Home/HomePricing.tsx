import React from 'react';
import { Link } from 'react-router-dom';
import { catalog, freeIds, casePassEnabled } from '../../data/caseCatalog.generated';
import { isFree, labRuns } from '../../data/labRun';
import { EXAM_PASS_ON_SALE, EXAM_PASS_PRICE, foundingPriceNote } from '../../config/examPass';
import { useAuth } from '../../context/AuthContext';
import { useExamPass } from '../../hooks/useExamPass';
import './HomePricing.css';

// One pass, three lengths. Only the 90-day pass is on sale today. The other two
// prices are placeholders for the design and must be set before this ships.
const passLengths = [
  { days: 30, price: '$5.99', fit: 'Your exam is close', placeholder: true },
  { days: 90, price: EXAM_PASS_PRICE, fit: 'A full review season', placeholder: false, badge: 'Recommended' },
  { days: 180, price: '$17.99', fit: 'Starting early or still in school', placeholder: true }
];
const freeEpisodes = labRuns.filter(isFree).length;

// Free next to the Exam Pass. Price and counts come from the same sources as /pro.
export default function HomePricing({ onCreateAccount }: { onCreateAccount: () => void }) {
  const { user } = useAuth();
  const { activeUntil, isLoading } = useExamPass();
  if (!EXAM_PASS_ON_SALE || !EXAM_PASS_PRICE || isLoading || activeUntil) return null;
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
            {passLengths.map(({ days, price, fit, placeholder, badge }) => (
              <div className={`home-pricing-length${badge ? ' is-recommended' : ''}`} key={days}>
                <h4>{days} days{badge && <> <span className="home-pricing-badge">{badge}</span></>}</h4>
                <p className="home-pricing-price"><strong>{price}</strong></p>
                <p className="home-pricing-terms">{fit}</p>
                {placeholder && <p className="home-pricing-draft">Placeholder price</p>}
                <Link className={`lm-btn ${placeholder ? 'lm-btn--secondary' : 'lm-btn--primary'}`} to="/pro">Get {days} days</Link>
              </div>
            ))}
          </div>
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
