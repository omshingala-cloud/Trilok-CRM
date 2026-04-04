import { describe, it, expect, beforeEach } from 'vitest';
import { hashPasswordSync, DEFAULT_USERS, DEMO_ACCOUNTS } from '../src/utils/auth';
import { lsGet, lsSet } from '../src/utils/storage';

describe('Auth Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Password verification flow', () => {
    it('default user hashes match hashPasswordSync output', () => {
      // admin's stored hash should match hashing "admin123"
      const admin = DEFAULT_USERS.find(u => u.username === 'admin');
      expect(admin.passwordHash).toBe(hashPasswordSync('admin123'));
    });

    it('all default users have valid hashes', () => {
      const passwords = {
        admin: 'admin123',
        prashant: 'prashant123',
        mayur: 'mayur123',
        rahul: 'rahul123',
        deepak: 'deepak123',
        kiran: 'kiran123',
      };
      DEFAULT_USERS.forEach(user => {
        const expected = hashPasswordSync(passwords[user.username]);
        expect(user.passwordHash).toBe(expected);
      });
    });

    it('wrong password produces different hash', () => {
      const admin = DEFAULT_USERS.find(u => u.username === 'admin');
      expect(hashPasswordSync('wrongpassword')).not.toBe(admin.passwordHash);
    });
  });

  // Legacy hash migration tests removed — backdoor eliminated

  describe('Session management', () => {
    it('stores and retrieves session with loginAt timestamp', () => {
      const session = {
        username: 'admin',
        role: 'admin',
        salesId: null,
        displayName: 'Admin',
        loginAt: Date.now(),
      };
      lsSet('trilok_session', session);

      const retrieved = lsGet('trilok_session', null);
      expect(retrieved).toEqual(session);
      expect(retrieved.loginAt).toBeGreaterThan(0);
    });

    it('session timeout detection works', () => {
      const thirtyOneMinutesAgo = Date.now() - (31 * 60 * 1000);
      const session = {
        username: 'admin',
        loginAt: thirtyOneMinutesAgo,
      };
      lsSet('trilok_session', session);

      const retrieved = lsGet('trilok_session', null);
      const TIMEOUT = 30 * 60 * 1000;
      const isExpired = Date.now() - retrieved.loginAt > TIMEOUT;
      expect(isExpired).toBe(true);
    });

    it('recent session is not expired', () => {
      const session = {
        username: 'admin',
        loginAt: Date.now(),
      };
      lsSet('trilok_session', session);

      const retrieved = lsGet('trilok_session', null);
      const TIMEOUT = 30 * 60 * 1000;
      const isExpired = Date.now() - retrieved.loginAt > TIMEOUT;
      expect(isExpired).toBe(false);
    });
  });

  describe('DEMO_ACCOUNTS security', () => {
    it('contains only usernames, no passwords', () => {
      DEMO_ACCOUNTS.forEach(account => {
        expect(typeof account).toBe('string');
        expect(account).not.toContain('123');
        expect(account).not.toContain('password');
      });
    });

    it('matches DEFAULT_USERS usernames', () => {
      const usernames = DEFAULT_USERS.map(u => u.username);
      DEMO_ACCOUNTS.forEach(account => {
        expect(usernames).toContain(account);
      });
    });
  });
});
