import { expect, test, jest, beforeEach, afterEach } from '@jest/globals';
import React from 'react';
import { act } from 'react-dom/test-utils';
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
  const trigger = container.querySelector('.app-waitlist-trigger') as HTMLButtonElement;
  act(() => trigger.click());
  return trigger;
}

async function submit() {
  const form = container.querySelector('form') as HTMLFormElement;
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

test('the panel stays closed until the line is tapped', () => {
  act(() => root.render(<AppWaitlist />));
  expect(container.textContent).toContain('In development');
  expect(container.querySelector('form')).toBeNull();
  const trigger = mount();
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  expect(container.textContent).toContain('Get told when the app is ready');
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
  expect(mockInsert).toHaveBeenCalledWith({ email: 'student@example.com', user_id: null, source: 'home_hero' });
  expect(container.textContent).toContain('You are on the list');
  expect(localStorage.getItem(APP_WAITLIST_JOINED_KEY)).toBe('1');
});

test('signed-in readers join with one tap using their account email', async () => {
  mockUser = { id: 'user-1', email: 'Tech@Lab.org' };
  mount();
  expect(container.querySelector('input')).toBeNull();
  expect(container.textContent).toContain('tech@lab.org');
  await submit();
  expect(mockInsert).toHaveBeenCalledWith({ email: 'tech@lab.org', user_id: 'user-1', source: 'home_hero' });
});

test('a bad address never reaches the database', async () => {
  mockUser = null;
  mount();
  await submit();
  expect(mockInsert).not.toHaveBeenCalled();
  expect(container.textContent).toContain('does not look like an email');
});
