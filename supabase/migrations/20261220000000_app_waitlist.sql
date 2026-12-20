-- ================================================================
-- Migration: 20261220000000_app_waitlist
-- Project:   Learn Microbes
-- Date:      2026-12-20
--
-- Purpose: "tell me when the app is ready". One write-only list of
--   addresses, emailed once when the mobile app ships.
--
-- Same security shape as email_signups (20261117000000):
--   * RLS on, with exactly ONE policy, FOR INSERT. No SELECT, UPDATE
--     or DELETE policy, so nobody holding the anon key can list,
--     change or delete an address. The owner reads the list and its
--     count in the dashboard, which bypasses RLS.
--   * Table privileges revoked wholesale, INSERT alone granted back.
--
-- Its own table rather than a new source on email_signups, because
-- that table is unique on email: someone already on the Atlas update
-- list could never join this one.
--
-- user_id is filled for signed-in visitors (one-tap join). The policy
-- only lets it be the caller's own id or empty, so nobody can attach
-- someone else's account to an address. ON DELETE SET NULL keeps the
-- address if the account is later deleted; the person asked to hear
-- about the app either way.
-- ================================================================

CREATE TABLE IF NOT EXISTS public.app_waitlist (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL,
  user_id     uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  source      text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT app_waitlist_email_shape CHECK (
    email = lower(email)
    AND length(email) BETWEEN 6 AND 254
    AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),

  CONSTRAINT app_waitlist_source_known CHECK (
    source IN ('home_hero')
  )
);

-- One row per address. The client reads the unique violation as
-- "already on the list" and shows the same message either way.
CREATE UNIQUE INDEX IF NOT EXISTS app_waitlist_email_key
  ON public.app_waitlist (email);

ALTER TABLE public.app_waitlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can join the app waitlist" ON public.app_waitlist;
CREATE POLICY "Anyone can join the app waitlist"
  ON public.app_waitlist
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = (SELECT auth.uid()));

REVOKE ALL ON public.app_waitlist FROM anon, authenticated;
GRANT INSERT ON public.app_waitlist TO anon, authenticated;
