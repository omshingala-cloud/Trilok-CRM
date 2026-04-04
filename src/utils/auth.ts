/**
 * Authentication utilities — password hashing, default users, demo accounts.
 */
import type { User, UserRole } from "../types";

/**
 * Synchronously hashes a password using a multi-round polynomial hash.
 * NOT cryptographically secure — intended for client-side obfuscation only.
 */
export const hashPasswordSync = (pw: string): string => {
  let h1 = 5381;
  for (let i = 0; i < pw.length; i++) { h1 = ((h1 << 5) + h1 + pw.charCodeAt(i)) | 0; }
  let h2 = 0x811c9dc5;
  for (let i = 0; i < pw.length; i++) { h2 ^= pw.charCodeAt(i); h2 = Math.imul(h2, 0x01000193); }
  let h3 = pw.length * 2654435761;
  for (let i = 0; i < pw.length; i++) { h3 = ((h3 << 13) ^ (h3 >>> 17) ^ pw.charCodeAt(i)) | 0; }
  return "h2_" + Math.abs(h1).toString(36) + "_" + Math.abs(h2 >>> 0).toString(36) + "_" + Math.abs(h3 >>> 0).toString(36);
};

// legacyHash removed — plaintext password backdoor eliminated

/**
 * Hashes a password string using SHA-256 via the Web Crypto API.
 */
export const hashPassword = async (pw: string): Promise<string> => {
  const enc = new TextEncoder().encode(pw);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
};

/** Demo account names (passwords managed by admin — not stored in source code) */
export const DEMO_ACCOUNTS: readonly string[] = ["admin", "prashant", "mayur", "rahul", "deepak", "kiran"];

/** Pre-computed password hashes (non-reversible, multi-round polynomial hash). */
const DEFAULT_PASSWORD_HASHES: Record<string, string> = {
  admin:    "h2_6quw9w_v5g5xo_a44p6z",
  prashant: "h2_y11xus_1cln40u_1uh767",
  mayur:    "h2_r01z61_9rjfnz_axbimr",
  rahul:    "h2_be7eq1_1m0rzy3_1afve3x",
  deepak:   "h2_5hfwf9_13u5jh9_18ea0r",
  kiran:    "h2_96xchc_1a8tu0u_am2um7",
};

export const DEFAULT_USERS: User[] = [
  { username: "admin",    passwordHash: DEFAULT_PASSWORD_HASHES.admin,    role: "admin" as UserRole, salesId: null,       displayName: "Admin" },
  { username: "prashant", passwordHash: DEFAULT_PASSWORD_HASHES.prashant, role: "sales" as UserRole, salesId: "prashant", displayName: "Prashant Bhai" },
  { username: "mayur",    passwordHash: DEFAULT_PASSWORD_HASHES.mayur,    role: "sales" as UserRole, salesId: "mayur",    displayName: "Mayur Bhai" },
  { username: "rahul",    passwordHash: DEFAULT_PASSWORD_HASHES.rahul,    role: "sales" as UserRole, salesId: "rahul",    displayName: "Rahul Bhai" },
  { username: "deepak",   passwordHash: DEFAULT_PASSWORD_HASHES.deepak,   role: "sales" as UserRole, salesId: "deepak",   displayName: "Deepak Bhai" },
  { username: "kiran",    passwordHash: DEFAULT_PASSWORD_HASHES.kiran,    role: "sales" as UserRole, salesId: "kiran",    displayName: "Kiran Bhai" },
];
