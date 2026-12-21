// Never infer ownership from the last account used on this computer. Old keys
// without an owner remain untouched and cannot populate a signed-in session.
const prefix = 'learnmicrobes_study_v2:';
const guestPrefix = prefix + 'guest:';
export const quizStateKey = 'learnmicrobes_study_quiz_state';
export const starterKey = 'lm.starter.v1';
export const guestQuizCountKey = 'learnmicrobes_study_quiz_guest_answer_count';
export const guestQuizLimit = 15;

export function studyStorage(accountId?: string) {
  const root = accountId ? prefix + 'user:' + accountId + ':' : guestPrefix;
  return safeStorage(accountId ? 'localStorage' : 'sessionStorage', root);
}

function safeStorage(kind: 'localStorage' | 'sessionStorage', root = '') {
  return {
    getItem(key: string) {
      try { return window[kind].getItem(root + key); } catch { return null; }
    },
    setItem(key: string, value: string) {
      try { window[kind].setItem(root + key, value); return true; } catch { return false; }
    },
    removeItem(key: string) {
      try { window[kind].removeItem(root + key); return true; } catch { return false; }
    }
  };
}

// Unscoped storage is for browser preferences and the shared guest allowance only.
export const devicePreferences = safeStorage('localStorage');
export const tabPreferences = safeStorage('sessionStorage');

export type StudyStorage = ReturnType<typeof studyStorage>;
export const guestStudy = studyStorage();
const transferKey = 'quiz-transfer';

export function readStudyJson<T>(storage: StudyStorage, key: string): T | null {
  try { return JSON.parse(storage.getItem(key) ?? 'null') as T | null; }
  catch { return null; }
}

export function hasQuizWork(store: StudyStorage, key: string) {
  try {
    const saved = JSON.parse(store.getItem(key) ?? 'null');
    const ids = key === starterKey ? saved : saved?.answeredIds;
    return Array.isArray(ids) && ids.length > 0;
  } catch { return false; }
}

export const guestHasQuiz = () =>
  hasQuizWork(guestStudy, quizStateKey) || hasQuizWork(guestStudy, starterKey);

export function requestGuestQuizTransfer(include: boolean) {
  if (include) guestStudy.setItem(transferKey, String(Date.now()));
  else guestStudy.removeItem(transferKey);
}

// Only new, tab-scoped quiz work is eligible. Never import an exam,
// a paid case, a previous account or old browser-wide study data.
export function finishGuestStudy(accountId: string) {
  const requested = Number(guestStudy.getItem(transferKey));
  const elapsed = Date.now() - requested;
  if (requested && elapsed >= 0 && elapsed < 15 * 60 * 1000) {
    const account = studyStorage(accountId);
    for (const key of [quizStateKey, starterKey]) {
      if (!hasQuizWork(guestStudy, key) || hasQuizWork(account, key)) continue;
      const raw = guestStudy.getItem(key);
      if (raw) account.setItem(key, raw);
    }
  }
  clearGuestStudy();
}

// End this tab's guest workspace at the account boundary. The shared guest
// allowance and browser preferences are independent of this namespace.
export function clearGuestStudy() {
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key?.startsWith(guestPrefix)) sessionStorage.removeItem(key);
    }
  } catch { /* Browser storage is optional. */ }
}
