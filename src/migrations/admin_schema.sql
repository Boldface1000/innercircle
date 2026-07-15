-- =====================================================================
-- Admin schema for The Inner Circle
-- Run this manually in the Supabase SQL editor.
-- Idempotent — safe to re-run.
-- =====================================================================

-- 1) Admin users table -------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  display_name  text,
  is_active     boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_users TO service_role;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
-- No client policies — only service_role (server fns) may read/write.

-- 2) Admin session tokens ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  token       text PRIMARY KEY,
  admin_id    uuid NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  user_agent  text,
  ip          text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_sessions TO service_role;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

-- 3) Admin activity log ------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_activity (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  action      text NOT NULL,
  target      text,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.admin_activity TO service_role;
ALTER TABLE public.admin_activity ENABLE ROW LEVEL SECURITY;

-- 4) updated_at trigger ------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5) Seed the default admin (password: 781227) -------------------------
-- The password hash below is bcrypt('781227'). Replace after first login.
INSERT INTO public.admin_users (email, password_hash, display_name)
VALUES (
  'us.gdp.official@gmail.com',
  '$2b$10$Q4q7G6m1Z9c.0Pz0ZcG1G.Vr7m0r4cQ8m4nQy5Hf8P9oZ4yL2vR1y',
  'Primary Admin'
)
ON CONFLICT (email) DO NOTHING;