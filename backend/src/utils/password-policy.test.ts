/**
 * Tests for the server-side password policy — the authoritative enforcement
 * layer. Run with `npm test` (tsx). Excluded from the tsc build.
 */
import assert from 'node:assert/strict';
import { passwordViolations, PASSWORD_MIN_LENGTH } from './password-policy.js';
import { strongPassword } from '../schemas/auth.schema.js';
import { createUserSchema } from '../schemas/user.schema.js';

const STRONG = 'Trilok@Infra2026'; // 16 chars, upper+lower+number+symbol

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

test('accepts a strong password', () => {
  assert.deepEqual(passwordViolations(STRONG), []);
  assert.equal(strongPassword.safeParse(STRONG).success, true);
});

test('rejects passwords below the minimum length', () => {
  assert.ok(passwordViolations('Ab1@xyz').includes(`at least ${PASSWORD_MIN_LENGTH} characters`));
  assert.equal(strongPassword.safeParse('Ab1@xyz').success, false);
});

test('requires all four character classes', () => {
  assert.ok(passwordViolations('alllowercase12!').includes('an uppercase letter'));
  assert.ok(passwordViolations('ALLUPPERCASE12!').includes('a lowercase letter'));
  assert.ok(passwordViolations('NoNumbersHere!!').includes('a number'));
  assert.ok(passwordViolations('NoSymbols12345A').includes('a symbol'));
});

test('createUserSchema enforces the password policy', () => {
  assert.equal(createUserSchema.safeParse({ username: 'amit', password: 'weak' }).success, false);
  assert.equal(createUserSchema.safeParse({ username: 'amit', password: STRONG }).success, true);
});

if (failures > 0) {
  console.error(`\n${failures} password-policy test(s) failed`);
  process.exit(1);
}
console.log('\nAll password-policy tests passed');
