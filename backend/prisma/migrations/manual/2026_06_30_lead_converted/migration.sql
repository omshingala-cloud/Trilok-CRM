-- ============================================================================
-- Lead.converted / convertedDate — persist conversion state
-- ============================================================================
--
-- WHY: The convert flow set `converted: true` on the lead, but the column
-- didn't exist (and the API sanitizer dropped it), so after the next 15s poll
-- the lead reloaded un-converted and the "Convert" button reappeared. These
-- columns persist the flag so the button stays hidden + the CONVERTED badge
-- sticks.
--
-- WHERE/WHEN: Supabase SQL Editor. Additive + IF NOT EXISTS, so safe anytime.
-- The backend deploy's `prisma db push` also adds these (additive, no data
-- loss); running this is belt-and-braces per the project convention.
-- ============================================================================

ALTER TABLE "Lead"
  ADD COLUMN IF NOT EXISTS "converted"     BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "convertedDate" TEXT;
