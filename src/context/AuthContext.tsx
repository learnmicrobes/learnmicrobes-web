import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { sessionStore, supabase } from '../lib/supabaseClient';
import { logoutSignal } from '../lib/sessionStorage';
import { hasPasswordRecoveryUrl } from '../utils/authRedirect';
import { clearGuestStudy, finishGuestStudy } from '../utils/studyStorage';

type AuthContextValue = {
  isAuthReady: boolean;
  session: Session | null;
  user: User | null;
  recovering: boolean;
  finishRecovery: () => void;
  signOut: () => Promise<{ error: Error | null }>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const recoveryKey = 'learnmicrobes_password_recovery';
// The SDK consumes the callback hash during its initial session check.
const recoveryLink = hasPasswordRecoveryUrl();

function recoveryOwner() {
  try { return sessionStorage.getItem(recoveryKey); } catch { return null; }
}

function setRecoveryOwner(id: string | null) {
  try {
    if (id) sessionStorage.setItem(recoveryKey, id);
    else sessionStorage.removeItem(recoveryKey);
  } catch { /* In-memory recovery still works. */ }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    let currentId: string | null | undefined;
    let pendingRecovery = recoveryLink;

    function signedOut() {
      if (currentId) clearGuestStudy();
      currentId = null;
      pendingRecovery = false;
      setRecoveryOwner(null);
      setRecovering(false);
      setSession(null);
      setIsAuthReady(true);
    }

    // INITIAL_SESSION is delivered after restoration. A separate getSession
    // promise could resolve after a newer sign-in or sign-out.
    const { data: authListener } = supabase.auth.onAuthStateChange((event, next) => {
      if (!mounted) return;
      if (event !== 'INITIAL_SESSION' && sessionStore && !sessionStore.accepts(next)) return;
      if (!next) {
        signedOut();
        return;
      }
      const id = next.user.id;
      if (currentId !== id) {
        // A remembered sign-in in a different tab cannot claim this guest quiz.
        const startedHere = sessionStore?.takeLoginIntent();
        if (!currentId && startedHere && !pendingRecovery) finishGuestStudy(id);
        else clearGuestStudy();
        const resume = pendingRecovery || recoveryOwner() === id;
        setRecoveryOwner(resume ? id : null);
        setRecovering(resume);
        currentId = id;
        pendingRecovery = false;
      }
      if (event === 'PASSWORD_RECOVERY' && recoveryLink) {
        setRecoveryOwner(id);
        setRecovering(true);
      }
      setSession(next);
      setIsAuthReady(true);
    });

    const onStorage = (event: StorageEvent) => {
      if (event.key === logoutSignal && sessionStore?.closeDuplicate(event.newValue)) signedOut();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      mounted = false;
      window.removeEventListener('storage', onStorage);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    isAuthReady,
    session,
    user: session?.user ?? null,
    recovering,
    finishRecovery: () => {
      setRecoveryOwner(null);
      setRecovering(false);
    },
    signOut: async () => {
      if (!supabase) return { error: null };
      try {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (!error) return { error: null };
      } catch { /* Keep the learner on this page with a clear retry message. */ }
      return { error: new Error('Sign-out failed. Check your connection and try again before leaving this device.') };
    }
  }), [isAuthReady, session, recovering]);

  // Remount only at an identity boundary. Token refresh must not interrupt
  // a running exam. No quiz or paid component reads storage before restoration.
  return (
    <AuthContext.Provider value={value}>
      {isAuthReady
        ? <React.Fragment key={session?.user.id ?? 'guest'}>{children}</React.Fragment>
        : <p role="status">Loading your study session…</p>}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
};
