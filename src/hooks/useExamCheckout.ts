import { useEffect, useRef, useState } from 'react';
import { buildExamPassCheckoutUrl, EXAM_PASSES, PassDays } from '../config/examPass';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { trackEvent } from '../utils/analytics';
import { tabPreferences } from '../utils/studyStorage';
import { ExamPassState } from './useExamPass';

export function useExamCheckout(
  { activeUntil, isLoading, failed, refresh }: ExamPassState,
  placement: string,
  destination = ''
) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const reset = () => setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => { mounted.current = false; window.removeEventListener('pageshow', reset); };
  }, []);

  async function checkout(days: PassDays) {
    if (!user || busy || failed || isLoading || activeUntil || !EXAM_PASSES.some(p => p.days === days && p.link)) return;
    setBusy(true);
    setProblem(false);
    try {
      if (!supabase) throw Error();
      const { data, error } = await supabase.rpc('begin_exam_checkout');
      if (!mounted.current) return;
      if (error || typeof data !== 'string') throw Error();
      if (data === 'active') {
        await refresh();
        setBusy(false);
        return;
      }
      const url = buildExamPassCheckoutUrl(data, days);
      tabPreferences.setItem('learnmicrobes_pass_destination_' + user.id, destination);
      trackEvent('exam_pass_checkout_opened', { placement });
      window.location.assign(url);
    } catch {
      setBusy(false);
      setProblem(true);
    }
  }

  return { busy, problem, checkout };
}
