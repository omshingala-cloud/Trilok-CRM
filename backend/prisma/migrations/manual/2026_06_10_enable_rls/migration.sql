-- ============================================================================
-- Security Remediation — Enable Row-Level Security (RLS) on all public tables
-- ============================================================================
--
-- WHY THIS EXISTS:
--   Supabase flagged `rls_disabled_in_public` (CRITICAL). Every table Prisma
--   created lives in the `public` schema with RLS DISABLED. Supabase auto-
--   exposes the `public` schema through its PostgREST Data API, so anyone
--   holding the project's `anon` key could read / insert / update / delete
--   every row by calling
--       https://<project-ref>.supabase.co/rest/v1/<Table>
--   directly — completely bypassing the Express backend and its JWT auth.
--
-- WHY IT'S SAFE FOR THIS APP (the backend keeps working):
--   The CRM never uses the Supabase client or its Data API. ALL database
--   access is Prisma, connecting as the `postgres` role — which OWNS these
--   tables (it created them via `prisma migrate`). In Postgres, the table
--   owner BYPASSES RLS, and Supabase's `service_role` has BYPASSRLS too.
--   So "RLS enabled + zero policies" means:
--       • anon / authenticated (the public API roles) → denied everything
--       • postgres (the backend) / service_role         → unchanged, full access
--   Nothing in the application code changes.
--
-- WHO RUNS THIS: An operator. NOT auto-applied by Prisma (manual migration).
-- WHEN:          ASAP — this is an open, internet-reachable data-exposure hole.
-- WHERE:         Supabase SQL Editor (Project → SQL Editor → New query).
-- HOW:           Paste this entire file, RUN. It is wrapped in BEGIN/COMMIT,
--                so if any statement fails the whole thing rolls back and the
--                database is left exactly as it was.
--
-- WHAT IT DOES:
--   1. Enables RLS on each of the 16 application tables (one ALTER per Prisma
--      model in schema.prisma). `IF EXISTS` so a renamed/absent table is
--      skipped rather than aborting the security fix.
--   2. Sweeps the whole `public` schema and enables RLS on anything still
--      unprotected — Prisma's own `_prisma_migrations` bookkeeping table, plus
--      any table added by a future migration. This makes the file safe to
--      re-run after the schema grows.
--   3. Verifies that ZERO tables in `public` are left without RLS; if any
--      remain it RAISEs and the transaction rolls back.
--
-- DELIBERATELY ADDS NO POLICIES:
--   "RLS on, no policy" == deny-all to the API roles, which is precisely what
--   an API-only backend wants. If you ever start using the Supabase client
--   directly from the browser, that is when you would add scoped policies.
--
-- OPTIONAL EXTRA HARDENING (Dashboard, not SQL — do it if you like):
--   Settings → API → Data API → disable it (or set "Exposed schemas" to none).
--   The app doesn't use the Data API at all, so turning it off removes the
--   attack surface entirely. RLS already closes the hole; this is belt-and-
--   suspenders.
-- ============================================================================

BEGIN;

-- 1) Application tables — one per Prisma model in schema.prisma ──────────────
ALTER TABLE IF EXISTS public."User"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Permission"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Lead"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."LeadProduct"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Task"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Product"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Quotation"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."QuotationItem"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Payment"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."Dispatch"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."SalesTeamMember"  ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."CompanyProfile"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."NotificationPref" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."LeadStage"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."ActivityLog"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public."AiAgentConfig"    ENABLE ROW LEVEL SECURITY;

-- 2) Safety-net sweep: catch every other base table in `public`
--    (e.g. `_prisma_migrations`, or any table a future migration adds).
--    `%I` quotes each identifier correctly. Idempotent — only touches tables
--    whose RLS is currently off.
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT tablename
      FROM pg_tables
     WHERE schemaname = 'public'
       AND rowsecurity = false
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.tablename);
    RAISE NOTICE 'Enabled RLS on public.%', r.tablename;
  END LOOP;
END $$;

-- 3) Verify: no table in `public` may be left without RLS ────────────────────
DO $$
DECLARE
  unprotected INT;
  names       TEXT;
BEGIN
  SELECT COUNT(*), string_agg(tablename, ', ' ORDER BY tablename)
    INTO unprotected, names
    FROM pg_tables
   WHERE schemaname = 'public'
     AND rowsecurity = false;

  IF unprotected > 0 THEN
    RAISE EXCEPTION 'RLS still disabled on % public table(s): % — rolling back.',
      unprotected, names;
  END IF;

  RAISE NOTICE 'OK — RLS is enabled on every table in the public schema.';
END $$;

COMMIT;

-- ============================================================================
-- AFTER RUNNING:
--   • Re-run the Security Advisor (Dashboard → Advisors → Security). The
--     `rls_disabled_in_public` errors should be gone, and the warning email
--     stops on the next scan.
--   • Smoke-test the app: log in, open Leads / Quotations / Payments — data
--     still loads, because the backend connects as the table owner and
--     bypasses RLS.
--   • If (and only if) the app suddenly returns empty lists or 500s after
--     this, it would mean the backend's DATABASE_URL connects as a NON-owner,
--     non-BYPASSRLS role — unusual for a Supabase + Prisma setup. The fix in
--     that narrow case is to grant that role BYPASSRLS, NOT to disable RLS:
--         ALTER ROLE "<role>" BYPASSRLS;   -- run as a superuser
-- ============================================================================
