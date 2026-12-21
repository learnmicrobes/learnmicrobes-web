import type { Session } from '@supabase/supabase-js';

// Keep the Supabase key and its cross-tab refresh lock. Choose where the SDK
// saves its session BEFORE sign-in, rather than signing users out on page load.
const legacyRemember = 'lm_remember_me';
const legacyTab = 'lm_session_marker';
const nextPersistence = 'learnmicrobes_remember_next';
const temporaryId = 'learnmicrobes_temporary_tab';
const tabOnly = 'learnmicrobes_tab_only';
export const logoutSignal = 'learnmicrobes_tab_signed_out';

export function createSessionStorage(key: string, local: Storage, tab: Storage) {
  let loginHere = false;
  function markTemporary() {
    tab.setItem(tabOnly, '1');
    if (!tab.getItem(temporaryId)) {
      // A duplicated tab receives a snapshot of sessionStorage. This ID
      // carries no credentials and is only used to propagate sign-out.
      tab.setItem(temporaryId, globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + Math.random().toString(36).slice(2)));
    }
  }
  // Only an original tab may resume an old unchecked login. An independent
  // tab must neither adopt it nor revoke it on the server.
  if (local.getItem(legacyRemember) === 'false' && tab.getItem(legacyTab) === 'true') {
    const oldSession = local.getItem(key);
    if (oldSession && !tab.getItem(key)) {
      tab.setItem(key, oldSession);
      markTemporary();
      local.removeItem(key);
      local.removeItem(legacyRemember);
    }
  }
  tab.removeItem(legacyTab);

  function activeStore() {
    // After a temporary sign-out never fall through to another learner's
    // remembered session in a different tab.
    if (tab.getItem(tabOnly) || tab.getItem(key) || local.getItem(legacyRemember) === 'false') return tab;
    return local.getItem(key) ? local : tab;
  }

  function setPersistence(remember: boolean) {
    tab.setItem(nextPersistence, remember ? 'yes' : 'no');
  }

  function cancelPersistence() {
    tab.removeItem(nextPersistence);
  }

  const storage = {
    getItem(name: string) {
      return activeStore().getItem(name);
    },
    setItem(name: string, value: string) {
      if (name !== key) {
        activeStore().setItem(name, value);
        return;
      }
      const preference = tab.getItem(nextPersistence);
      const target = preference ? (preference === 'yes' ? local : tab) : activeStore();
      target.setItem(key, value);
      if (preference) loginHere = true;
      cancelPersistence();
      if (target === local) {
        local.setItem(legacyRemember, 'true');
        tab.removeItem(key);
        tab.removeItem(tabOnly);
        tab.removeItem(temporaryId);
      } else markTemporary();
    },
    removeItem(name: string) {
      const target = activeStore();
      target.removeItem(name);
      if (name !== key) return;
      cancelPersistence();
      loginHere = false;
      if (target === local) local.removeItem(legacyRemember);
      const id = tab.getItem(temporaryId);
      tab.removeItem(temporaryId);
      if (id) local.setItem(logoutSignal, id);
    }
  };

  return {
    storage, setPersistence, cancelPersistence,
    takeLoginIntent() {
      const here = loginHere;
      loginHere = false;
      return here;
    },
    // The SDK broadcasts auth changes even between independent tab sessions.
    // Match its local snapshot before changing which learner is on screen.
    accepts(session: Session | null) {
      const raw = storage.getItem(key);
      if (!session) return !raw;
      if (!raw) return false;
      try { return JSON.parse(raw)?.access_token === session.access_token; }
      catch { return false; }
    },
    closeDuplicate(id: string | null) {
      if (!id || id !== tab.getItem(temporaryId)) return false;
      tab.removeItem(key);
      tab.removeItem(temporaryId);
      cancelPersistence();
      return true;
    }
  };
}

export function browserSessionStorage(url?: string) {
  if (!url || typeof window === 'undefined') return null;
  try {
    const project = new URL(url).hostname.split('.')[0];
    return createSessionStorage('sb-' + project + '-auth-token', localStorage, sessionStorage);
  } catch {
    // Never fall back to a persistent login if browser storage is blocked.
    return null;
  }
}
