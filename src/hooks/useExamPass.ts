import { useCallback, useEffect, useState } from 'react';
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
  refresh: () => Promise<Date | null>;
};

export const useExamPass = (): ExamPassState => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [activeUntil, setActiveUntil] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(userId));

  const refresh = useCallback(async (): Promise<Date | null> => {
    if (!userId || !supabase) {
      setActiveUntil(null);
      setIsLoading(false);
      return null;
    }
    const { data, error } = await supabase
      .from('exam_passes')
      .select('expires_at')
      .eq('user_id', userId)
      .eq('status', 'paid')
      .gt('expires_at', new Date().toISOString())
      .order('expires_at', { ascending: false })
      .limit(1);
    const until = !error && Array.isArray(data) && data.length > 0 ? new Date(data[0].expires_at as string) : null;
    setActiveUntil(until);
    setIsLoading(false);
    return until;
  }, [userId]);

  useEffect(() => {
    setIsLoading(Boolean(userId));
    refresh();
  }, [userId, refresh]);

  return { activeUntil, isLoading, refresh };
};
