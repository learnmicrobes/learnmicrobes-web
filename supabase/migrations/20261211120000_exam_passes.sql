-- ================================================================
-- Migration: 20261211120000_exam_passes
-- Project:   Learn Microbes
-- Date:      2026-12-11
--
-- Purpose: the Exam Pass. One row per Stripe purchase. A pass is
--   active while status = 'paid' and expires_at is in the future, so
--   nothing has to run to end it.
--
-- Who writes what:
--   * Only the stripe-webhook Edge Function writes, using the service
--     role key, which never leaves Supabase. It calls the two
--     functions below.
--   * A signed-in learner can READ their own rows. That is all. There
--     is no insert, update or delete policy and no such grant, so the
--     public key cannot create or extend a pass.
--   * Signed-out visitors have no access.
--
-- stripe_events is a log of every Stripe event id already handled, so
-- a resent event is skipped. Nobody but the service role can see it.
-- ================================================================


-- ----------------------------------------------------------------
-- 1. exam_passes
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exam_passes (
  id                          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- NULL only for an 'unmatched' payment: one whose account id was
  -- missing or did not match an account. The owner sorts those out.
  user_id                     uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  stripe_checkout_session_id  text NOT NULL UNIQUE,
  stripe_payment_intent_id    text,
  amount_total                integer,
  currency                    text,
  status                      text NOT NULL,
  purchased_at                timestamptz NOT NULL,
  expires_at                  timestamptz NOT NULL,
  created_at                  timestamptz NOT NULL DEFAULT now(),
  updated_at                  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT exam_passes_status_known CHECK (status IN ('paid', 'refunded', 'disputed', 'unmatched')),
  CONSTRAINT exam_passes_dates_in_order CHECK (expires_at > purchased_at),
  CONSTRAINT exam_passes_matched_has_user CHECK (status <> 'paid' OR user_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS exam_passes_user_id_idx
  ON public.exam_passes (user_id);

CREATE INDEX IF NOT EXISTS exam_passes_payment_intent_idx
  ON public.exam_passes (stripe_payment_intent_id);

ALTER TABLE public.exam_passes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own exam passes"
  ON public.exam_passes FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

REVOKE ALL ON public.exam_passes FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.exam_passes TO authenticated;


-- ----------------------------------------------------------------
-- 2. stripe_events
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stripe_events (
  id           text PRIMARY KEY,
  type         text NOT NULL,
  received_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: only the service role (which bypasses RLS)
-- reads or writes this table.
REVOKE ALL ON public.stripe_events FROM PUBLIC, anon, authenticated;


-- ----------------------------------------------------------------
-- 3. grant_exam_pass: record one paid Checkout Session
-- ----------------------------------------------------------------
-- Safe to call twice for the same session: the second call changes
-- nothing. A pass bought while another is still active starts where
-- the active one ends, so no days are lost.
CREATE OR REPLACE FUNCTION public.grant_exam_pass(
  p_session_id      text,
  p_user_id         uuid,
  p_payment_intent  text,
  p_amount_total    integer,
  p_currency        text,
  p_paid_at         timestamptz
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user    uuid;
  v_start   timestamptz;
  v_status  text;
BEGIN
  IF EXISTS (SELECT 1 FROM public.exam_passes WHERE stripe_checkout_session_id = p_session_id) THEN
    RETURN 'already_recorded';
  END IF;

  SELECT u.id INTO v_user FROM auth.users u WHERE u.id = p_user_id;

  IF v_user IS NULL THEN
    v_status := 'unmatched';
    v_start := p_paid_at;
  ELSE
    v_status := 'paid';
    -- One purchase at a time per learner, so two quick purchases
    -- cannot both start from the same end date.
    PERFORM pg_advisory_xact_lock(hashtext('exam_pass:' || v_user::text));
    SELECT greatest(p_paid_at, coalesce(max(ep.expires_at), p_paid_at))
      INTO v_start
      FROM public.exam_passes ep
      WHERE ep.user_id = v_user AND ep.status = 'paid' AND ep.expires_at > p_paid_at;
  END IF;

  INSERT INTO public.exam_passes (
    user_id, stripe_checkout_session_id, stripe_payment_intent_id,
    amount_total, currency, status, purchased_at, expires_at
  ) VALUES (
    v_user, p_session_id, p_payment_intent,
    p_amount_total, p_currency, v_status, p_paid_at, v_start + interval '90 days'
  )
  ON CONFLICT (stripe_checkout_session_id) DO NOTHING;

  RETURN v_status;
END;
$$;


-- ----------------------------------------------------------------
-- 4. end_exam_pass: a refund or a dispute ends access at once
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.end_exam_pass(
  p_payment_intent  text,
  p_status          text
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_count integer;
BEGIN
  IF p_status NOT IN ('refunded', 'disputed') THEN
    RAISE EXCEPTION 'end_exam_pass: unknown status %', p_status;
  END IF;

  UPDATE public.exam_passes
     SET status = p_status, updated_at = now()
   WHERE stripe_payment_intent_id = p_payment_intent
     AND status IN ('paid', 'unmatched');

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- Only the webhook (service role) may call these.
REVOKE EXECUTE ON FUNCTION public.grant_exam_pass(text, uuid, text, integer, text, timestamptz) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.end_exam_pass(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_exam_pass(text, uuid, text, integer, text, timestamptz) TO service_role;
GRANT EXECUTE ON FUNCTION public.end_exam_pass(text, text) TO service_role;
