-- Rehearse after the claim migration in a disposable local Supabase database.
-- Only synthetic identities are used. All fixture writes are rolled back.
BEGIN;
DO $$
DECLARE
  learner uuid := gen_random_uuid();
  other_learner uuid := gen_random_uuid();
BEGIN
  IF has_function_privilege('anon', 'public.claim_mock_exam(uuid,text)', 'EXECUTE')
     OR has_table_privilege('authenticated','public.mock_exam_attempts','INSERT') THEN
    RAISE EXCEPTION 'Unexpected direct access';
  END IF;
  INSERT INTO auth.users (id, email) VALUES
    (learner, learner::text || '@example.invalid'),
    (other_learner, other_learner::text || '@example.invalid');
  INSERT INTO public.exam_passes (user_id,stripe_checkout_session_id,status,purchased_at,expires_at)
    VALUES (learner, 'test_' || learner::text, 'paid', now() - interval '2 days', now() + interval '1 day');
  PERFORM set_config('request.jwt.claim.sub',learner::text,true);
  PERFORM set_config('test.other_user',other_learner::text,true);
END;
$$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE
  claim_id uuid := gen_random_uuid();
  original record;
  repeated record;
BEGIN
  SELECT * INTO original FROM public.claim_mock_exam(claim_id,'pass');
  SELECT * INTO repeated FROM public.claim_mock_exam(claim_id,'pass');
  IF original.attempt_kind IS DISTINCT FROM 'pass' OR repeated.started IS DISTINCT FROM original.started
     OR (SELECT count(*) FROM public.mock_exam_attempts) <> 1 THEN
    RAISE EXCEPTION 'Paid retry created another attempt';
  END IF;
  IF (SELECT attempt_kind FROM public.claim_mock_exam(gen_random_uuid(),'free')) IS DISTINCT FROM 'pass' THEN
    RAISE EXCEPTION 'Stale screen spent a free start';
  END IF;
END;
$$;
RESET ROLE;
UPDATE public.exam_passes SET expires_at = now() - interval '1 day' WHERE user_id = auth.uid();
SET LOCAL ROLE authenticated;
DO $$
DECLARE
  claim_id uuid := gen_random_uuid();
  original record;
  repeated record;
BEGIN
  IF (SELECT outcome FROM public.claim_mock_exam(gen_random_uuid(),'pass')) IS DISTINCT FROM 'pass_changed' THEN
    RAISE EXCEPTION 'Expired pass silently switched to free';
  END IF;
  SELECT * INTO original FROM public.claim_mock_exam(claim_id,'free');
  SELECT * INTO repeated FROM public.claim_mock_exam(claim_id,'free');
  IF original.attempt_kind IS DISTINCT FROM 'free' OR repeated.started IS DISTINCT FROM original.started
     OR (SELECT outcome FROM public.claim_mock_exam(gen_random_uuid(),'free')) IS DISTINCT FROM 'used' THEN
    RAISE EXCEPTION 'Free attempt not preserved or not limited';
  END IF;
  PERFORM set_config('request.jwt.claim.sub',current_setting('test.other_user'),true);
  IF EXISTS (SELECT 1 FROM public.mock_exam_attempts) THEN
    RAISE EXCEPTION 'Other learner can see the previous account';
  END IF;
END;
$$;
ROLLBACK;
