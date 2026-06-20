-- ============================================================================
-- Login brute-force lockout — add per-account attempt tracking to "User"
-- ============================================================================
--
-- WHY: The login endpoint had only an in-memory IP rate-limiter, which resets
--      on Vercel serverless cold starts. These columns let the backend enforce
--      a durable, per-account temporary lockout (5 failures in 15 min → locked
--      for 15 min, then auto-unlock). See backend/src/utils/lockout.ts and the
--      /login handler in backend/src/routes/auth.routes.ts.
--
-- WHO RUNS THIS: An operator, in the Supabase SQL Editor, BEFORE deploying the
--                matching code. (The deploy's `prisma db push` would also add
--                these, but running the additive ALTER first keeps the code and
--                schema consistent and avoids relying on --accept-data-loss.)
--
-- SAFE: Purely additive. New columns are nullable or defaulted, so existing
--       rows are untouched. Idempotent via IF NOT EXISTS. Wrapped in a
--       transaction.
--
-- HOW: Paste the whole file into Supabase → SQL Editor → New query → Run.
-- ============================================================================

BEGIN;

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "failedAttempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "lastFailedAt"   TIMESTAMP,
  ADD COLUMN IF NOT EXISTS "lockedUntil"    TIMESTAMP;

COMMIT;

-- ============================================================================
-- AFTER RUNNING: deploy the backend. To clear a lock manually (e.g. a test
-- account), an admin can toggle it in User Management, or run:
--   UPDATE "User" SET "lockedUntil" = NULL, "failedAttempts" = 0
--    WHERE username = '<username>';
-- ============================================================================
