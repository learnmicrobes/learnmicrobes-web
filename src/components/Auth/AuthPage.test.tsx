import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { getSafeAuthRedirectPath } from '../../utils/authRedirect';
import AuthPage from './AuthPage';

jest.mock('../../config/examPass', () => ({
  EXAM_PASSES: [
    { days: 30, price: '$5.99', link: 'short' },
    { days: 90, price: '$11.99', link: 'medium' },
    { days: 180, price: '$17.99', link: 'long' }
  ]
}));

const mockSignUp = jest.fn();
const mockGoogle = jest.fn();
const mockReset = jest.fn();

jest.mock('../../lib/supabaseClient', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
    signUp: (request: unknown) => mockSignUp(request),
    signInWithOAuth: (request: unknown) => mockGoogle(request),
    resetPasswordForEmail: (email: string, options: unknown) => mockReset(email, options)
  } }
}));
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: null, isAuthReady: true })
}));

let host: HTMLDivElement;
let root: Root;
const env = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean };
const previousAct = env.IS_REACT_ACT_ENVIRONMENT;
beforeEach(() => {
  mockSignUp.mockReturnValue(Promise.resolve({ data: { session: null }, error: null }));
  mockGoogle.mockReturnValue(Promise.resolve({ error: null }));
  mockReset.mockReturnValue(Promise.resolve({ error: null }));
  env.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  env.IS_REACT_ACT_ENVIRONMENT = previousAct;
  window.history.replaceState(null, '', '/');
  jest.clearAllMocks();
});

function openForm(path: string) {
  window.history.replaceState(null, '', path);
  act(() => root.render(
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthPage />
    </BrowserRouter>
  ));
}
const title = () => host.querySelector('h1')?.textContent;
const click = (selector: string) => act(() => host.querySelector<HTMLButtonElement>(selector)!.click());
function enter(selector: string, value: string) {
  const input = host.querySelector<HTMLInputElement>(selector)!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
async function submit() {
  await act(async () => {
    host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

test.each(['/register', '/register/', '/register/?redirectTo=%2Fpractice'])('registration stays on sign-up at %s', (path) => {
  openForm(path);
  expect(title()).toBe('Create your account');
  expect(host.querySelector('[autocomplete="new-password"]')).toBeTruthy();
});

test('switching forms keeps the selected episode and clears the password', () => {
  openForm('/register/?redirectTo=%2Flab-run%2Fsputum');
  enter('[autocomplete="new-password"]', 'ExampleInput1!');
  click('.auth-mode-footer button');
  expect(title()).toBe('Welcome back');
  expect(host.querySelector<HTMLInputElement>('[autocomplete="current-password"]')?.value).toBe('');
  expect(window.location.search).toBe('?redirectTo=%2Flab-run%2Fsputum');
  click('.auth-mode-footer button');
  expect(title()).toBe('Create your account');
  expect(window.location.search).toBe('?redirectTo=%2Flab-run%2Fsputum');
});

test('email confirmation and Google both request the intended return URL', async () => {
  openForm('/register/?redirectTo=%2Fmock-exam');
  enter('[type="email"]', 'learner@example.invalid');
  enter('[autocomplete="new-password"]', 'ExampleInput1!');
  await submit();
  const callback = window.location.origin + '/login?redirectTo=%2Fmock-exam';
  expect(mockSignUp).toHaveBeenCalledWith(expect.objectContaining({ options: { emailRedirectTo: callback } }));
  expect(title()).toBe('Check your email');
  click('.auth-submit-btn');
  await act(async () => { host.querySelector<HTMLButtonElement>('.auth-google-btn')!.click(); });
  expect(mockGoogle).toHaveBeenCalledWith({ provider: 'google', options: { redirectTo: callback } });
});

test('password reset explains its purpose and keeps the existing account callback', async () => {
  openForm('/login/');
  click('.auth-inline-action');
  expect(title()).toBe('Reset your password');
  expect(host.querySelector('[type="password"]')).toBeNull();
  enter('[type="email"]', 'learner@example.invalid');
  await submit();
  expect(mockReset).toHaveBeenCalledWith('learner@example.invalid', { redirectTo: window.location.origin + '/account' });
  expect(title()).toBe('Welcome back');
  expect(host.querySelector('[role="status"]')?.textContent).toContain('If an account exists');
});

test.each(['/login/#type=recovery', '/register/?type=recovery'])('recovery takes precedence at %s', path => {
  openForm(path);
  expect(title()).toBe('Choose a new password');
});

test('a similar parameter is not a recovery callback', () => {
  openForm('/register/?subtype=recovery');
  expect(title()).toBe('Create your account');
});

test('only internal, non-auth destinations are accepted', () => {
  for (const path of ['https://example.invalid', '//example.invalid', '/\\example.invalid', '/learn/../login', '/register/']) {
    expect(getSafeAuthRedirectPath(path)).toBeNull();
  }
  expect(getSafeAuthRedirectPath('/learn?subject=1#notes')).toBe('/learn?subject=1#notes');
});

test('a pass buyer can change methods without losing the episode or price', async () => {
  const query = '?redirectTo=' + encodeURIComponent('/pro?episode=streptococcus-pyogenes&days=180');
  openForm('/register' + query);
  expect(title()).toBe('Create your account to continue');
  expect(host.querySelector('.pass-summary')?.textContent).toContain('The Crimson Chain');
  expect(host.querySelector('.pass-summary')?.textContent).toContain('$17.99');
  expect(host.querySelector('.pass-summary a')?.getAttribute('href')).toBe('/pro?episode=streptococcus-pyogenes&days=180');
  expect(host.querySelector('form')).toBeNull();
  click('.auth-mode-footer button');
  expect(title()).toBe('Sign in to continue');
  expect(window.location.search).toBe(query);
  click('.auth-mode-footer button');
  click('.auth-submit-btn');
  enter('[type="email"]', 'learner@example.invalid');
  enter('[autocomplete="new-password"]', 'ExampleInput1!');
  await submit();
  expect(mockSignUp).toHaveBeenCalledWith(expect.objectContaining({
    options: { emailRedirectTo: window.location.origin + '/login' + query }
  }));
  expect(title()).toBe('Check your email');
  expect(host.querySelector('.pass-summary')?.textContent).toContain('180 days');
});

test('a buyer who forgot the password keeps the selected pass', async () => {
  const query = '?redirectTo=' + encodeURIComponent('/pro?episode=streptococcus-pyogenes&days=30');
  openForm('/login' + query);
  click('.auth-submit-btn');
  click('.auth-inline-action');
  enter('[type="email"]', 'learner@example.invalid');
  await submit();
  expect(mockReset).toHaveBeenCalledWith('learner@example.invalid', { redirectTo: window.location.origin + '/login' + query });
  expect(host.querySelector('.pass-summary')?.textContent).toContain('$5.99');
  expect(host.querySelector('[role="status"]')?.textContent).toContain('If an account exists');
});

test.each(['/pro?pass=success', '/pro?pass=success&days=90', '/pro', '/lab-run/sputum'])('signing in for %s shows no order', path => {
  openForm('/login?redirectTo=' + encodeURIComponent(path));
  expect(host.querySelector('.pass-summary')).toBeNull();
  expect(host.querySelector('[autocomplete="current-password"]')).toBeTruthy();
});
