-- Existing purchases are 90-day passes. Do not reset their expiry on upgrade.
-- This replaces the function running in production since December 2026, so it
-- keeps that version's rules for permanent, subscription and account-ID orders.
BEGIN;
-- Production already has this column. A fresh database does not.
ALTER TABLE public.exam_passes ADD COLUMN IF NOT EXISTS subscription_ref uuid;
ALTER TABLE public.exam_passes ADD COLUMN duration_days smallint NOT NULL DEFAULT 90
  CHECK (duration_days IN (30, 90, 180));

-- Atomically record the event, the latest observed charge state and any grant.
-- Never rely on delivery order. A checkout alone cannot clear a dispute.
CREATE OR REPLACE FUNCTION public.apply_exam_payment(
  p_event text, p_type text, p_intent text, p_state text, p_order jsonb DEFAULT NULL
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  -- Orders from the previous webhook have no days field and only sold 90 days.
  term_days integer := CASE WHEN p_order ? 'days' THEN (p_order->>'days')::integer ELSE 90 END;
  learner uuid;
  token text := p_order->>'ref';
  session_key text := p_order->>'session';
  created timestamptz := (p_order->>'created')::timestamptz;
  paid_at timestamptz := (p_order->>'paid_at')::timestamptz;
  payment public.exam_payment_state%ROWTYPE;
  item record;
  until_at timestamptz;
  result text;
  resolved text;
BEGIN
  IF term_days IS NULL OR term_days NOT IN (30, 90, 180) THEN
    RAISE EXCEPTION 'Invalid Exam Pass length';
  END IF;
  IF p_intent IS NULL OR p_intent='' OR p_state IS NULL OR p_state NOT IN ('clear','disputed','refunded','won') THEN
    RAISE EXCEPTION 'Invalid payment state';
  END IF;
  INSERT INTO public.stripe_events(id,type) VALUES(p_event,p_type) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RETURN 'duplicate'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('payment:' || p_intent));
  -- Seed from pre-migration orders if this is their first reconciliation.
  INSERT INTO public.exam_payment_state(intent,state,session_id)
    SELECT p_intent, CASE WHEN status IN ('refunded','disputed') THEN status ELSE 'clear' END, stripe_checkout_session_id
    FROM public.exam_passes WHERE stripe_payment_intent_id=p_intent ORDER BY purchased_at LIMIT 1
    ON CONFLICT DO NOTHING;
  INSERT INTO public.exam_payment_state(intent,state) VALUES(p_intent,p_state)
  ON CONFLICT(intent) DO UPDATE SET state=CASE
    WHEN exam_payment_state.state='refunded' OR excluded.state='refunded' THEN 'refunded'
    WHEN excluded.state='clear' THEN exam_payment_state.state
    WHEN exam_payment_state.state='won' AND excluded.state='disputed' AND p_type='charge.dispute.created' THEN 'won'
    ELSE excluded.state END
  RETURNING * INTO payment;

  IF payment.session_id IS NOT NULL THEN
    SELECT user_id INTO learner FROM public.exam_passes WHERE stripe_checkout_session_id=payment.session_id;
  ELSIF p_order IS NOT NULL THEN
    IF session_key IS NULL OR created IS NULL OR paid_at IS NULL THEN RAISE EXCEPTION 'Invalid order'; END IF;
    UPDATE public.exam_checkout_refs SET session_id=session_key
      WHERE ref=token AND session_id IS NULL AND created >= issued_at - interval '1 minute'
        AND created <= issued_at + interval '30 minutes'
      RETURNING user_id INTO learner;
    -- Orders opened before references existed carry the account ID instead.
    -- Only the signed-event worker can run this. Never fall back for lm_ refs.
    IF learner IS NULL AND token ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
      SELECT u.id INTO learner FROM auth.users u WHERE u.id=token::uuid;
    END IF;
    IF learner IS NULL THEN result := 'unmatched'; END IF;
    UPDATE public.exam_payment_state SET session_id=session_key WHERE intent=p_intent;
    payment.session_id := session_key;
  END IF;
  IF learner IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('exam_pass:' || learner::text));
  END IF;
  resolved := CASE WHEN payment.state IN ('refunded','disputed') THEN payment.state
                   WHEN learner IS NULL THEN 'unmatched' ELSE 'paid' END;
  IF p_order IS NOT NULL AND payment.session_id=session_key THEN
    INSERT INTO public.exam_passes(user_id,stripe_checkout_session_id,stripe_payment_intent_id,
      amount_total,currency,status,purchased_at,expires_at,duration_days)
    VALUES (learner,session_key,p_intent,(p_order->>'amount')::integer,p_order->>'currency',
      resolved,paid_at,paid_at+make_interval(days => term_days),term_days)
    ON CONFLICT(stripe_checkout_session_id) DO NOTHING;
  END IF;
  UPDATE public.exam_passes SET status=resolved,updated_at=now()
    WHERE stripe_checkout_session_id=payment.session_id AND stripe_payment_intent_id=p_intent AND status<>resolved;

  -- Rebuild the paid timeline after an out-of-order grant, refund or reversal.
  -- Permanent passes and subscription periods keep their own end dates.
  IF learner IS NOT NULL THEN
    FOR item IN SELECT id,purchased_at,expires_at,duration_days FROM public.exam_passes
      WHERE user_id=learner AND status='paid' AND subscription_ref IS NULL
        AND expires_at < purchased_at + interval '50 years' ORDER BY purchased_at,id
    LOOP
      until_at := greatest(item.purchased_at,until_at)+make_interval(days => item.duration_days);
      IF item.expires_at<>until_at THEN
        UPDATE public.exam_passes SET expires_at=until_at,updated_at=now() WHERE id=item.id;
      END IF;
    END LOOP;
  END IF;
  result := coalesce(result,CASE WHEN payment.session_id IS NULL THEN 'awaiting_checkout'
    WHEN p_order IS NOT NULL AND session_key<>payment.session_id THEN 'intent_mismatch'
    ELSE resolved END);
  UPDATE public.stripe_events SET outcome=result WHERE id=p_event;
  RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.apply_exam_payment(text,text,text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_exam_payment(text,text,text,text,jsonb) TO service_role;
COMMIT;
