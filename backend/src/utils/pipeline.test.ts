/**
 * Tests for the lead→opportunity pipeline mapping (pure, no DB).
 * Run with `npm test` (tsx). Excluded from the tsc build.
 */
import assert from 'node:assert/strict';
import { isAtOrAfterSync, mapLeadStageToOpp, SYNC_FROM_STAGE } from './pipeline.js';

let failures = 0;
function test(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`  ok    ${name}`);
  } catch (err) {
    failures += 1;
    console.error(`  FAIL  ${name}\n        ${(err as Error).message}`);
  }
}

test('SYNC_FROM_STAGE is "Under Discussion"', () => {
  assert.equal(SYNC_FROM_STAGE, 'Under Discussion');
});

test('stages before the threshold do NOT sync', () => {
  ['Inquiry', 'Follow Up', 'Planning Site Visit', 'Site Visited', 'Office Visited'].forEach((s) => {
    assert.equal(isAtOrAfterSync(s), false, `${s} should not sync`);
  });
});

test('"Under Discussion" and every later stage DO sync', () => {
  ['Under Discussion', 'Quotation Shared', 'BOQ Submit', 'Hot', 'Purchase Order', 'Payment Collected'].forEach((s) => {
    assert.equal(isAtOrAfterSync(s), true, `${s} should sync`);
  });
});

test('an unknown stage does not sync (fails closed)', () => {
  assert.equal(isAtOrAfterSync('Totally Made Up'), false);
});

test('mapping hits the expected opportunity stage + probability', () => {
  assert.deepEqual(mapLeadStageToOpp('Under Discussion'), { stage: 'Qualification', prob: 10 });
  assert.deepEqual(mapLeadStageToOpp('Quotation Shared'), { stage: 'Proposal / Quotation', prob: 40 });
  assert.deepEqual(mapLeadStageToOpp('Qualified'), { stage: 'Negotiation / Review', prob: 90 });
  assert.deepEqual(mapLeadStageToOpp('Purchase Order'), { stage: 'Closed Won', prob: 100 });
  assert.deepEqual(mapLeadStageToOpp('Payment Collected'), { stage: 'Closed Won', prob: 100 });
});

test('mapping falls back to Qualification for an unmapped stage', () => {
  assert.deepEqual(mapLeadStageToOpp('Site Visited'), { stage: 'Qualification', prob: 10 });
});

if (failures > 0) {
  console.error(`\n${failures} pipeline test(s) failed`);
  process.exit(1);
}
console.log('\nAll pipeline tests passed');
