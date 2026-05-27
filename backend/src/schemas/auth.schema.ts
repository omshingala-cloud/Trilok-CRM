import { z } from 'zod';

/**
 * Schemas at the auth boundary.
 *
 * Login deliberately accepts username/password as strings only — no other
 * field is honored, eliminating any attempt to smuggle role/permission
 * fields into the body.
 *
 * TODO(security): Password policy is intentionally lenient for now (matches
 * the previous backend behaviour of `newPassword.length < 4`). A stronger
 * floor and proper rotation policy will be raised together when the
 * password-security milestone lands.
 */

export const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1).max(256),
  newPassword: z.string().min(4, 'Password must be at least 4 characters').max(256),
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
