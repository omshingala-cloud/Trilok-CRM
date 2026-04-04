import { describe, it, expect } from 'vitest';
import { hashPasswordSync, DEMO_ACCOUNTS, DEFAULT_USERS } from '../src/utils/auth';
import { encryptSecret, decryptSecret, maskSecret, sanitizeHTML } from '../src/utils/security';
import { parseCSVLine, downloadCSV } from '../src/utils/csv';
import { fmtINR, fmtFull } from '../src/utils/format';
import { lsGet, lsSet } from '../src/utils/storage';

// ── hashPasswordSync ──

describe('hashPasswordSync', () => {
  it('returns deterministic hash for same input', () => {
    expect(hashPasswordSync('admin123')).toBe(hashPasswordSync('admin123'));
  });

  it('returns different hash for different input', () => {
    expect(hashPasswordSync('admin123')).not.toBe(hashPasswordSync('admin456'));
  });

  it('starts with h2_ prefix (new format)', () => {
    expect(hashPasswordSync('test')).toMatch(/^h2_/);
  });

  it('contains three hash segments', () => {
    const parts = hashPasswordSync('hello').split('_');
    expect(parts).toHaveLength(4); // h2, seg1, seg2, seg3
  });

  it('handles empty string', () => {
    expect(hashPasswordSync('')).toMatch(/^h2_/);
  });

  it('is not reversible (no btoa of plaintext)', () => {
    const hash = hashPasswordSync('admin123');
    // Should NOT contain base64 of the password
    expect(hash).not.toContain(btoa('admin123'));
  });
});

// legacyHash removed — plaintext password backdoor eliminated

// ── DEFAULT_USERS ──

describe('DEFAULT_USERS', () => {
  it('has 6 default users', () => {
    expect(DEFAULT_USERS).toHaveLength(6);
  });

  it('all have passwordHash (no plaintext password)', () => {
    DEFAULT_USERS.forEach(u => {
      expect(u.passwordHash).toBeTruthy();
      expect(u.password).toBeUndefined();
    });
  });

  it('admin has admin role', () => {
    const admin = DEFAULT_USERS.find(u => u.username === 'admin');
    expect(admin.role).toBe('admin');
  });

  it('sales users have salesId matching username', () => {
    const sales = DEFAULT_USERS.filter(u => u.role === 'sales');
    sales.forEach(u => {
      expect(u.salesId).toBe(u.username);
    });
  });
});

// ── DEMO_ACCOUNTS ──

describe('DEMO_ACCOUNTS', () => {
  it('has 6 accounts', () => {
    expect(DEMO_ACCOUNTS).toHaveLength(6);
  });

  it('does not contain any passwords', () => {
    DEMO_ACCOUNTS.forEach(name => {
      expect(typeof name).toBe('string');
      // Should be just a username, not "user/pass" format
      expect(name).not.toContain('/');
      expect(name).not.toContain('123');
    });
  });
});

// ── encryptSecret / decryptSecret ──

describe('encryptSecret / decryptSecret', () => {
  it('roundtrips correctly', () => {
    const original = 'my-api-key-12345';
    const encrypted = encryptSecret(original);
    expect(encrypted).not.toBe(original);
    expect(decryptSecret(encrypted)).toBe(original);
  });

  it('handles empty string', () => {
    expect(encryptSecret('')).toBe('');
    expect(decryptSecret('')).toBe('');
  });

  it('encrypted output is different from input', () => {
    expect(encryptSecret('sk-ant-abc123')).not.toBe('sk-ant-abc123');
  });

  it('different inputs produce different outputs', () => {
    expect(encryptSecret('key1')).not.toBe(encryptSecret('key2'));
  });
});

// ── maskSecret ──

