import { z } from 'zod';

/**
 * Schemas at the auth boundary.
 *
 * Login deliberately accepts username/password as strings only — no other
 * field is honored, eliminating any attempt to smuggle role/permission
 * fields into the body. Change-password enforces a minimum length of 12
 * characters, up from the previous 4-character floor which was below any
 * modern guidance (NIST SP 800-63B § 5.1.1.2 recommends ≥ 8; 12 is safer
 * for a CRM that holds customer PII and order values in lakhs/crores).
 */

export const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
});
export type LoginInput = z.infer<typeof loginSchema>;

const STRONG_PASSWORD = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(256);

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1).max(256),
  newPassword: STRONG_PASSWORD,
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
