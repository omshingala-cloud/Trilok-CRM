/**
 * Password-strength policy — single source of truth for every flow that
 * SETS a password (change-password, admin create-user). It is deliberately
 * NOT applied at login: existing accounts must still be able to sign in with
 * whatever password they already have.
 *
 * Mirror of `src/utils/password-policy.js` (frontend) — the two must stay in
 * sync so the client and server agree on what "strong" means.
 *
 * Policy: at least 12 characters, with a lowercase letter, an uppercase
 * letter, a number, and a symbol. Bump PASSWORD_MIN_LENGTH to 16/20 for a
 * stricter floor.
 */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

/** One-line description of the policy, for API messages / docs. */
export const PASSWORD_RULE_TEXT =
  `At least ${PASSWORD_MIN_LENGTH} characters with an uppercase letter, a lowercase letter, a number, and a symbol.`;

/**
 * List the unmet requirements as human-readable phrases. An empty array
 * means the password satisfies the policy.
 */
export function passwordViolations(pw: string): string[] {
  const s = typeof pw === 'string' ? pw : '';
  const v: string[] = [];
  if (s.length < PASSWORD_MIN_LENGTH) v.push(`at least ${PASSWORD_MIN_LENGTH} characters`);
  if (s.length > PASSWORD_MAX_LENGTH) v.push(`no more than ${PASSWORD_MAX_LENGTH} characters`);
  if (!/[a-z]/.test(s)) v.push('a lowercase letter');
  if (!/[A-Z]/.test(s)) v.push('an uppercase letter');
  if (!/[0-9]/.test(s)) v.push('a number');
  if (!/[^A-Za-z0-9]/.test(s)) v.push('a symbol');
  return v;
}
