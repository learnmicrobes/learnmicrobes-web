import React, { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faEye, faEyeSlash, faFlaskVial, faEnvelope, faTicket } from '@fortawesome/free-solid-svg-icons';
import { guestHasQuiz, requestGuestQuizTransfer } from '../../utils/studyStorage';
import { isSupabaseConfigured, sessionStore, supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { trackEvent } from '../../utils/analytics';
import { buildAuthRedirectPath, getSafeAuthRedirectPath, hasPasswordRecoveryUrl } from '../../utils/authRedirect';
import { passForAuth } from '../Pro/passSelection';
import { thumbSrc } from '../../data/labRun';
import './AuthPage.css';

type AuthMode = 'sign-in' | 'sign-up' | 'reset-password' | 'update-password' | 'email-sent';

const formCopy = {
  'sign-in': {
    title: 'Welcome back',
    body: 'Sign in to continue studying.'
  },
  'sign-up': {
    title: 'Create your account',
    body: 'Save progress, bookmarks, quiz history, and profile details as you study clinical microbiology.'
  },
  'reset-password': {
    title: 'Reset your password',
    body: 'Enter your account email to request a reset link.'
  },
  'update-password': {
    title: 'Choose a new password',
    body: 'Enter a new password to finish account recovery and return to your study account.'
  }
};

type PassOrder = NonNullable<ReturnType<typeof passForAuth>>;

function PassSummary({order, editable = false}: {order: PassOrder; editable?: boolean}) {
  const {plan, target, path} = order;
  return (
    <div className="pass-summary">
      <div className="pass-summary-top">
        <strong><FontAwesomeIcon icon={faTicket} aria-hidden="true" /> Exam Pass</strong>
        {editable && <Link to={path} replace>Change plan</Link>}
      </div>
      <div className="pass-summary-term"><span>{plan.days} days</span><strong>{plan.price}</strong></div>
      <p>One payment. No automatic renewal.</p>
      {target.title && <div className="pass-summary-target">
        {target.episode && <img src={thumbSrc(target.episode)} alt="" />}
        <strong>{target.title}</strong>
      </div>}
    </div>
  );
}

interface EmailSentPanelProps {
  order: PassOrder | null;
  email: string;
  onTryAgain: () => void;
  onGoToSignIn: () => void;
}

const EmailSentPanel: React.FC<EmailSentPanelProps> = ({ email, order, onTryAgain, onGoToSignIn }) => (
  <div className="auth-page">
    <section className="auth-card auth-card--confirmation" aria-labelledby="auth-title">
      <div className="auth-card-copy">
        <span className="auth-kicker"><img className="lm-brand-mark lm-brand-mark--light" src="/brand/notebook-header-light.webp" alt="" /><img className="lm-brand-mark lm-brand-mark--dark" src="/brand/notebook-header-dark.webp" alt="" />Learn Microbes</span>
        <h1 id="auth-title">Check your email</h1>
        <p>
          We sent a confirmation link to <strong>{email}</strong>. Open it to activate your
          account, then come back to sign in.
        </p>
      </div>
      {order && <PassSummary order={order} />}
      <div className="auth-confirmation-steps">
        <ol>
          <li>Open the email from Learn Microbes</li>
          <li>Click <strong>Confirm your email</strong></li>
          <li>Return here and sign in</li>
        </ol>
      </div>
      <p className="auth-confirmation-hint">
        Didn't get it? Check your spam folder, or{' '}
        <button type="button" className="auth-inline-action" onClick={onTryAgain}>
          try again with a different email
        </button>
        .
      </p>
      <button type="button" className="auth-submit-btn" onClick={onGoToSignIn}>
        Go to sign in
        <FontAwesomeIcon icon={faArrowRight} />
      </button>
      <div className="auth-footer-note">
        <Link to="/">Back to Learn Microbes</Link>
      </div>
    </section>
  </div>
);

const PASSWORD_REQUIREMENT_MESSAGE = 'Use at least 12 characters with uppercase, lowercase, a number, and a special character.';
const GENERIC_SIGN_IN_ERROR = 'Invalid login credentials. Check your email and password, then try again.';
const GENERIC_RESET_MESSAGE = 'If an account exists for that email, we will send a password reset link.';

// A provider hand-off that fails comes back as error params in the URL (usually the
// hash) with no session. Without reading them the page just sits there signed out.
const readAuthErrorFromUrl = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  const read = (key: string) => hash.get(key) ?? query.get(key);
  const error = read('error');
  const errorCode = read('error_code');
  const description = read('error_description');

  if (!error && !errorCode && !description) {
    return null;
  }

  if (error === 'access_denied' && !errorCode) {
    return 'Sign-in was cancelled before it finished. Try again when you are ready.';
  }

  return description
    ? `Sign-in did not finish: ${description}`
    : 'Sign-in did not finish. Please try again.';
};

