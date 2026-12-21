import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { AuthProvider, useAuth } from './AuthContext';
import { useStudyStorage } from '../hooks/useStudyStorage';
import { studyStorage } from '../utils/studyStorage';

type Listener = (event: AuthChangeEvent, session: Session | null) => void;
let mockListener: Listener;
const mockLogout = jest.fn();
jest.mock('../lib/supabaseClient', () => ({
  supabase: {auth: {
    onAuthStateChange: (handler: Listener) => {
      mockListener = handler;
      return { data: { subscription: { unsubscribe: () => undefined } } };
    },
    signOut: (options: unknown) => mockLogout(options)
  }}
}));

const env = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean };
const previousAct = env.IS_REACT_ACT_ENVIRONMENT;
let host: HTMLDivElement;
let root: Root;
let auth: ReturnType<typeof useAuth>;

function Consumer() {
  auth = useAuth();
  const store = useStudyStorage();
  const [draft, setDraft] = useState(() => store.getItem('quiz') ?? 'new');
  return <button onClick={() => setDraft('in progress')}>{auth.user?.id ?? 'guest'} / {draft}</button>;
}

function notify(event: AuthChangeEvent, id?: string) {
  act(() => mockListener(event, id ? {user:{id}} as Session : null));
}

beforeEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  localStorage.clear();
  sessionStorage.clear();
  root = createRoot(host);
  act(() => root.render(<AuthProvider><Consumer /></AuthProvider>));
});

afterEach(() => {
  act(() => root.unmount());
  env.IS_REACT_ACT_ENVIRONMENT = previousAct;
  jest.clearAllMocks();
});

test('wait for identity, retain current work on refresh, remount on account changes', () => {
  expect(host.querySelector('button')).toBeNull();
  studyStorage('a').setItem('quiz', 'saved');
  notify('INITIAL_SESSION', 'a');
  expect(host.textContent).toBe('a / saved');
  act(() => host.querySelector('button')!.click());
  notify('TOKEN_REFRESHED', 'a');
  expect(host.textContent).toBe('a / in progress');
  notify('SIGNED_OUT');
  expect(host.textContent).toBe('guest / new');
  notify('SIGNED_IN', 'b');
  expect(host.textContent).toBe('b / new');
  notify('SIGNED_IN', 'a');
  expect(host.textContent).toBe('a / saved');
  expect(mockLogout).not.toHaveBeenCalled();
});

test('recovery remains bound to its owner across account switches', () => {
  sessionStorage.setItem('learnmicrobes_password_recovery', 'a');
  notify('INITIAL_SESSION', 'a');
  expect(auth.recovering).toBe(true);
  notify('SIGNED_IN', 'b');
  expect(auth.recovering).toBe(false);
  expect(sessionStorage.getItem('learnmicrobes_password_recovery')).toBeNull();
});

test('explicit sign-out is local and failures remain visible', async () => {
  notify('INITIAL_SESSION', 'a');
  mockLogout.mockReturnValueOnce(Promise.resolve({ error: new Error('offline') }));
  expect((await auth.signOut()).error?.message).toContain('Sign-out failed');
  expect(mockLogout).toHaveBeenCalledWith({scope:'local'});
  expect(host.textContent).toBe('a / new');
  mockLogout.mockReturnValueOnce(Promise.resolve({ error: null }));
  expect((await auth.signOut()).error).toBeNull();
  notify('SIGNED_OUT');
  expect(host.textContent).toBe('guest / new');
});
