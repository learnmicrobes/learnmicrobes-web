import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { analyticsChoice, chooseAnalytics, subscribePrivacy } from '../../utils/privacy';
import './PrivacyControls.css';

export default function PrivacyControls({ prompt = false }: { prompt?: boolean }) {
  const choice = useSyncExternalStore(subscribePrivacy, analyticsChoice);
  const [failed, setFailed] = useState(false);
  const decide = (value: 'allowed' | 'declined') => {
    setFailed(!chooseAnalytics(value));
  };
  if (prompt && choice !== 'unset' && !failed) return null;
  const enabled = choice === 'allowed';
  return (
    <section className={prompt ? 'lm-privacy lm-privacy-banner' : 'lm-privacy'} aria-label="Analytics preferences">
      {!prompt && <h2>Optional analytics</h2>}
      {(!prompt || failed) && <p role="status">{choice === 'browser' ? 'Your browser requests privacy. Analytics is off.' :
        failed ? 'Your choice could not be saved. Analytics is off in this tab. Clear site data to remove any earlier permission before returning.' :
        enabled ? 'Google Analytics is on for this browser.' : 'Analytics is off. All study tools still work.'}</p>}
      {prompt && failed ? (
        <div className="lm-privacy-actions">
          <button type="button" onClick={() => setFailed(false)}>Dismiss</button>
        </div>
      ) : choice !== 'browser' && <>
        {prompt ? (
          <p>May we use <Link to="/privacy">Google Analytics cookies</Link> to see which study tools people use and how often they return?</p>
        ) : (
          <p>Allow Google Analytics cookies to help us see which sections people use and how often they return.</p>
        )}
        <div className="lm-privacy-actions">
          <button type="button" aria-pressed={choice === 'declined'} onClick={() => decide('declined')}>Essential only</button>
          <button type="button" aria-pressed={enabled} onClick={() => decide('allowed')}>Allow analytics</button>
        </div>
      </>}
    </section>
  );
}
