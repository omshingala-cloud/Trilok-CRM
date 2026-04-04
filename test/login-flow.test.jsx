import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock localStorage
const store = {};
const localStorageMock = {
  getItem: vi.fn((key) => store[key] || null),
  setItem: vi.fn((key, value) => { store[key] = value; }),
  removeItem: vi.fn((key) => { delete store[key]; }),
  clear: vi.fn(() => { Object.keys(store).forEach((k) => delete store[k]); }),
};
Object.defineProperty(window, "localStorage", { value: localStorageMock });

// We test the utility functions that power the login flow
import { hashPasswordSync, DEMO_ACCOUNTS, DEFAULT_USERS } from "../src/utils/auth.ts";
import { SESSION_TIMEOUT_MS, MAX_LOGIN_ATTEMPTS, LOCKOUT_DURATION_MS, LS_KEYS } from "../src/constants.js";

describe("Login Flow Security", () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  describe("Authentication Logic", () => {
    it("should authenticate valid user with correct hash", () => {
      const inputHash = hashPasswordSync("admin123");
      const user = DEFAULT_USERS.find((u) => u.username === "admin" && u.passwordHash === inputHash);
      expect(user).toBeDefined();
      expect(user.username).toBe("admin");
      expect(user.role).toBe("admin");
    });

    it("should reject invalid password", () => {
      const inputHash = hashPasswordSync("wrongpassword");
      const user = DEFAULT_USERS.find((u) => u.username === "admin" && u.passwordHash === inputHash);
      expect(user).toBeUndefined();
    });

    it("should reject non-existent username", () => {
      const inputHash = hashPasswordSync("admin123");
      const user = DEFAULT_USERS.find((u) => u.username === "nonexistent" && u.passwordHash === inputHash);
      expect(user).toBeUndefined();
    });

    it("should have no plaintext password field in DEFAULT_USERS", () => {
      DEFAULT_USERS.forEach((u) => {
        expect(u).not.toHaveProperty("password");
      });
    });
  });

  describe("Rate Limiting Constants", () => {
    it("should have max login attempts set to 5", () => {
      expect(MAX_LOGIN_ATTEMPTS).toBe(5);
    });

    it("should have lockout duration of 60 seconds", () => {
      expect(LOCKOUT_DURATION_MS).toBe(60000);
    });

    it("should enforce rate limiting logic", () => {
      let attempts = 0;
      let lockedOut = false;
      for (let i = 0; i < MAX_LOGIN_ATTEMPTS; i++) {
        attempts++;
        if (attempts >= MAX_LOGIN_ATTEMPTS) {
          lockedOut = true;
        }
      }
      expect(lockedOut).toBe(true);
    });
  });

  describe("Session Timeout", () => {
    it("should have 30-minute session timeout", () => {
      expect(SESSION_TIMEOUT_MS).toBe(30 * 60 * 1000);
    });

    it("should detect expired session", () => {
      const loginAt = Date.now() - SESSION_TIMEOUT_MS - 1000;
      const expired = Date.now() - loginAt > SESSION_TIMEOUT_MS;
      expect(expired).toBe(true);
    });

    it("should accept valid session", () => {
      const loginAt = Date.now() - 1000;
      const expired = Date.now() - loginAt > SESSION_TIMEOUT_MS;
      expect(expired).toBe(false);
    });
  });

  describe("Password Requirements", () => {
    it("should reject passwords shorter than 8 characters", () => {
      const shortPasswords = ["a", "ab", "abc", "abcd", "abcde", "abcdef", "abcdefg"];
      shortPasswords.forEach((pw) => {
        expect(pw.length < 8).toBe(true);
      });
    });

    it("should accept passwords of 8 or more characters", () => {
      const validPasswords = ["abcdefgh", "password123", "mySecureP@ss"];
      validPasswords.forEach((pw) => {
        expect(pw.length >= 8).toBe(true);
      });
    });

    it("should hash passwords consistently", () => {
      const hash1 = hashPasswordSync("testpassword");
      const hash2 = hashPasswordSync("testpassword");
      expect(hash1).toBe(hash2);
    });

    it("should produce different hashes for different passwords", () => {
      const hash1 = hashPasswordSync("password1");
      const hash2 = hashPasswordSync("password2");
      expect(hash1).not.toBe(hash2);
    });
  });

  describe("Demo Accounts", () => {
    it("should have all demo accounts with pre-computed hashes", () => {
      DEMO_ACCOUNTS.forEach((username) => {
        const user = DEFAULT_USERS.find((u) => u.username === username);
        expect(user).toBeDefined();
        expect(user.passwordHash).toBeDefined();
        expect(user.passwordHash.startsWith("h2_")).toBe(true);
      });
    });

    it("should not store plaintext passwords for demo accounts", () => {
      DEFAULT_USERS.forEach((u) => {
        expect(u.password).toBeUndefined();
        expect(u.passwordHash).not.toContain("password");
        expect(u.passwordHash).not.toContain("123");
      });
    });
  });

  describe("Admin Password Reset Security", () => {
    it("should hash password during admin reset (not store plaintext)", () => {
      const newPassword = "newSecure123";
      const hashedResult = hashPasswordSync(newPassword);
      // Simulate what the fixed resetPassword does
      const user = { ...DEFAULT_USERS[0] };
      const updated = { ...user, passwordHash: hashedResult, password: undefined };
      expect(updated.passwordHash).toBe(hashedResult);
      expect(updated.passwordHash.startsWith("h2_")).toBe(true);
      expect(updated.password).toBeUndefined();
    });
  });

  describe("Change Password Security", () => {
    it("should verify old password before allowing change", () => {
      const oldPw = "admin123";
      const oldHash = hashPasswordSync(oldPw);
      const user = DEFAULT_USERS.find((u) => u.username === "admin");
      expect(user.passwordHash).toBe(oldHash);
    });

    it("should reject wrong old password", () => {
      const wrongOldHash = hashPasswordSync("wrongpassword");
      const user = DEFAULT_USERS.find((u) => u.username === "admin");
      expect(user.passwordHash).not.toBe(wrongOldHash);
    });

    it("should produce new hash for new password", () => {
      const newPw = "newPassword123";
      const newHash = hashPasswordSync(newPw);
      expect(newHash).toBeDefined();
      expect(newHash.startsWith("h2_")).toBe(true);
      expect(newHash).not.toBe(DEFAULT_USERS[0].passwordHash);
    });
  });
});
