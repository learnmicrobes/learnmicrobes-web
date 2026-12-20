import React, { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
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

/** The hero's "Learn Microbes app · In development" line, with the email
 *  field shown right away so the hero does not grow when someone joins.
 *  Signed-in readers join with one tap, using their account email. */
const AppWaitlist: React.FC = () => {
  const { user } = useAuth();
  const fieldId = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>(() => (readJoined() ? 'done' : 'idle'));
  const [message, setMessage] = useState('');

  const accountEmail = user?.email?.trim().toLowerCase() || '';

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
      <div className="app-waitlist-line">
        <AppPhone />
        <span>Learn Microbes app</span>
        <span className="lm-footer-app-tag">In development</span>
      </div>

      {status === 'done' ? (
        <p className="app-waitlist-done" role="status">
          <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
          You are on the list. One email when the app is ready.
        </p>
      ) : (
        <form className="app-waitlist-form" onSubmit={join} noValidate>
          {!accountEmail && (
            <>
              <label className="app-waitlist-sr-only" htmlFor={fieldId}>
                Email address for one note when the app is ready
              </label>
              <input
                id={fieldId}
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email for one note at launch"
                autoComplete="email"
                disabled={status === 'sending'}
              />
            </>
          )}
          <button
            type="submit"
            className="app-waitlist-submit"
            disabled={status === 'sending'}
            title={accountEmail ? `One email to ${accountEmail} when the app is ready` : undefined}
          >
            {status === 'sending' ? 'Saving...' : 'Notify me'}
          </button>
          {status === 'error' && message && (
            <p className="app-waitlist-error" role="alert">{message}</p>
          )}
        </form>
      )}
    </div>
  );
};

export default AppWaitlist;
