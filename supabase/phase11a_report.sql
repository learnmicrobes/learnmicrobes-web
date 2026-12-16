-- P11A owner report. Last 28 complete UTC days. No identifiers returned.
with bounds as (
  select (now() at time zone 'UTC')::date as today
), accounts as (
  select id, (created_at at time zone 'UTC')::date as joined,
         email_confirmed_at is not null as confirmed
  from auth.users, bounds
  where (created_at at time zone 'UTC')::date between today-28 and today-1
), activity as (
  select user_id, completed_at as studied from public.quiz_attempts
  union all select user_id, started_at from public.mock_exam_attempts
  union all select user_id, started_at from public.learn_progress
  union all select user_id, completed_at from public.learn_progress
), learners as (
  select count(*) as registrations, count(*) filter(where confirmed) as confirmed_accounts,
    count(*) filter(where confirmed and joined < today-7) as eligible_d7,
    count(*) filter(where confirmed and joined < today-7 and exists (
      select 1 from activity where user_id = accounts.id
      and (studied at time zone 'UTC')::date = joined+7
    )) as studied_d7
  from accounts cross join bounds
), sales as (
  select currency, count(*) filter(where status='paid') as paid_passes,
    count(*) filter(where status='refunded') as full_refunds,
    count(*) filter(where status='disputed') as disputed,
    count(*) filter(where status='unmatched') as unmatched,
    sum(amount_total) filter(where status='paid') as paid_minor_units
  from public.exam_passes cross join bounds
  where left(stripe_checkout_session_id,8)='cs_live_'
    and (purchased_at at time zone 'UTC')::date between today-28 and today-1
  group by currency
)
select today-28 as first_day, today-1 as last_day, learners.*,
  round(100.0 * studied_d7 / nullif(eligible_d7,0),1) as d7_pct, currency,
  coalesce(paid_passes,0) as paid_passes, coalesce(full_refunds,0) as full_refunds,
  coalesce(disputed,0) as disputed, coalesce(unmatched,0) as unmatched,
  coalesce(paid_minor_units,0) as paid_minor_units
from bounds cross join learners left join sales on true;
