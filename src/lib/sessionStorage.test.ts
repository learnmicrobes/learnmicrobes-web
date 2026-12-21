import { beforeEach, expect, test } from '@jest/globals';
import type { Session } from '@supabase/supabase-js';
import { createSessionStorage, logoutSignal } from './sessionStorage';

const key = 'sb-fixture-auth-token';
const a = JSON.stringify({ access_token: 'a-fixture' });
const b = JSON.stringify({ access_token: 'b-fixture' });

function independentTab() {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    key: (index: number) => Array.from(values.keys())[index] ?? null,
    getItem: (name: string) => values.get(name) ?? null,
    setItem: (name: string, value: string) => { values.set(name, value); },
    removeItem: (name: string) => { values.delete(name); }
  } satisfies Storage;
}

const open = (tab: Storage = independentTab()) => createSessionStorage(key, localStorage, tab);
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  let next = 0;
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: { randomUUID: () => 'tab-' + ++next } });
});

test('unchecked login survives reload and remains independent from another tab', () => {
  const first = open(sessionStorage);
  first.setPersistence(false);
  first.storage.setItem(key, a);
  expect(localStorage.getItem(key)).toBeNull();
  expect(open().storage.getItem(key)).toBeNull();
  expect(open(sessionStorage).storage.getItem(key)).toBe(a);
  const second = open();
  second.storage.setItem(key, b);
  expect(first.accepts(JSON.parse(b) as Session)).toBe(false);
  expect(second.accepts(JSON.parse(a) as Session)).toBe(false);
  expect(first.accepts(null)).toBe(false);
  expect(first.accepts(JSON.parse(a) as Session)).toBe(true);
  second.storage.removeItem(key);
  expect(first.storage.getItem(key)).toBe(a);
});

test('remembered sign-in is shared, refresh stays remembered, sign-out removes it', () => {
  const first = open();
  first.setPersistence(true);
  first.storage.setItem(key, a);
  const other = open();
  expect(other.storage.getItem(key)).toBe(a);
  expect(other.takeLoginIntent()).toBe(false);
  expect(first.takeLoginIntent()).toBe(true);
  expect(first.takeLoginIntent()).toBe(false);
  other.storage.setItem(key, b);
  expect(first.storage.getItem(key)).toBe(b);
  first.storage.removeItem(key);
  expect(other.storage.getItem(key)).toBeNull();
  expect(other.accepts(null)).toBe(true);
});

test('temporary sign-out never adopts a different remembered login', () => {
  const one = open();
  one.storage.setItem(key, a);
  const two = open();
  two.setPersistence(true);
  two.storage.setItem(key, b);
  expect(one.storage.getItem(key)).toBe(a);
  one.storage.removeItem(key);
  expect(one.storage.getItem(key)).toBeNull();
  expect(two.storage.getItem(key)).toBe(b);
});

test('duplicated tabs honor a matching sign-out, unrelated tabs ignore it', () => {
  const first = open(sessionStorage);
  first.storage.setItem(key, a);
  const copy = independentTab();
  Object.keys(sessionStorage).forEach(name => copy.setItem(name, sessionStorage.getItem(name)!));
  const duplicate = open(copy);
  const different = open();
  different.storage.setItem(key, b);
  first.storage.removeItem(key);
  const id = localStorage.getItem(logoutSignal);
  expect(duplicate.closeDuplicate(id)).toBe(true);
  expect(duplicate.storage.getItem(key)).toBeNull();
  expect(different.closeDuplicate(id)).toBe(false);
  expect(different.storage.getItem(key)).toBe(b);
});

test('only a marked legacy tab can resume an unchecked session', () => {
  localStorage.setItem('lm_remember_me', 'false');
  localStorage.setItem(key, a);
  expect(open().storage.getItem(key)).toBeNull();
  expect(localStorage.getItem(key)).toBe(a);
  sessionStorage.setItem('lm_session_marker', 'true');
  const original = open(sessionStorage);
  expect(original.storage.getItem(key)).toBe(a);
  expect(localStorage.getItem(key)).toBeNull();
  expect(open().storage.getItem(key)).toBeNull();
});

test('existing remembered sessions remain available and a cancelled choice does not persist', () => {
  localStorage.setItem(key, a);
  localStorage.setItem('lm_remember_me', 'true');
  const first = open();
  expect(first.storage.getItem(key)).toBe(a);
  first.storage.removeItem(key);
  first.setPersistence(true);
  first.cancelPersistence();
  first.storage.setItem(key, b);
  expect(open().storage.getItem(key)).toBeNull();
});
