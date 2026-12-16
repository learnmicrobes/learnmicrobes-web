-- Only a current paid Exam Pass can read premium material. No browser writes.
create table if not exists public.pro_cases (
  id text primary key,
  content jsonb not null check (content->>'id' = id)
);
alter table public.pro_cases enable row level security;
revoke all on public.pro_cases from public, anon, authenticated;
grant select on public.pro_cases to authenticated;
drop policy if exists paid_case_read on public.pro_cases;
create policy paid_case_read on public.pro_cases for select to authenticated
  using (exists (
    select 1 from public.exam_passes p
    where p.user_id = (select auth.uid()) and p.status = 'paid'
      and p.purchased_at <= now() and p.expires_at > now()
  ));
