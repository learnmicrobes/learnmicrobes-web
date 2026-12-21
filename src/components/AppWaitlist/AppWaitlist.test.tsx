import { expect, test, jest, beforeEach, afterEach } from '@jest/globals';
import React, { act } from 'react';
import { guestStudy, studyStorage } from '../../utils/studyStorage';
import { createRoot, Root } from 'react-dom/client';
import AppWaitlist, { APP_WAITLIST_JOINED_KEY } from './AppWaitlist';

let mockUser: { id: string; email: string } | null = null;
// Typed by its implementation, not a generic: CI and local jest typings
// disagree on jest.fn's type parameters.
const mockInsert = jest.fn((_row: unknown) => Promise.resolve({ error: null }));
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, isAuthReady: true })
}));
jest.mock('../../lib/supabaseClient', () => ({
  supabase: { from: () => ({ insert: (row: unknown) => mockInsert(row) }) }
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  sessionStorage.clear();
  // CRA resets mocks between tests, so the reply is set here.
  mockInsert.mockReset();
  mockInsert.mockResolvedValue({ error: null });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function mount() {
  act(() => root.render(<AppWaitlist />));
}

async function submit() {
  const form = container.querySelector('form') as HTMLFormElement;
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

test('the email field shows right away, with no tap to open', () => {
  mockUser = null;
  mount();
  expect(container.textContent).toContain('In development');
  expect(container.querySelector('form input[type="email"]')).not.toBeNull();
  expect(container.textContent).toContain('Notify me once');
});

test('guests type an email, saved lowercase with no account id', async () => {
  mockUser = null;
  mount();
  const input = container.querySelector('input') as HTMLInputElement;
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setValue.call(input, '  Student@Example.com ');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await submit();
  expect(mockInsert).toHaveBeenCalledWith({ email: 'student@example.com', user_id: null, source: 'home_hero', consent_text_version: 'app-launch-2026-12-20' });
  expect(container.textContent).toContain('You are on the list');
  expect(guestStudy.getItem(APP_WAITLIST_JOINED_KEY)).toBe('1');
});

test('signed-in readers join with one tap using their account email', async () => {
  mockUser = { id: 'user-1', email: 'Tech@Lab.org' };
  mount();
  expect(container.querySelector('input')).toBeNull();
  expect(container.textContent).toContain('One launch email to my account address');
  expect(container.innerHTML.toLowerCase()).not.toContain('tech@lab.org');
  await submit();
  expect(studyStorage('user-1').getItem(APP_WAITLIST_JOINED_KEY)).toBe('1');
  expect(studyStorage('user-2').getItem(APP_WAITLIST_JOINED_KEY)).toBeNull();
  expect(guestStudy.getItem(APP_WAITLIST_JOINED_KEY)).toBeNull();
  expect(mockInsert).toHaveBeenCalledWith({ email: 'tech@lab.org', user_id: 'user-1', source: 'home_hero', consent_text_version: 'app-launch-2026-12-20' });
});

test('a bad address never reaches the database', async () => {
  mockUser = null;
  mount();
  await submit();
  expect(mockInsert).not.toHaveBeenCalled();
  expect(container.textContent).toContain('does not look like an email');
});
