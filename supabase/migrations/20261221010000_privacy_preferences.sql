-- Historical rows stay unversioned. Never invent evidence of prior consent.
BEGIN;
ALTER TABLE public.app_waitlist ADD COLUMN consent_text_version text
  CHECK (consent_text_version IS NULL OR consent_text_version = 'app-launch-2026-12-20');
ALTER TABLE public.pro_waitlist ADD COLUMN consent_text_version text
  CHECK (consent_text_version IS NULL OR consent_text_version = 'feature-interest-2026-12-20');
ALTER TABLE public.profiles ADD COLUMN email_choice_at timestamptz,
  ADD COLUMN email_choice_version text;

-- Keep account-news preferences distinct from launch and Atlas requests.
CREATE FUNCTION public.record_email_choice() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP='INSERT' THEN
    NEW.email_choice_at := NULL;
    NEW.email_choice_version := NULL;
    IF NOT NEW.email_update_opt_in THEN RETURN NEW; END IF;
  ELSIF OLD.email_update_opt_in IS NOT DISTINCT FROM NEW.email_update_opt_in THEN
    NEW.email_choice_at := OLD.email_choice_at;
    NEW.email_choice_version := OLD.email_choice_version;
    RETURN NEW;
  END IF;
  NEW.email_choice_at := clock_timestamp();
  NEW.email_choice_version := 'account-news-2026-12-20';
  RETURN NEW;
END; $$;
CREATE TRIGGER record_email_choice BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.record_email_choice();

-- Account deletion already cascades study data. The app list previously kept
-- an orphan email via ON DELETE SET NULL. Remove linked entries first.
-- Only Auth's verified address can also identify an independent guest signup.
CREATE FUNCTION public.cleanup_learner_lists() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE addr text := lower(trim(OLD.email));
BEGIN
  DELETE FROM public.app_waitlist WHERE user_id=OLD.id;
  IF OLD.email_confirmed_at IS NOT NULL AND addr IS NOT NULL AND addr<>'' THEN
    DELETE FROM public.app_waitlist WHERE email=addr AND user_id IS NULL;
    DELETE FROM public.email_signups WHERE email=addr;
    DELETE FROM public.pro_waitlist WHERE email=addr;
  END IF;
  RETURN OLD;
END; $$;
REVOKE ALL ON FUNCTION public.cleanup_learner_lists() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.record_email_choice() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER cleanup_learner_lists BEFORE DELETE ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.cleanup_learner_lists();
COMMIT;
