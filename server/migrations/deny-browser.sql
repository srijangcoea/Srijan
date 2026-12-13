BEGIN;
REVOKE ALL ON TABLE public.admins, public.registrations, public.attendance,
  public.admin_activity_log FROM PUBLIC, anon, authenticated;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS deny_browser ON public.admins;
CREATE POLICY deny_browser ON public.admins AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS deny_browser ON public.registrations;
CREATE POLICY deny_browser ON public.registrations AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS deny_browser ON public.attendance;
CREATE POLICY deny_browser ON public.attendance AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);
ALTER TABLE public.admin_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_log FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS deny_browser ON public.admin_activity_log;
CREATE POLICY deny_browser ON public.admin_activity_log AS RESTRICTIVE FOR ALL
  TO anon, authenticated USING (false) WITH CHECK (false);
DO $$
DECLARE fn regprocedure;
BEGIN
  FOREACH fn IN ARRAY ARRAY[to_regprocedure('public.is_admin()'),
    to_regprocedure('public.is_super_admin()'), to_regprocedure('public.get_admin_event()')]
  LOOP
    IF fn IS NOT NULL THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', fn);
    END IF;
  END LOOP;
END $$;
COMMIT;
