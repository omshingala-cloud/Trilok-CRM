/**
 * Pure helpers for the per-account login lockout.
 *
 * Kept completely side-effect-free (no DB, no HTTP, no clock unless passed in)
 * so the decision logic can be unit-tested in isolation. The `/login` handler
 * in `auth.routes.ts` owns the actual Prisma reads/writes; this module only
 * decides *what* the next state should be.
 *
 * Policy: up to MAX_FAILED_ATTEMPTS consecutive failures within a rolling
 * ATTEMPT_WINDOW_MS window; the next failure locks the account for LOCKOUT_MS,
 * after which it auto-unlocks. Enforced server-side so it survives Vercel
 * serverless cold starts (unlike the in-memory IP rate-limiter).
 */

/** Consecutive failures (within the window) that trigger a lock. */
export const MAX_FAILED_ATTEMPTS = 5;
/** Failures older than this don't count toward the threshold (rolling window). */
export const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
/** How long the account stays locked once the threshold is hit. */
export const LOCKOUT_MS = 15 * 60 * 1000;

/** The lockout-relevant subset of a User row. */
export interface LockoutState {
  failedAttempts: number;
  lastFailedAt: Date | null;
  lockedUntil: Date | null;
}

/** Fields written back to the User row after a failed attempt. */
export interface NextFailureState {
  failedAttempts: number;
  lastFailedAt: Date;
  lockedUntil: Date | null;
}

/** True while the account is inside an active temporary lock. */
export function isLocked(user: Pick<LockoutState, 'lockedUntil'>, now: Date = new Date()): boolean {
  return user.lockedUntil != null && user.lockedUntil.getTime() > now.getTime();
}

/** Whole minutes left on an active lock (min 1 while locked), for the message. */
export function lockRemainingMin(user: Pick<LockoutState, 'lockedUntil'>, now: Date = new Date()): number {
  if (user.lockedUntil == null) return 0;
  const ms = user.lockedUntil.getTime() - now.getTime();
  return ms <= 0 ? 0 : Math.max(1, Math.ceil(ms / 60_000));
}

/**
 * Compute the new counter/lock fields after a failed login.
 *
 * Rolling window: if the previous failure was within ATTEMPT_WINDOW_MS we
 * increment the streak, otherwise it's stale and we restart at 1. When the
 * streak reaches MAX_FAILED_ATTEMPTS we set `lockedUntil` and zero the counter
 * so the window after the lock expires starts clean.
 */
export function nextFailureState(user: LockoutState, now: Date = new Date()): NextFailureState {
  const withinWindow =
    user.lastFailedAt != null &&
    now.getTime() - user.lastFailedAt.getTime() < ATTEMPT_WINDOW_MS;
  const count = (withinWindow ? user.failedAttempts : 0) + 1;

  if (count >= MAX_FAILED_ATTEMPTS) {
    return {
      failedAttempts: 0,
      lastFailedAt: now,
      lockedUntil: new Date(now.getTime() + LOCKOUT_MS),
    };
  }
  return { failedAttempts: count, lastFailedAt: now, lockedUntil: null };
}
