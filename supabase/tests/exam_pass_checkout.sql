-- Disposable local Supabase database only. No live charges or users.
BEGIN;
DO $$
DECLARE
  learner uuid := gen_random_uuid();
  nonce text := gen_random_uuid()::text;
  ref_a text;
  ref_b text;
  ref_c text;
  order_a jsonb;
  order_b jsonb;
  order_c jsonb;
  first_pi text := 'pi_a_' || nonce;
  second_pi text := 'pi_b_' || nonce;
  third_pi text := 'pi_c_' || nonce;
BEGIN
  IF has_function_privilege('anon','public.begin_exam_checkout()','EXECUTE')
     OR has_function_privilege('authenticated','public.apply_exam_payment(text,text,text,text,jsonb)','EXECUTE')
     OR has_table_privilege('authenticated','public.exam_checkout_refs','SELECT')
    THEN RAISE EXCEPTION 'Check checkout permissions'; END IF;
  INSERT INTO auth.users(id,email) VALUES(learner,nonce||'@example.invalid');
  PERFORM set_config('request.jwt.claim.sub',learner::text,true);
  ref_a := public.begin_exam_checkout();
  ref_b := public.begin_exam_checkout();
  ref_c := public.begin_exam_checkout();
  order_a := jsonb_build_object('session','cs_a_'||nonce,'ref',ref_a,'amount',1200,'currency','usd',
    'created',clock_timestamp(),'paid_at',clock_timestamp());
  order_b := order_a || jsonb_build_object('session','cs_b_'||nonce,'ref',ref_b);
  order_c := order_a || jsonb_build_object('session','cs_c_'||nonce,'ref',ref_c);

  PERFORM public.apply_exam_payment(nonce||'1','charge.refunded',first_pi,'refunded');
  PERFORM public.apply_exam_payment(nonce||'2','checkout.session.completed',first_pi,'clear',order_a);
  IF EXISTS(SELECT 1 FROM public.exam_passes WHERE user_id=learner AND status='paid') THEN
    RAISE EXCEPTION 'Refunded purchase granted access';
  END IF;
  PERFORM public.apply_exam_payment(nonce||'3','checkout.session.completed',second_pi,'clear',order_b);
  PERFORM public.apply_exam_payment(nonce||'3','checkout.session.completed',second_pi,'clear',order_b);
  PERFORM public.apply_exam_payment(nonce||'4','checkout.session.async_payment_succeeded',third_pi,'clear',order_c);
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '180 days' THEN RAISE EXCEPTION 'Two orders should provide 180 days'; END IF;
  PERFORM public.apply_exam_payment(nonce||'5','charge.dispute.created',second_pi,'disputed');
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '90 days' THEN RAISE EXCEPTION 'Disputed term still counted'; END IF;
  PERFORM public.apply_exam_payment(nonce||'6','charge.dispute.closed',second_pi,'won');
  IF (SELECT count(*) FROM public.exam_passes WHERE user_id=learner AND status='paid') <> 2 THEN
    RAISE EXCEPTION 'Won dispute did not restore access';
  END IF;
  DELETE FROM auth.users WHERE id=learner;
  IF EXISTS (SELECT 1 FROM public.exam_passes WHERE stripe_payment_intent_id IN (first_pi,second_pi,third_pi)
    AND (user_id IS NOT NULL OR status='paid' OR NOT detached)) THEN RAISE EXCEPTION 'Detachment failed'; END IF;
END; $$;
ROLLBACK;
