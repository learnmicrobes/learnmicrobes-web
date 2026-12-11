-- ================================================================
-- Migration: 20261211000000_mock_exam_attempts
-- Project:   Learn Microbes
-- Date:      2026-12-11
--
-- Purpose: the Mock Exam needs a free account, and each account gets
--   one free full attempt. A row is written when an attempt STARTS,
--   so quitting and restarting does not hand out a second free one.
--
-- Security shape, same belt-and-braces pattern as the other user
-- tables (20260610000001, 20260913120000):
--
--   * RLS on. A learner can INSERT a row for themselves and SELECT
--     their own rows. Nothing else.
--   * No UPDATE and no DELETE policy, so a learner cannot erase their
--     own free attempt to get another. The owner can still delete a
--     row from the dashboard (for example, after testing), because
--     the dashboard bypasses RLS.
--   * Signed-out visitors (anon) have no access at all.
--
-- kind is a closed set. Only 'free' is written today. 'pass' is
-- listed now so the Exam Pass work (a later migration) can record
-- paid attempts without changing this constraint.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.mock_exam_attempts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  kind        text NOT NULL DEFAULT 'free',
  started_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT mock_exam_attempts_kind_known CHECK (kind IN ('free', 'pass'))
);

CREATE INDEX IF NOT EXISTS mock_exam_attempts_user_id_idx
  ON public.mock_exam_attempts (user_id);

ALTER TABLE public.mock_exam_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own mock exam attempts"
  ON public.mock_exam_attempts FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can record their own mock exam attempts"
  ON public.mock_exam_attempts FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- The grant layer says the same thing as the policy layer.
REVOKE ALL ON public.mock_exam_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.mock_exam_attempts TO authenticated;
