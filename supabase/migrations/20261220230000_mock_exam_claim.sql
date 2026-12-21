-- P1C. Keep historical rows, including any repeated free starts.
-- Deploy with the matching client. Only the RPC may record new starts.
BEGIN;
CREATE OR REPLACE FUNCTION public.claim_mock_exam(p_attempt_id uuid, p_expected_kind text)
RETURNS TABLE(outcome text, attempt_kind text, started timestamptz, checked_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  learner uuid := auth.uid();
  paid boolean;
  stamp timestamptz;
  prior public.mock_exam_attempts%ROWTYPE;
BEGIN
  IF learner IS NULL OR p_attempt_id IS NULL OR p_expected_kind IS NULL
     OR p_expected_kind NOT IN ('free','pass') THEN
    RAISE EXCEPTION 'Invalid exam request';
  END IF;

  -- Serialize account starts across tabs and devices, including retries whose
  -- first response was lost. Only the same request can resume that start.
  PERFORM pg_advisory_xact_lock(hashtext('mock_exam:' || learner::text));
  stamp := clock_timestamp();
  SELECT * INTO prior FROM public.mock_exam_attempts a
    WHERE a.user_id = learner AND a.id = p_attempt_id;
  IF FOUND THEN
    RETURN QUERY SELECT 'ok'::text, prior.kind, prior.started_at, stamp;
    RETURN;
  END IF;

  SELECT EXISTS (SELECT 1 FROM public.exam_passes ep
    WHERE ep.user_id = learner AND ep.status = 'paid' AND ep.expires_at > stamp)
    INTO paid;
  -- Never consume a free attempt when the learner clicked a paid start.
  IF NOT paid AND p_expected_kind = 'pass' THEN
    RETURN QUERY SELECT 'pass_changed'::text, NULL::text, NULL::timestamptz, stamp;
    RETURN;
  END IF;
  IF NOT paid AND EXISTS (SELECT 1 FROM public.mock_exam_attempts a
      WHERE a.user_id = learner AND a.kind = 'free') THEN
    RETURN QUERY SELECT 'used'::text, NULL::text, NULL::timestamptz, stamp;
    RETURN;
  END IF;
  INSERT INTO public.mock_exam_attempts (id, user_id, kind, started_at)
    VALUES (p_attempt_id, learner, CASE WHEN paid THEN 'pass' ELSE 'free' END, stamp)
    RETURNING * INTO prior;
  RETURN QUERY SELECT 'ok'::text, prior.kind, prior.started_at, stamp;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_mock_exam(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_mock_exam(uuid,text) TO authenticated;
REVOKE INSERT ON public.mock_exam_attempts FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "Users can record their own mock exam attempts" ON public.mock_exam_attempts;
COMMIT;
