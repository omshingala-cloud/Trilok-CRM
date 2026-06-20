/**
 * Tests for the shared frontend password policy (src/utils/password-policy.js).
 * Mirrors the backend policy test — if these drift, the client and server
 * disagree on what "strong" means.
 */
import { describe, it, expect } from "vitest";
import {
  validatePassword, passwordViolations, PASSWORD_MIN_LENGTH,
} from "../src/utils/password-policy.js";

const STRONG = "Trilok@Infra2026"; // 16 chars, upper+lower+number+symbol

describe("password policy", () => {
  it("accepts a strong password", () => {
    expect(validatePassword(STRONG)).toBeNull();
    expect(passwordViolations(STRONG)).toEqual([]);
  });

  it("rejects passwords below the minimum length", () => {
    const err = validatePassword("Ab1@xyz"); // 7 chars
    expect(err).toBeTruthy();
    expect(err).toContain(`at least ${PASSWORD_MIN_LENGTH} characters`);
  });

  it("requires each of the four character classes", () => {
    expect(passwordViolations("alllowercase12!")).toContain("an uppercase letter");
    expect(passwordViolations("ALLUPPERCASE12!")).toContain("a lowercase letter");
    expect(passwordViolations("NoNumbersHere!!")).toContain("a number");
    expect(passwordViolations("NoSymbols12345A")).toContain("a symbol");
  });

  it("lists every unmet requirement at once", () => {
    const v = passwordViolations("aaaa"); // short + no upper + no number + no symbol
    expect(v).toContain(`at least ${PASSWORD_MIN_LENGTH} characters`);
    expect(v).toContain("an uppercase letter");
    expect(v).toContain("a number");
    expect(v).toContain("a symbol");
  });

  it("fails closed for non-string input", () => {
    expect(validatePassword(undefined)).toBeTruthy();
    expect(validatePassword(null)).toBeTruthy();
  });
});