const getPasswordRequirements = (value: string) => [
  { label: 'At least 12 characters', met: value.length >= 12 },
  { label: 'Uppercase letter', met: /[A-Z]/.test(value) },
  { label: 'Lowercase letter', met: /[a-z]/.test(value) },
  { label: 'Number', met: /\d/.test(value) },
  { label: 'Special character', met: /[^A-Za-z0-9]/.test(value) }
];

const isStrongPassword = (value: string) => (
  getPasswordRequirements(value).every((requirement) => requirement.met)
);

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthReady, recovering, finishRecovery } = useAuth();
  // Match the same route as the router, including pre-rendered /register/ links.
  const entryMode = useMatch('/register') ? 'sign-up' : 'sign-in';
  const [mode, setMode] = useState<AuthMode>(() => (
    hasPasswordRecoveryUrl() || recovering
      ? 'update-password'
      : entryMode
  ));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [bringQuiz, setBringQuiz] = useState(false);
  const [hasGuestQuiz] = useState(guestHasQuiz);
  const passwordRequirements = getPasswordRequirements(password);
  const isCreatingAccount = mode === 'sign-up';
  const redirectTo = getSafeAuthRedirectPath(new URLSearchParams(location.search).get('redirectTo'));
  const postAuthPath = redirectTo ?? '/account';
  const order = passForAuth(redirectTo);
  const buying = order && (mode === 'sign-up' || mode === 'sign-in');
  const [usingEmail, setUsingEmail] = useState(false);

  // Show what the provider said, then tidy the error out of the address bar.
  useEffect(() => {
    const providerError = readAuthErrorFromUrl();

    if (!providerError) {
      return;
    }

    sessionStore?.cancelPersistence();
    requestGuestQuizTransfer(false);
    setErrorMessage(providerError);
    trackEvent('auth_provider_error', { location: 'auth_page' });

    const cleanedQuery = new URLSearchParams(window.location.search);
    ['error', 'error_code', 'error_description'].forEach((key) => cleanedQuery.delete(key));
    const search = cleanedQuery.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${search ? `?${search}` : ''}`);
  }, []);

  useEffect(() => {
    if (recovering && mode !== 'update-password') {
      setMode('update-password');
      setPassword('');
      setShowPassword(false);
      return;
    }
    if (isAuthReady && user && mode !== 'update-password') {
      navigate(postAuthPath, { replace: true });
    }
  }, [isAuthReady, mode, navigate, postAuthPath, recovering, user]);

  useEffect(() => {
    if (mode !== 'sign-in' && mode !== 'sign-up') {
      return;
    }

    if (mode !== entryMode) {
      setMode(entryMode);
      setPassword('');
      setShowPassword(false);
      setErrorMessage('');
      setStatusMessage('');
    }
  }, [entryMode, mode]);

  function prepareSignIn() {
    sessionStore?.setPersistence(mode === 'sign-in' && rememberMe);
    requestGuestQuizTransfer(hasGuestQuiz && bringQuiz);
  }

  function cancelSignIn() {
    sessionStore?.cancelPersistence();
    requestGuestQuizTransfer(false);
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (!supabase) {
      setErrorMessage('Supabase is not configured yet. Add the project URL and anon key to your local environment.');
      return;
    }

    setIsSubmitting(true);

    if (mode === 'reset-password') {
      await handlePasswordReset();
      setIsSubmitting(false);
      return;
    }

    if (mode === 'update-password') {
      setIsSubmitting(true);

      if (!isStrongPassword(password)) {
        setErrorMessage(PASSWORD_REQUIREMENT_MESSAGE);
        setIsSubmitting(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });

      setIsSubmitting(false);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      finishRecovery();
      setStatusMessage('Password updated. Redirecting to your account.');
      setPassword('');
      navigate(postAuthPath, { replace: true });
      return;
    }

    const credentials = {
      email: email.trim(),
      password
    };

    if (mode === 'sign-up' && !isStrongPassword(password)) {
      setErrorMessage(PASSWORD_REQUIREMENT_MESSAGE);
      setIsSubmitting(false);
      return;
    }

    prepareSignIn();
    const { data, error } = mode === 'sign-in'
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp(redirectTo ? {
          ...credentials,
          options: { emailRedirectTo: window.location.origin + buildAuthRedirectPath('/login', redirectTo) }
        } : credentials);

    setIsSubmitting(false);

    if (error) {
      cancelSignIn();
      setErrorMessage(mode === 'sign-in' ? GENERIC_SIGN_IN_ERROR : error.message);
      return;
    }

    if (mode === 'sign-up' && !data.session) {
      trackEvent('signup_submitted', {
        method: 'email',
        confirmation_required: true
      });
      setMode('email-sent');
      setPassword('');
      return;
    }

    if (mode === 'sign-up') {
      trackEvent('signup_submitted', {
        method: 'email',
        confirmation_required: false
      });
    }

    setStatusMessage(mode === 'sign-in' ? 'Signed in successfully.' : 'Account created and signed in.');
    navigate(postAuthPath, { replace: true });
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setStatusMessage('');

    if (!supabase) {
      setErrorMessage('Supabase is not configured yet. Add the project URL and anon key to your local environment.');
      return;
    }

    setIsGoogleSubmitting(true);
    trackEvent('signup_cta_clicked', {
      location: 'auth_google_button',
      destination: 'google_oauth'
    });

    prepareSignIn();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${buildAuthRedirectPath('/login', redirectTo)}`
      }
    });

    if (error) {
      cancelSignIn();
      setIsGoogleSubmitting(false);
      setErrorMessage('Google sign-in could not be completed. Please try again.');
    }
  };

  const handlePasswordReset = async () => {
    setErrorMessage('');
    setStatusMessage('');

    if (!supabase) {
      setErrorMessage('Supabase is not configured yet. Add the project URL and anon key to your local environment.');
      return;
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setErrorMessage('Enter your email address first, then request a password reset link.');
      return;
    }

    setIsResettingPassword(true);

    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: window.location.origin + (redirectTo ? buildAuthRedirectPath('/login', redirectTo) : '/account')
    });

    setIsResettingPassword(false);

    if (error) {
      setStatusMessage(GENERIC_RESET_MESSAGE);
      setMode('sign-in');
      setPassword('');
      return;
    }

    setStatusMessage(GENERIC_RESET_MESSAGE);
    setMode('sign-in');
    setPassword('');
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (errorMessage === PASSWORD_REQUIREMENT_MESSAGE && isStrongPassword(value)) {
      setErrorMessage('');
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setStatusMessage('');
    setShowPassword(false);
    if (nextMode !== 'update-password') {
      setPassword('');
    }
  };

  if (mode === 'email-sent') {
    return (
      <EmailSentPanel
        email={email}
        order={order}
        onTryAgain={() => { setMode('sign-up'); setPassword(''); setStatusMessage(''); }}
        onGoToSignIn={() => { setMode('sign-in'); setPassword(''); navigate(buildAuthRedirectPath('/login', redirectTo), { replace: true }); }}
      />
    );
  }

  const googleButton = (
    <button
      type="button"
      className={'auth-google-btn' + (buying && !usingEmail ? ' auth-google-btn--primary' : '')}
      onClick={handleGoogleSignIn}
      disabled={isGoogleSubmitting || !isSupabaseConfigured}
    >
      <span className="auth-google-mark" aria-hidden="true">G</span>
      {isGoogleSubmitting ? 'Opening Google...' : 'Continue with Google'}
    </button>
  );
  const transfer = hasGuestQuiz && (mode === 'sign-in' || mode === 'sign-up') && (
    <label className="auth-remember-me">
      <input type="checkbox" checked={bringQuiz} onChange={event => setBringQuiz(event.target.checked)} />
      Keep my guest quiz if I have no saved answers on this device.
    </label>
  );
  const messages = <>
    {errorMessage && <p className="auth-message error" role="alert">{errorMessage}</p>}
    {statusMessage && <p className="auth-message success" role="status">{statusMessage}</p>}
  </>;

  return (
    <div className={buying ? 'auth-page auth-purchase' : 'auth-page'}>
      <section className="auth-card" aria-labelledby="auth-title">
        {buying && order ? <>
          <PassSummary order={order} editable />
          <div className="auth-card-copy">
            <h1 id="auth-title">{isCreatingAccount ? 'Create your account to continue' : 'Sign in to continue'}</h1>
            <p>{isCreatingAccount
              ? 'Your pass is saved to your account, so it works wherever you sign in. You’ll review your order before paying.'
              : 'You’ll review your order before paying. If this account already has a pass, you won’t be asked to buy another.'}</p>
          </div>
        </> : <div className="auth-card-copy">
          <span className="auth-kicker"><img className="lm-brand-mark lm-brand-mark--light" src="/brand/notebook-header-light.webp" alt="" /><img className="lm-brand-mark lm-brand-mark--dark" src="/brand/notebook-header-dark.webp" alt="" />Learn Microbes</span>
          <h1 id="auth-title">{formCopy[mode].title}</h1>
          <p>{formCopy[mode].body}</p>
        </div>}

        {!isSupabaseConfigured && (
          <div className="auth-setup-note" role="status">
            <FontAwesomeIcon icon={faFlaskVial} />
            <div>
              <strong>Supabase setup needed</strong>
              <p>Add `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY` to `.env`, then restart the dev server.</p>
            </div>
          </div>
        )}

        {buying && <>
          {transfer}
          {googleButton}
          {!usingEmail && <>
            <button type="button" className="auth-submit-btn auth-submit-btn--light" onClick={() => setUsingEmail(true)}>
              <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
              Continue with email
            </button>
            {messages}
          </>}
        </>}

        {(!buying || usingEmail) && <form className="auth-form" onSubmit={handleSubmit}>
          {mode !== 'update-password' && (
            <label>
              Email
              <input
                type="email"
                autoFocus={Boolean(buying && usingEmail)}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </label>
          )}

          {mode !== 'reset-password' && (
            <label>
              <span className="auth-label-row">
                Password
                {mode === 'sign-in' && (
                  <button
                    type="button"
                    className="auth-inline-action"
                    onClick={() => switchMode('reset-password')}
                  >
                    Forgot password?
                  </button>
                )}
              </span>
              <span className="auth-password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => handlePasswordChange(event.target.value)}
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'sign-in' ? 'Your password' : '12+ characters with symbols'}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </span>
            </label>
          )}

          {mode === 'sign-in' && (
            <label className="auth-remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              Remember me on this device
            </label>
          )}

          {!buying && transfer}

          {mode === 'update-password' && (
            <div className="auth-password-requirements" aria-live="polite">
              <span>Password must include:</span>
              <ul>
                {passwordRequirements.map((requirement) => (
                  <li className={requirement.met ? 'met' : ''} key={requirement.label}>
                    {requirement.met ? '✓' : '•'} {requirement.label}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {mode === 'sign-up' && (
            <div className="auth-password-requirements" aria-live="polite">
              <span>Password must include:</span>
              <ul>
                {passwordRequirements.map((requirement) => (
                  <li className={requirement.met ? 'met' : ''} key={requirement.label}>
                    {requirement.met ? '✓' : '•'} {requirement.label}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {messages}

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting || isResettingPassword}>
            {isSubmitting || isResettingPassword
              ? 'Working...'
              : mode === 'sign-in'
                ? 'Sign in'
                : mode === 'sign-up'
                  ? 'Create account'
                  : mode === 'reset-password'
                    ? 'Send reset link'
                    : 'Update password'}
            <FontAwesomeIcon icon={faArrowRight} />
          </button>

          {(mode === 'reset-password' || mode === 'update-password') && (
            <button
              type="button"
              className="auth-secondary-btn"
              onClick={() => {
                if (mode === 'update-password') finishRecovery();
                switchMode('sign-in');
                navigate(buildAuthRedirectPath('/login', redirectTo), { replace: true });
              }}
            >
              Back to sign in
            </button>
          )}
        </form>}

        {(mode === 'sign-in' || mode === 'sign-up') && (
          <>
            {!buying && <>
              <div className="auth-divider" role="separator">
                <span>or</span>
              </div>
              {googleButton}
            </>}

            <div className="auth-mode-footer">
              <span>{isCreatingAccount ? 'Already have an account?' : 'New to Learn Microbes?'}</span>
              <button
                type="button"
                onClick={() => {
                  const nextMode = isCreatingAccount ? 'sign-in' : 'sign-up';
                  switchMode(nextMode);
                  navigate(buildAuthRedirectPath(isCreatingAccount ? '/login' : '/register', redirectTo), { replace: true });
                }}
              >
                {isCreatingAccount ? 'Sign in' : 'Create account'}
              </button>
            </div>
          </>
        )}

        {!buying && <div className="auth-footer-note">
          <Link to="/">Back to Learn Microbes</Link>
        </div>}
      </section>
    </div>
  );
};

export default AuthPage;
