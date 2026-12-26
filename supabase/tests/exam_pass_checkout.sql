-- Disposable local Supabase database only. No live charges or users.
BEGIN;
DO $$
DECLARE
  learner uuid := gen_random_uuid();
  nonce text := gen_random_uuid()::text;
  ref_a text;
  ref_b text;
  ref_c text;
  ref_d text;
  order_a jsonb;
  order_b jsonb;
  order_c jsonb;
  order_d jsonb;
  first_pi text := 'pi_a_' || nonce;
  second_pi text := 'pi_b_' || nonce;
  third_pi text := 'pi_c_' || nonce;
  fourth_pi text := 'pi_d_' || nonce;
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
  ref_d := public.begin_exam_checkout();
  order_a := jsonb_build_object('session','cs_a_'||nonce,'ref',ref_a,'amount',1200,'currency','usd',
    'created',clock_timestamp(),'paid_at',clock_timestamp());
  order_b := order_a || jsonb_build_object('session','cs_b_'||nonce,'ref',ref_b);
  order_c := order_a || jsonb_build_object('session','cs_c_'||nonce,'ref',ref_c,'days',30,'amount',599);
  order_d := order_a || jsonb_build_object('session','cs_d_'||nonce,'ref',ref_d,'days',180,'amount',1799);

  PERFORM public.apply_exam_payment(nonce||'1','charge.refunded',first_pi,'refunded');
  PERFORM public.apply_exam_payment(nonce||'2','checkout.session.completed',first_pi,'clear',order_a);
  IF EXISTS(SELECT 1 FROM public.exam_passes WHERE user_id=learner AND status='paid') THEN
    RAISE EXCEPTION 'Refunded purchase granted access';
  END IF;
  PERFORM public.apply_exam_payment(nonce||'3','checkout.session.completed',second_pi,'clear',order_b);
  PERFORM public.apply_exam_payment(nonce||'3','checkout.session.completed',second_pi,'clear',order_b);
  PERFORM public.apply_exam_payment(nonce||'4','checkout.session.async_payment_succeeded',third_pi,'clear',order_c);
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '120 days' THEN RAISE EXCEPTION 'Legacy and short orders should provide 120 days'; END IF;
  PERFORM public.apply_exam_payment(nonce||'5','charge.dispute.created',second_pi,'disputed');
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '30 days' THEN RAISE EXCEPTION 'Disputed term still counted'; END IF;
  PERFORM public.apply_exam_payment(nonce||'6','charge.dispute.closed',second_pi,'won');
  IF (SELECT count(*) FROM public.exam_passes WHERE user_id=learner AND status='paid') <> 2 THEN
    RAISE EXCEPTION 'Won dispute did not restore access';
  END IF;
  -- An intent replay cannot replace the original duration.
  PERFORM public.apply_exam_payment(nonce||'7','checkout.session.completed',third_pi,'clear',
    order_c || jsonb_build_object('days',180));
  PERFORM public.apply_exam_payment(nonce||'8','checkout.session.completed',fourth_pi,'clear',order_d);
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '300 days' THEN RAISE EXCEPTION 'Mixed stack or restored dispute incorrect'; END IF;
  PERFORM public.apply_exam_payment(nonce||'9','charge.refunded',third_pi,'refunded');
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '270 days' THEN RAISE EXCEPTION 'Refund must remove only the short term'; END IF;
  PERFORM public.apply_exam_payment(nonce||'10','charge.refunded',fourth_pi,'refunded');
  IF (SELECT max(expires_at)-min(purchased_at) FROM public.exam_passes WHERE user_id=learner AND status='paid')
     IS DISTINCT FROM interval '90 days' THEN RAISE EXCEPTION 'Legacy access lost'; END IF;
  -- A permanent pass keeps its end date when an older order gets another event.
  INSERT INTO public.exam_passes(user_id,stripe_checkout_session_id,amount_total,currency,status,purchased_at,expires_at)
    VALUES(learner,'permanent_'||nonce,0,'usd','paid',now(),'9999-12-31');
  PERFORM public.apply_exam_payment(nonce||'11','charge.refunded',fourth_pi,'refunded');
  IF (SELECT expires_at FROM public.exam_passes WHERE stripe_checkout_session_id='permanent_'||nonce)
     IS DISTINCT FROM '9999-12-31'::timestamptz THEN RAISE EXCEPTION 'Permanent pass was shortened'; END IF;
  -- An order opened with an account ID, before references existed, still counts.
  PERFORM public.apply_exam_payment(nonce||'12','checkout.session.completed','pi_e_'||nonce,'clear',
    order_a || jsonb_build_object('session','cs_e_'||nonce,'ref',learner::text));
  IF NOT EXISTS (SELECT 1 FROM public.exam_passes WHERE stripe_checkout_session_id='cs_e_'||nonce
    AND user_id=learner AND status='paid') THEN RAISE EXCEPTION 'Account-ID order lost'; END IF;
  DELETE FROM auth.users WHERE id=learner;
  IF EXISTS (SELECT 1 FROM public.exam_passes WHERE stripe_payment_intent_id IN (first_pi,second_pi,third_pi,fourth_pi)
    AND (user_id IS NOT NULL OR status='paid' OR NOT detached)) THEN RAISE EXCEPTION 'Detachment failed'; END IF;
END; $$;
ROLLBACK;
