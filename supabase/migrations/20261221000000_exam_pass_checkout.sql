-- Exam Pass checkout. Release together with the new webhook and client.
BEGIN;
CREATE TABLE public.exam_checkout_refs (
  ref text PRIMARY KEY DEFAULT ('lm_' || replace(gen_random_uuid()::text,'-','')),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  issued_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  session_id text UNIQUE
);
CREATE INDEX exam_refs_by_user ON public.exam_checkout_refs(user_id,issued_at);
CREATE TABLE public.exam_payment_state (
  intent text PRIMARY KEY,
  state text NOT NULL CHECK (state IN ('clear','disputed','refunded','won')),
  session_id text UNIQUE
);
ALTER TABLE public.exam_checkout_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_payment_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.exam_checkout_refs, public.exam_payment_state FROM PUBLIC, anon, authenticated;
ALTER TABLE public.stripe_events ADD COLUMN outcome text;
ALTER TABLE public.exam_passes ADD COLUMN detached boolean NOT NULL DEFAULT false;

-- The existing FK sets user_id to null on account deletion. Retain financial
-- rows without an owner, and never match them to a future account.
CREATE FUNCTION public.detach_exam_pass() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF OLD.user_id IS NOT NULL AND NEW.user_id IS NULL THEN
    NEW.detached := true;
    IF NEW.status = 'paid' THEN NEW.status := 'unmatched'; END IF;
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER detach_exam_pass BEFORE UPDATE OF user_id ON public.exam_passes
FOR EACH ROW EXECUTE FUNCTION public.detach_exam_pass();

CREATE FUNCTION public.begin_exam_checkout() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE learner uuid := auth.uid(); token text;
BEGIN
  IF learner IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('exam_pass:' || learner::text));
  IF EXISTS(SELECT 1 FROM public.exam_passes WHERE user_id=learner AND status='paid' AND expires_at>now()) THEN
    RETURN 'active';
  END IF;
  -- Expiry applies when Stripe creates a session, not when a delayed payment clears.
  DELETE FROM public.exam_checkout_refs WHERE user_id=learner AND issued_at < now()-interval '35 days';
  INSERT INTO public.exam_checkout_refs(user_id) VALUES (learner) RETURNING ref INTO token;
  RETURN token;
END; $$;
REVOKE ALL ON FUNCTION public.begin_exam_checkout() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.begin_exam_checkout() TO authenticated;

-- Atomically record the event, the latest observed charge state and any grant.
-- Never rely on delivery order. A checkout alone cannot clear a dispute.
CREATE FUNCTION public.apply_exam_payment(
  p_event text, p_type text, p_intent text, p_state text, p_order jsonb DEFAULT NULL
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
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
      amount_total,currency,status,purchased_at,expires_at)
    VALUES (learner,session_key,p_intent,(p_order->>'amount')::integer,p_order->>'currency',
      resolved,paid_at,paid_at+interval '90 days')
    ON CONFLICT(stripe_checkout_session_id) DO NOTHING;
  END IF;
  UPDATE public.exam_passes SET status=resolved,updated_at=now()
    WHERE stripe_checkout_session_id=payment.session_id AND stripe_payment_intent_id=p_intent AND status<>resolved;

  -- Rebuild the paid timeline after an out-of-order grant, refund or reversal.
  IF learner IS NOT NULL THEN
    FOR item IN SELECT id,purchased_at,expires_at FROM public.exam_passes
      WHERE user_id=learner AND status='paid' ORDER BY purchased_at,id
    LOOP
      until_at := greatest(item.purchased_at,until_at)+interval '90 days';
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
REVOKE EXECUTE ON FUNCTION public.grant_exam_pass(text,uuid,text,integer,text,timestamptz) FROM service_role;
REVOKE EXECUTE ON FUNCTION public.end_exam_pass(text,text) FROM service_role;
COMMIT;
