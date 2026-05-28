-- ============================================================================
-- Phase 3 — ID Strategy Migration: INT4 → UUID
-- ============================================================================
--
-- WHO RUNS THIS: An operator. NOT auto-applied by Prisma.
-- WHEN:          BEFORE merging the Phase 3 code PR. The new code expects
--                Lead/Task/Dispatch ids to be UUIDs and will fail against
--                the legacy INT4 schema.
-- WHERE:         Supabase SQL Editor (Project → SQL → New query).
-- HOW:           Copy the entire contents of this file, paste, RUN.
--                The whole thing is wrapped in BEGIN/COMMIT — if any step
--                fails the database rolls back to the pre-migration state.
--
-- WHAT IT DOES:
--   • Lead.id              INT4 → UUID  (was autoincrement, now client/server cuid)
--   • Task.id              INT4 → UUID
--   • Dispatch.id          INT4 → UUID
--   • LeadProduct.leadId   INT4 → UUID  (foreign key to Lead.id)
--   • Dispatch.leadId      INT4 → UUID  (foreign key to Lead.id)
--
-- DATA PRESERVATION:
--   For each existing row, Postgres's `gen_random_uuid()` generates a new
--   UUID. Foreign key columns are then backfilled by JOINing on the OLD
--   integer ids before those columns are dropped, so the relationships are
--   preserved exactly. No row is created or deleted by this migration.
--
-- ROLLBACK:
--   If the migration fails mid-flight the BEGIN/COMMIT will roll back.
--   If you discover a problem AFTER COMMIT, restore from your Supabase
--   point-in-time backup — the migration is destructive of the old INT
--   columns so a code-only rollback is not enough.
--
-- BEFORE RUNNING:
--   1. Take a Supabase backup (Project → Database → Backups → Create).
--   2. Stop traffic to the API (or accept that any in-flight writes during
--      the migration will fail; the migration is short — seconds).
--   3. Confirm `gen_random_uuid()` is available (it's in the `pgcrypto`
--      extension which Supabase enables by default).
-- ============================================================================

BEGIN;

-- ── Lead.id: INT → UUID ────────────────────────────────────────────────────
-- 1. Add a new UUID column with a default; Postgres auto-fills it for
--    every existing row.
ALTER TABLE "Lead"
  ADD COLUMN "new_id" UUID NOT NULL DEFAULT gen_random_uuid();

