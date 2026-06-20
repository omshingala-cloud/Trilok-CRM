import { z } from 'zod';
import { passwordViolations } from '../utils/password-policy.js';

/**
 * Schemas at the auth boundary.
 *
 * Login deliberately accepts username/password as strings only — no other
 * field is honored, eliminating any attempt to smuggle role/permission
 * fields into the body.
 *
 * `strongPassword` is the reusable strength policy applied to every flow
 * that SETS a password (change-password here, create-user in user.schema).
 * It mirrors the frontend `src/utils/password-policy.js`. Login is NOT
 * subject to it — existing accounts must still be able to sign in.
 */

/** Strong-password policy (>=12 chars, mixed case, number, symbol). */
export const strongPassword = z.string().superRefine((val, ctx) => {
  const violations = passwordViolations(val);
  if (violations.length > 0) {
    ctx.addIssue({ code: 'custom', message: `Password needs ${violations.join(', ')}.` });
  }
});

export const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1).max(256),
  newPassword: strongPassword,
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
