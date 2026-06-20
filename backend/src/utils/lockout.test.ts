/**
 * Unit test for the pure lockout logic.
 *
 * The backend has no test framework yet, so this runs directly via `tsx`
 * (already a devDependency) — `npm test` → `tsx src/utils/lockout.test.ts`.
 * It throws (non-zero exit) on the first failed assertion. Excluded from the
 * production `tsc` build via tsconfig.
 */
import assert from 'node:assert/strict';
import {
  MAX_FAILED_ATTEMPTS, ATTEMPT_WINDOW_MS, LOCKOUT_MS,
  isLocked, lockRemainingMin, nextFailureState,
  type LockoutState,
} from './lockout.js';

let passed = 0;
function test(name: string, fn: () => void): void {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

const now = new Date('2026-06-20T10:00:00.000Z');
const fresh: LockoutState = { failedAttempts: 0, lastFailedAt: null, lockedUntil: null };

test('not locked when lockedUntil is null', () => {
  assert.equal(isLocked(fresh, now), false);
});

test('locked while lockedUntil is in the future', () => {
  const u: LockoutState = { ...fresh, lockedUntil: new Date(now.getTime() + 60_000) };
  assert.equal(isLocked(u, now), true);
  assert.equal(lockRemainingMin(u, now), 1);
});

test('auto-unlocked once lockedUntil has passed', () => {
  const u: LockoutState = { ...fresh, lockedUntil: new Date(now.getTime() - 1) };
  assert.equal(isLocked(u, now), false);
  assert.equal(lockRemainingMin(u, now), 0);
});

test('failures 1..4 increment the counter without locking', () => {
  let state: LockoutState = fresh;
  for (let i = 1; i <= MAX_FAILED_ATTEMPTS - 1; i += 1) {
    state = nextFailureState(state, now);
    assert.equal(state.failedAttempts, i, `attempt ${i} count`);
    assert.equal(state.lockedUntil, null, `attempt ${i} not locked`);
  }
});

test('the 5th consecutive failure locks for LOCKOUT_MS and zeroes the counter', () => {
  const prior: LockoutState = { failedAttempts: MAX_FAILED_ATTEMPTS - 1, lastFailedAt: now, lockedUntil: null };
  const next = nextFailureState(prior, now);
  assert.ok(next.lockedUntil, 'lockedUntil is set');
  assert.equal(next.lockedUntil!.getTime(), now.getTime() + LOCKOUT_MS);
  assert.equal(next.failedAttempts, 0, 'counter reset at lock');
  // The very next attempt is therefore blocked (the "6th attempt").
  assert.equal(isLocked({ lockedUntil: next.lockedUntil }, now), true);
});

test('a stale streak (older than the window) restarts at 1', () => {
  const stale: LockoutState = {
    failedAttempts: MAX_FAILED_ATTEMPTS - 1,
    lastFailedAt: new Date(now.getTime() - ATTEMPT_WINDOW_MS - 1),
    lockedUntil: null,
  };
  const next = nextFailureState(stale, now);
  assert.equal(next.failedAttempts, 1, 'restarted at 1');
  assert.equal(next.lockedUntil, null, 'not locked');
});

console.log(`\nlockout: ${passed} checks passed`);
