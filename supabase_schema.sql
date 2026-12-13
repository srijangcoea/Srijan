-- ============================================================================
-- SRIJAN 2026 — SUPABASE POSTGRESQL PRODUCTION DATABASE SCHEMA
-- Includes Tables, Constraints, Indexes, and Strict Row-Level Security (RLS)
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 2. TABLE DEFINITIONS
-- ============================================================================

-- A. ADMINS TABLE (Role-Based Access Control)
-- Links directly to Supabase Auth users (auth.users)
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    user_id TEXT UNIQUE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'coordinator')),
    assigned_event_code TEXT CHECK (assigned_event_code IN ('HACK', 'EXPO', 'CAD', 'BRG', 'CIRCUIT', 'PCB', 'KBC', 'ADMAD') OR assigned_event_code IS NULL),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- B. REGISTRATIONS TABLE
CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id VARCHAR(50) UNIQUE NOT NULL,
    event_code VARCHAR(20) NOT NULL CHECK (event_code IN ('HACK', 'EXPO', 'CAD', 'BRG', 'CIRCUIT', 'PCB', 'KBC', 'ADMAD')),
    team_name VARCHAR(120),
    team_size INT DEFAULT 1 CHECK (team_size >= 1),
    leader JSONB NOT NULL,
    -- Structure of leader JSONB:
    -- {
    --   "name": "Jane Doe",
    --   "email": "jane@example.com",
    --   "mobile": "9876543210",
    --   "department": "CSE",
    --   "year": "3rd",
    --   "college_id": "GCOEA2023001"
    -- }
    members JSONB DEFAULT '[]'::jsonb,
    -- Array of members: [ { "name": "...", "email": "...", "mobile": "..." } ]
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled', 'attended')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- C. ATTENDANCE TABLE
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id VARCHAR(50) NOT NULL REFERENCES public.registrations(registration_id) ON DELETE CASCADE,
    present BOOLEAN DEFAULT false NOT NULL,
    marked_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    marked_by UUID REFERENCES public.admins(id) ON DELETE SET NULL
);

-- D. ADMIN ACTIVITY LOG TABLE (Audit Trail)
CREATE TABLE IF NOT EXISTS public.admin_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    registration_id VARCHAR(50),
    details TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================================================
-- 3. HIGH PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_registrations_event_code ON public.registrations(event_code);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON public.registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_reg_id ON public.registrations(registration_id);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_reg_id ON public.attendance(registration_id);
CREATE INDEX IF NOT EXISTS idx_activity_admin_id ON public.admin_activity_log(admin_id);
CREATE INDEX IF NOT EXISTS idx_activity_created_at ON public.admin_activity_log(created_at DESC);

-- ============================================================================
-- 4. SECURITY & ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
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
