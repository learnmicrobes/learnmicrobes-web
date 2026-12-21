import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';

// Reads the signed-in learner's own Exam Pass rows (RLS allows nothing else).
// A pass is active while its status is paid and its end date is in the future,
// so nothing has to run for a pass to expire. Rows are written only by the
// stripe-webhook Edge Function.

export type ExamPassState = {
  // null while loading or signed out.
  activeUntil: Date | null;
  isLoading: boolean;
  failed: boolean;
  refresh: () => Promise<Date | null>;
};

export const useExamPass = (): ExamPassState => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [failed, setFailed] = useState(false);
  const [activeUntil, setActiveUntil] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(userId));

  const sequence = useRef(0);
  const refresh = useCallback(async (): Promise<Date | null> => {
    if (!userId || !supabase) {
      setFailed(Boolean(userId));
      setActiveUntil(null);
      setIsLoading(false);
      return null;
    }
    const current = ++sequence.current;
    try {
      const iso = new Date().toISOString();
      const { data, error } = await supabase.from('exam_passes')
        .select('expires_at').eq('user_id', userId).eq('status', 'paid')
        .lte('purchased_at', iso).gt('expires_at', iso)
        .order('expires_at', { ascending: false }).limit(1);
      if (current !== sequence.current) return null;
      if (error || !Array.isArray(data)) throw Error();
      const until = data.length ? new Date(data[0].expires_at) : null;
      if (until && !Number.isFinite(until.getTime())) throw Error();
      const active = until && until.getTime() > Date.now() ? until : null;
      setFailed(false);
      setActiveUntil(active);
      return active;
    } catch {
      if (current === sequence.current) {
        setFailed(true);
        setActiveUntil(null);
      }
      return null;
    } finally {
      if (current === sequence.current) setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setIsLoading(Boolean(userId));
    void refresh();
    return () => { sequence.current += 1; };
  }, [userId, refresh]);

  useEffect(() => {
    if (!userId) return;
    const check = () => { if (document.visibilityState === 'visible') void refresh(); };
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    const remaining = activeUntil ? activeUntil.getTime() - Date.now() : Infinity;
    const expiry = remaining <= 2147483647 ? window.setTimeout(() => {
      setActiveUntil(null);
      void refresh();
    }, Math.max(0, remaining)) : undefined;
    const timer = activeUntil ? window.setInterval(check, 60000) : undefined;
    return () => {
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
      window.clearTimeout(expiry);
      window.clearInterval(timer);
    };
  }, [userId, activeUntil, refresh]);

  return { activeUntil, isLoading, failed, refresh };
};
