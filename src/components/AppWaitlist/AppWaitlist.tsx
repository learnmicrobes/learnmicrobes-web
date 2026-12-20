import React, { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faCheck } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { trackEvent } from '../../utils/analytics';
import AppPhone from '../Shell/AppPhone';
import './AppWaitlist.css';

// Remembers on this device that the visitor joined, so the panel can say so
// next time. The table itself cannot be read back from the site.
export const APP_WAITLIST_JOINED_KEY = 'learnmicrobes_app_waitlist_joined';

// Matches the CHECK constraint on public.app_waitlist.
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type Status = 'idle' | 'sending' | 'done' | 'error';

function readJoined() {
  try {
    return localStorage.getItem(APP_WAITLIST_JOINED_KEY) === '1';
  } catch {
    return false;
  }
}

/** The hero's "Learn Microbes app · In development" line. Tapping it opens a
 *  small panel to get one email when the app is ready. Signed-in readers
 *  join with one tap, using their account email. */
const AppWaitlist: React.FC = () => {
  const { user } = useAuth();
  const panelId = useId();
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>(() => (readJoined() ? 'done' : 'idle'));
  const [message, setMessage] = useState('');

  const accountEmail = user?.email?.trim().toLowerCase() || '';

  const toggle = () => {
    if (!open) trackEvent('app_waitlist_opened', { signed_in: Boolean(user) });
    setOpen((value) => !value);
  };

  const join = async (event: React.FormEvent) => {
    event.preventDefault();
    const address = accountEmail || email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(address)) {
      setStatus('error');
      setMessage('That does not look like an email address. Check it and try again.');
      return;
    }
    if (!supabase) {
      setStatus('error');
      setMessage('The list is not reachable right now. Please try again later.');
      return;
    }

    setStatus('sending');
    setMessage('');

    const { error } = await supabase.from('app_waitlist').insert({
      email: address,
      user_id: accountEmail ? user?.id : null,
      source: 'home_hero'
    });

    // 23505 means the address is already on the list. Both outcomes look the
    // same here, so the form cannot be used to check who signed up.
    if (error && error.code !== '23505') {
      setStatus('error');
      setMessage('That did not save. Please try again in a moment.');
      return;
    }

    try {
      localStorage.setItem(APP_WAITLIST_JOINED_KEY, '1');
    } catch {
      // Storage is optional; the row is saved either way.
    }
    trackEvent('app_waitlist_joined', { signed_in: Boolean(accountEmail) });
    setStatus('done');
    setEmail('');
  };

  return (
    <div className="home-hero-app app-waitlist">
      <button
        type="button"
        className="app-waitlist-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <AppPhone />
        <span>Learn Microbes app</span>
        <span className="lm-footer-app-tag">In development</span>
        <FontAwesomeIcon icon={faChevronDown} className="app-waitlist-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="app-waitlist-panel" id={panelId}>
          {status === 'done' ? (
            <p className="app-waitlist-done" role="status">
              <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
              You are on the list. We will email you once when the app is ready.
            </p>
          ) : (
            <form onSubmit={join} noValidate>
              <strong className="app-waitlist-title">Get told when the app is ready</strong>
              {accountEmail ? (
                <p className="app-waitlist-note">
                  We will send one email to <span className="app-waitlist-email">{accountEmail}</span>.
                </p>
              ) : (
                <>
                  <label className="app-waitlist-label" htmlFor={fieldId}>Email address</label>
                  <input
                    id={fieldId}
                    type="email"
                    name="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={status === 'sending'}
                  />
                </>
              )}
              <button type="submit" className="app-waitlist-submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Saving...' : 'Notify me'}
              </button>
              {!accountEmail && <p className="app-waitlist-note">One email when the app is ready. Nothing else.</p>}
              {status === 'error' && message && (
                <p className="app-waitlist-error" role="alert">{message}</p>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AppWaitlist;