describe('maskSecret', () => {
  it('masks middle of string', () => {
    expect(maskSecret('abcdefghij')).toBe('abcd****ij');
  });

  it('handles short strings', () => {
    expect(maskSecret('ab')).toBe('ab****ab');
  });

  it('handles null/undefined/empty', () => {
    expect(maskSecret(null)).toBe('****');
    expect(maskSecret(undefined)).toBe('****');
    expect(maskSecret('')).toBe('****');
  });
});

// ── sanitizeHTML ──

describe('sanitizeHTML', () => {
  it('strips script tags', () => {
    const result = sanitizeHTML('<p>Hello</p><script>alert("xss")</script>');
    expect(result).not.toContain('script');
    expect(result).toContain('Hello');
  });

  it('strips iframe tags', () => {
    const result = sanitizeHTML('<p>Content</p><iframe src="evil.com"></iframe>');
    expect(result).not.toContain('iframe');
  });

  it('removes onclick handlers', () => {
    const result = sanitizeHTML('<button onclick="alert(1)">Click</button>');
    expect(result).not.toContain('onclick');
    expect(result).toContain('Click');
  });

  it('removes javascript: URLs', () => {
    const result = sanitizeHTML('<a href="javascript:alert(1)">Link</a>');
    expect(result).not.toContain('javascript:');
  });

  it('preserves safe HTML', () => {
    const result = sanitizeHTML('<p>Hello <strong>World</strong></p>');
    expect(result).toContain('<strong>World</strong>');
  });
});

// ── parseCSVLine ──

describe('parseCSVLine', () => {
  it('parses simple CSV line', () => {
    expect(parseCSVLine('a,b,c')).toEqual(['a', 'b', 'c']);
  });

  it('handles quoted fields with commas', () => {
    expect(parseCSVLine('"Surat, Gujarat",John,123')).toEqual(['Surat, Gujarat', 'John', '123']);
  });

  it('handles escaped quotes', () => {
    expect(parseCSVLine('"He said ""hello""",world')).toEqual(['He said "hello"', 'world']);
  });

  it('handles empty fields', () => {
    expect(parseCSVLine('a,,c')).toEqual(['a', '', 'c']);
  });

  it('handles single field', () => {
    expect(parseCSVLine('hello')).toEqual(['hello']);
  });

  it('handles empty string', () => {
    expect(parseCSVLine('')).toEqual(['']);
  });
});

// ── fmtINR ──

describe('fmtINR', () => {
  it('formats with rupee symbol and decimals', () => {
    const result = fmtINR(1000);
    expect(result).toContain('₹');
    expect(result).toContain('1,000');
  });

  it('handles zero', () => {
    expect(fmtINR(0)).toContain('₹');
    expect(fmtINR(0)).toContain('0.00');
  });

  it('formats large Indian numbers', () => {
    const result = fmtINR(1500000);
    expect(result).toContain('₹');
    expect(result).toContain('15,00,000');
  });
});

// ── fmtFull ──

describe('fmtFull', () => {
  it('formats without decimals', () => {
    expect(fmtFull(1000)).toBe('₹1,000');
  });

  it('handles negative numbers', () => {
    expect(fmtFull(-5000)).toContain('-₹');
  });

  it('handles null/undefined', () => {
    expect(fmtFull(null)).toBe('₹0');
    expect(fmtFull(undefined)).toBe('₹0');
  });
});

// ── lsGet / lsSet ──

describe('lsGet / lsSet', () => {
  it('stores and retrieves values', () => {
    lsSet('test_key', { foo: 'bar' });
    expect(lsGet('test_key', null)).toEqual({ foo: 'bar' });
  });

  it('returns fallback for missing key', () => {
    expect(lsGet('nonexistent_key_xyz', 'default')).toBe('default');
  });

  it('handles arrays', () => {
    lsSet('test_arr', [1, 2, 3]);
    expect(lsGet('test_arr', [])).toEqual([1, 2, 3]);
  });

  it('handles null value', () => {
    lsSet('test_null', null);
    expect(lsGet('test_null', 'fallback')).toBeNull();
  });
});