-- ── LeadProduct.leadId: INT FK → UUID FK ──────────────────────────────────
-- 2. Add the new FK column (nullable for now; we'll populate it next).
ALTER TABLE "LeadProduct"
  ADD COLUMN "new_leadId" UUID;

-- 3. Backfill: join LeadProduct → Lead on the old integer id, copy the
--    Lead's freshly-generated new_id.
UPDATE "LeadProduct" lp
   SET "new_leadId" = l."new_id"
  FROM "Lead" l
 WHERE lp."leadId" = l."id";

-- 4. Now that every row is populated, lock the column down.
ALTER TABLE "LeadProduct"
  ALTER COLUMN "new_leadId" SET NOT NULL;

-- ── Dispatch.leadId: INT FK → UUID FK ─────────────────────────────────────
-- 5. Same dance for Dispatch.leadId.
ALTER TABLE "Dispatch"
  ADD COLUMN "new_leadId" UUID;

UPDATE "Dispatch" d
   SET "new_leadId" = l."new_id"
  FROM "Lead" l
 WHERE d."leadId" = l."id";

ALTER TABLE "Dispatch"
  ALTER COLUMN "new_leadId" SET NOT NULL;

-- ── Drop the old FK constraints + INT columns ─────────────────────────────
-- 6. Old constraints reference the old `leadId` column; drop them first
--    so we can drop the columns themselves.
ALTER TABLE "LeadProduct" DROP CONSTRAINT IF EXISTS "LeadProduct_leadId_fkey";
ALTER TABLE "Dispatch"    DROP CONSTRAINT IF EXISTS "Dispatch_leadId_fkey";

-- 7. Drop the old primary-key constraint on Lead.id so the column can go.
ALTER TABLE "Lead" DROP CONSTRAINT IF EXISTS "Lead_pkey";

-- 8. Drop the old integer columns.
ALTER TABLE "Lead"        DROP COLUMN "id";
ALTER TABLE "LeadProduct" DROP COLUMN "leadId";
ALTER TABLE "Dispatch"    DROP COLUMN "leadId";

-- 9. Promote the new columns to take the old names.
ALTER TABLE "Lead"        RENAME COLUMN "new_id"     TO "id";
ALTER TABLE "LeadProduct" RENAME COLUMN "new_leadId" TO "leadId";
ALTER TABLE "Dispatch"    RENAME COLUMN "new_leadId" TO "leadId";

-- 10. Reapply the primary-key + foreign-key constraints, now on UUID columns.
ALTER TABLE "Lead" ADD PRIMARY KEY ("id");

ALTER TABLE "LeadProduct"
  ADD CONSTRAINT "LeadProduct_leadId_fkey"
  FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE;

ALTER TABLE "Dispatch"
  ADD CONSTRAINT "Dispatch_leadId_fkey"
  FOREIGN KEY ("leadId") REFERENCES "Lead"("id");

-- ── Task.id: INT → UUID ────────────────────────────────────────────────────
-- No foreign keys reference Task.id, so this one is straightforward.
ALTER TABLE "Task"
  ADD COLUMN "new_id" UUID NOT NULL DEFAULT gen_random_uuid();

ALTER TABLE "Task" DROP CONSTRAINT IF EXISTS "Task_pkey";
ALTER TABLE "Task" DROP COLUMN "id";
ALTER TABLE "Task" RENAME COLUMN "new_id" TO "id";
ALTER TABLE "Task" ADD PRIMARY KEY ("id");

-- ── Dispatch.id: INT → UUID ────────────────────────────────────────────────
-- No foreign keys reference Dispatch.id either.
ALTER TABLE "Dispatch"
  ADD COLUMN "new_id" UUID NOT NULL DEFAULT gen_random_uuid();

ALTER TABLE "Dispatch" DROP CONSTRAINT IF EXISTS "Dispatch_pkey";
ALTER TABLE "Dispatch" DROP COLUMN "id";
ALTER TABLE "Dispatch" RENAME COLUMN "new_id" TO "id";
ALTER TABLE "Dispatch" ADD PRIMARY KEY ("id");

-- ── Sanity check (will raise NOTICE messages in the SQL editor) ───────────
DO $$
DECLARE
  lead_count       INT;
  leadproduct_count INT;
  task_count       INT;
  dispatch_count   INT;
  orphan_lp        INT;
  orphan_d         INT;
BEGIN
  SELECT COUNT(*) INTO lead_count        FROM "Lead";
  SELECT COUNT(*) INTO leadproduct_count FROM "LeadProduct";
  SELECT COUNT(*) INTO task_count        FROM "Task";
  SELECT COUNT(*) INTO dispatch_count    FROM "Dispatch";

  SELECT COUNT(*) INTO orphan_lp
    FROM "LeadProduct" lp
    LEFT JOIN "Lead" l ON l."id" = lp."leadId"
    WHERE l."id" IS NULL;

  SELECT COUNT(*) INTO orphan_d
    FROM "Dispatch" d
    LEFT JOIN "Lead" l ON l."id" = d."leadId"
    WHERE l."id" IS NULL;

  RAISE NOTICE 'Migration complete:';
  RAISE NOTICE '  Lead rows: %', lead_count;
  RAISE NOTICE '  LeadProduct rows: % (orphaned FKs: %)', leadproduct_count, orphan_lp;
  RAISE NOTICE '  Task rows: %', task_count;
  RAISE NOTICE '  Dispatch rows: % (orphaned FKs: %)', dispatch_count, orphan_d;

  IF orphan_lp > 0 OR orphan_d > 0 THEN
    RAISE EXCEPTION 'Orphaned foreign keys detected — rolling back. Check pre-migration data integrity.';
  END IF;
END $$;

COMMIT;

-- ============================================================================
-- DONE. Now you can safely merge the Phase 3 PR — the application code
-- expects this schema state.
-- ============================================================================
