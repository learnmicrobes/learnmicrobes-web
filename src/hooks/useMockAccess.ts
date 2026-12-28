import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { hasOpenExam } from '../tools/MockExam/examSession';
import { useExamPass } from './useExamPass';
import { useStudyStorage } from './useStudyStorage';

// What the mock exam links should offer this visitor. It only picks wording and
// order: the exam page and the server still decide who can start.
export type MockAccess = 'guest' | 'unknown' | 'free' | 'used' | 'pass' | 'open';

const cacheKey = 'learnmicrobes_mock_exam_access';
const known = ['free', 'used', 'pass'] as const;

export function useMockAccess(): MockAccess {
  const { user } = useAuth();
  const userId = user?.id;
  const storage = useStudyStorage();
  const pass = useExamPass();
  const [attempt, setAttempt] = useState<{ userId: string; used: boolean } | null>(null);

  useEffect(() => {
    if (!userId || !supabase) return;
    let cancelled = false;
    supabase.from('mock_exam_attempts')
      .select('id').eq('user_id', userId).eq('kind', 'free').limit(1)
      .then(({ data, error }) => {
        if (!cancelled && !error && Array.isArray(data)) setAttempt({ userId, used: data.length > 0 });
      }, () => undefined);
    return () => { cancelled = true; };
  }, [userId]);

  const checked = !userId || pass.isLoading || pass.failed ? null
    : pass.activeUntil ? 'pass'
    : attempt?.userId === userId ? (attempt.used ? 'used' : 'free')
    : null;

  // Remember the last answer so a return visit does not see the button change.
  useEffect(() => {
    if (checked) storage.setItem(cacheKey, checked);
  }, [checked, storage]);

  if (!userId) return 'guest';
  if (hasOpenExam(storage)) return 'open';
  const saved = storage.getItem(cacheKey);
  return checked ?? known.find(value => value === saved) ?? 'unknown';
}

export const mockExamLabel: Record<MockAccess, string> = {
  guest: 'Take the free mock exam',
  unknown: 'Take a mock exam',
  free: 'Take your free mock exam',
  used: 'More mock exams',
  pass: 'Take a mock exam',
  open: 'Return to mock exam'
};
