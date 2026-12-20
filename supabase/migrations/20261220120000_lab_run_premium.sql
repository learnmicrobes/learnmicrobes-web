-- ================================================================
-- Migration: 20261220120000_lab_run_premium
-- Purpose: private storage for Exam Pass Lab Run videos.
--   * Bucket lab-run-premium is private: no public URLs.
--   * Only a signed-in learner with a current paid Exam Pass can read
--     objects, which is what createSignedUrl needs. Same rule as
--     pro_cases.
--   * No insert, update or delete policy: videos are uploaded only by
--     the owner in the Supabase dashboard (service role).
-- ================================================================
insert into storage.buckets (id, name, public)
values ('lab-run-premium', 'lab-run-premium', false)
on conflict (id) do update set public = false;

drop policy if exists lab_run_premium_read on storage.objects;
create policy lab_run_premium_read on storage.objects for select to authenticated
  using (
    bucket_id = 'lab-run-premium'
    and exists (
      select 1 from public.exam_passes p
      where p.user_id = (select auth.uid()) and p.status = 'paid'
        and p.purchased_at <= now() and p.expires_at > now()
    )
  );
