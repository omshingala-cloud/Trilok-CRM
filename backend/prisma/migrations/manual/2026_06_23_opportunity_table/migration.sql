-- ============================================================================
-- Opportunity table — backend-backed sales pipeline
-- ============================================================================
--
-- WHY: Opportunities were localStorage-only. This adds a real table so the
-- pipeline is shared/durable and can be auto-synced from Lead stage changes
-- (see backend/src/utils/pipeline.ts + leads.routes.ts).
--
-- WHO/WHEN/WHERE: An operator, in the Supabase SQL Editor, BEFORE (or instead
-- of relying on) the deploy. The deploy's `prisma db push` would also create
-- this additive table — BUT a table created by db push lands with RLS
-- DISABLED, which re-triggers the `rls_disabled_in_public` advisor. Running
-- this script enables RLS in the same step. (Per the project convention, the
-- user runs prod SQL themselves — see the 2026_06_10_enable_rls migration.)
--
-- SAFE: additive only; wrapped in BEGIN/COMMIT. `gen_random_uuid()` is from
-- pgcrypto (enabled on Supabase by default).
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS "Opportunity" (
  "id"             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"           TEXT             NOT NULL DEFAULT '',
  "company"        TEXT             NOT NULL DEFAULT '',
  "contact"        TEXT             NOT NULL DEFAULT '',
  "phone"          TEXT             NOT NULL DEFAULT '',
  "email"          TEXT             NOT NULL DEFAULT '',
  "amount"         DOUBLE PRECISION NOT NULL DEFAULT 0,
  "stage"          TEXT             NOT NULL DEFAULT 'Qualification',
  "probability"    INTEGER          NOT NULL DEFAULT 0,
  "weightedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "assignedTo"     TEXT             NOT NULL DEFAULT '',
  "expectedClose"  TEXT             NOT NULL DEFAULT '',
  "source"         TEXT             NOT NULL DEFAULT '',
  "notes"          TEXT             NOT NULL DEFAULT '',
  "organizationId" TEXT,
  "contactId"      TEXT,
  "createdDate"    TEXT             NOT NULL DEFAULT '',
  "updatedDate"    TEXT             NOT NULL DEFAULT '',
  "leadId"         UUID
);

-- One opportunity per lead (NULLs allowed for manually-created opps).
CREATE UNIQUE INDEX IF NOT EXISTS "Opportunity_leadId_key" ON "Opportunity" ("leadId");

-- Deleting a lead removes its auto-synced opportunity (full-mirror).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Opportunity_leadId_fkey'
  ) THEN
    ALTER TABLE "Opportunity"
      ADD CONSTRAINT "Opportunity_leadId_fkey"
      FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE;
  END IF;
END $$;

-- RLS: this app reaches Postgres only via Prisma as the table owner (which
-- bypasses RLS); enabling it with no policy denies the public anon API, same
-- as every other table (see 2026_06_10_enable_rls).
ALTER TABLE "Opportunity" ENABLE ROW LEVEL SECURITY;

COMMIT;

-- AFTER RUNNING: re-run Advisors → Security (should stay clean), and confirm
-- GET /api/opportunities returns [] (empty, not a 500).
