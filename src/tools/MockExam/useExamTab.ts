import { useEffect, useState } from 'react';
import { STATE_KEY } from './examSession';

// Only mount the editor after obtaining the account lock. Opening another tab
// must never replay stale responses over a newer save.
export function useExamTab(userId?: string) {
  const [access, setAccess] = useState<'waiting' | 'ready' | 'busy'>(userId ? 'waiting' : 'ready');
  useEffect(() => {
    if (!userId) return;
    const name = 'learnmicrobes_mock_exam:' + userId;
    let disposed = false;
    let release: (() => void) | undefined;
    const hold = new Promise<void>(resolve => { release = resolve; });
    const leave = () => { disposed = true; release?.(); };
    const otherWriter = (event: StorageEvent) => {
      // Older browsers without Web Locks can still stop editing when a
      // different tab writes this learner's exam. The server controls starts.
      if (event.key?.endsWith(':user:' + userId + ':' + STATE_KEY)) setAccess('busy');
    };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', restore);
    if (!navigator.locks) {
      window.addEventListener('storage', otherWriter);
      setAccess('ready');
    } else {
      navigator.locks.request(name, { ifAvailable: true }, async lock => {
        if (disposed) return;
        setAccess(lock ? 'ready' : 'busy');
        if (lock) await hold;
      }).catch(() => { if (!disposed) setAccess('busy'); });
    }
    return () => {
      leave();
      window.removeEventListener('storage', otherWriter);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', restore);
    };
  }, [userId]);
  return access;
}
