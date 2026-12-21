import { useStudyStorage } from '../../hooks/useStudyStorage';
import React, { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import AppPhone from '../Shell/AppPhone';
import './AppWaitlist.css';

// Remembers for this account or guest tab that the visitor joined, so the panel can say so
// next time. The table itself cannot be read back from the site.
export const APP_WAITLIST_JOINED_KEY = 'learnmicrobes_app_waitlist_joined';

// Matches the CHECK constraint on public.app_waitlist.
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type Status = 'idle' | 'sending' | 'done' | 'error';

/** One launch notice, separate from the recurring study newsletter. */
const AppWaitlist: React.FC = () => {
  const { user } = useAuth();
  const storage = useStudyStorage();
  const fieldId = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>(() => (storage.getItem(APP_WAITLIST_JOINED_KEY) === '1' ? 'done' : 'idle'));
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
      // Existing database source for the homepage form, now below the study tools.
      source: 'home_hero',
      consent_text_version: 'app-launch-2026-12-20'
    });

    // 23505 means the address is already on the list. Both outcomes look the
    // same here, so the form cannot be used to check who signed up.
    if (error && error.code !== '23505') {
      setStatus('error');
      setMessage('That did not save. Please try again in a moment.');
      return;
    }

    storage.setItem(APP_WAITLIST_JOINED_KEY, '1');
    setStatus('done');
    setEmail('');
  };

  return (
    <div className="app-waitlist lm-panel">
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
          {accountEmail && <span>One launch email to my account address.</span>}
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
                placeholder="Email for app launch"
                autoComplete="email"
                disabled={status === 'sending'}
              />
            </>
          )}
          <button
            type="submit"
            className="app-waitlist-submit"
            disabled={status === 'sending'}
          >
            {status === 'sending' ? 'Saving...' : 'Notify me once'}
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
