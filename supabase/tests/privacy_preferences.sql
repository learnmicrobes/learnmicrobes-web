-- Disposable local database. No mail is sent.
BEGIN;
DO $$
DECLARE
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  addr text := a || '@example.invalid';
  other_addr text := b || '@example.invalid';
  unverified text := c || '@example.invalid';
  stamp timestamptz;
  uid uuid;
  rel text;
  counts integer[];
BEGIN
  INSERT INTO auth.users(id,email,email_confirmed_at)
    VALUES (a,upper(addr),now()),(b,other_addr,now()),(c,unverified,NULL);
  FOREACH rel IN ARRAY ARRAY['app_waitlist','email_signups','pro_waitlist'] LOOP
    IF has_table_privilege('anon','public.'||rel,'SELECT')
       OR has_table_privilege('authenticated','public.'||rel,'SELECT') THEN
      RAISE EXCEPTION 'List readable by site client %',rel;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT FROM public.profiles WHERE id=a AND NOT email_update_opt_in
      AND email_choice_at IS NULL AND email_choice_version IS NULL) THEN
    RAISE EXCEPTION 'New account should have no recorded permission';
  END IF;
  UPDATE public.profiles SET email_update_opt_in=true WHERE id=a RETURNING email_choice_at INTO stamp;
  UPDATE public.profiles SET display_name='Learner',email_choice_at=NULL,email_choice_version='other' WHERE id=a;
  IF NOT EXISTS (SELECT FROM public.profiles WHERE id=a AND email_choice_at=stamp
      AND email_choice_version='account-news-2026-12-20') THEN
    RAISE EXCEPTION 'Unrelated edit rewrote permission';
  END IF;
  INSERT INTO public.app_waitlist(email,user_id,source,consent_text_version) VALUES
    (addr,NULL,'home_hero','app-launch-2026-12-20'),
    ('old-'||addr,a,'home_hero',NULL),
    (other_addr,b,'home_hero','app-launch-2026-12-20'),
    (unverified,NULL,'home_hero',NULL);
  INSERT INTO public.email_signups(email,source,consent_text_version)
    SELECT x,'quiz_gate','fixture' FROM unnest(ARRAY[addr,other_addr,unverified]) x;
  INSERT INTO public.pro_waitlist(email,consent_text_version)
    SELECT x,'feature-interest-2026-12-20' FROM unnest(ARRAY[addr,other_addr,unverified]) x;
  UPDATE public.profiles SET email_update_opt_in=false WHERE id=a;
  IF NOT EXISTS (SELECT FROM public.profiles WHERE id=a AND NOT email_update_opt_in AND email_choice_at>=stamp)
      OR NOT EXISTS (SELECT FROM public.app_waitlist WHERE email=addr)
      OR NOT EXISTS (SELECT FROM public.email_signups WHERE email=addr) THEN
    RAISE EXCEPTION 'Account preference affected independent requests';
  END IF;
  FOREACH uid IN ARRAY ARRAY[a,b] LOOP
    INSERT INTO public.bookmarks(user_id,item_type,item_slug,item_title,item_path)
      VALUES(uid,'learn','fixture','Fixture','/learn/fixture');
    INSERT INTO public.learn_progress(user_id,topic_slug,topic_title,topic_category,topic_path)
      VALUES(uid,'fixture','Fixture','Study','/learn/fixture');
    INSERT INTO public.quiz_attempts(user_id,category,difficulty,question_count,correct_count,missed_count,score_percent)
      VALUES(uid,'Study','easy',2,1,1,50);
    INSERT INTO public.mock_exam_attempts(user_id,kind) VALUES(uid,'free');
    INSERT INTO public.exam_checkout_refs(user_id) VALUES(uid);
  END LOOP;
  INSERT INTO public.exam_passes(user_id,stripe_checkout_session_id,status,purchased_at,expires_at) VALUES
    (a,'active-'||a,'paid',now(),now()+interval '90 days'),
    (a,'expired-'||a,'paid',now()-interval '92 days',now()-interval '2 days'),
    (a,'refund-'||a,'refunded',now(),now()+interval '90 days'),
    (b,'active-'||b,'paid',now(),now()+interval '90 days'),
    (NULL,'other-'||a,'unmatched',now(),now()+interval '90 days');
  DELETE FROM auth.users WHERE id IN (a,c);
  IF EXISTS (SELECT FROM public.profiles WHERE id IN (a,c))
    OR NOT EXISTS (SELECT FROM public.profiles WHERE id=b)
    OR EXISTS (SELECT FROM public.app_waitlist WHERE email='old-'||addr) THEN
    RAISE EXCEPTION 'Wrong profile or linked list result';
  END IF;
  FOREACH rel IN ARRAY ARRAY['app_waitlist','email_signups','pro_waitlist'] LOOP
    EXECUTE format('SELECT ARRAY[count(*) FILTER(WHERE email=$1),count(*) FILTER(WHERE email=$2),
      count(*) FILTER(WHERE email=$3)] FROM public.%I',rel) INTO counts USING addr,other_addr,unverified;
    IF counts<>ARRAY[0,1,1] THEN RAISE EXCEPTION 'Wrong address cleanup %',rel; END IF;
  END LOOP;
  FOREACH rel IN ARRAY ARRAY['bookmarks','learn_progress','quiz_attempts','mock_exam_attempts','exam_checkout_refs'] LOOP
    EXECUTE format('SELECT ARRAY[count(*) FILTER(WHERE user_id=$1),count(*) FILTER(WHERE user_id=$2)]
      FROM public.%I',rel) INTO counts USING a,b;
    IF counts<>ARRAY[0,1] THEN RAISE EXCEPTION 'Wrong study cleanup %',rel; END IF;
  END LOOP;
  IF (SELECT count(*) FROM public.exam_passes WHERE stripe_checkout_session_id IN ('active-'||a,'expired-'||a,'refund-'||a)
      AND user_id IS NULL AND detached AND status<>'paid')<>3
    OR NOT EXISTS (SELECT FROM public.exam_passes WHERE stripe_checkout_session_id='refund-'||a AND status='refunded')
    OR NOT EXISTS (SELECT FROM public.exam_passes WHERE stripe_checkout_session_id='other-'||a AND status='unmatched' AND NOT detached)
    OR NOT EXISTS (SELECT FROM public.exam_passes WHERE user_id=b AND status='paid' AND NOT detached) THEN
    RAISE EXCEPTION 'Incorrect purchase retention or access';
  END IF;
END; $$;
ROLLBACK;
