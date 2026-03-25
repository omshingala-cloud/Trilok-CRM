import { describe, it, expect } from 'vitest';

// ── Replicate pure utility functions for testing ──
// These mirror the implementations in trilok-infratech-crm.jsx

const hashPasswordSync = (pw) => {
  let h = 0;
  for (let i = 0; i < pw.length; i++) { h = ((h << 5) - h + pw.charCodeAt(i)) | 0; }
  return "h_" + Math.abs(h).toString(36) + "_" + btoa(pw).replace(/=/g, "");
};

const SECRET_SALT = "TI_CRM_2026";
const encryptSecret = (plain) => {
  if (!plain) return "";
  try { return btoa(SECRET_SALT + plain).split("").reverse().join(""); }
  catch { return plain; }
};
const decryptSecret = (cipher) => {
  if (!cipher) return "";
  try {
    const decoded = atob(cipher.split("").reverse().join(""));
    return decoded.startsWith(SECRET_SALT) ? decoded.slice(SECRET_SALT.length) : cipher;
  } catch { return cipher; }
};

const maskSecret = (s) => s ? s.slice(0, 4) + "****" + s.slice(-2) : "****";

const parseCSVLine = (line) => {
  const fields = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
};

const fmtINR = (n) => {
  if (n === undefined || n === null) return "₹0";
  return "₹" + Number(n).toLocaleString("en-IN");
};

const recalcQ = (items, gstPercent) => {
  const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
  const gstAmount = Math.round(subtotal * (gstPercent || 0) / 100);
  const grandTotal = subtotal + gstAmount;
  return { subtotal, gstAmount, grandTotal };
};

// ── Tests ──

describe('hashPasswordSync', () => {
  it('returns deterministic hash for same input', () => {
    const h1 = hashPasswordSync('admin123');
    const h2 = hashPasswordSync('admin123');
    expect(h1).toBe(h2);
  });

  it('returns different hash for different input', () => {
    expect(hashPasswordSync('admin123')).not.toBe(hashPasswordSync('admin456'));
  });

  it('starts with h_ prefix', () => {
    expect(hashPasswordSync('test')).toMatch(/^h_/);
  });

  it('handles empty string', () => {
    const h = hashPasswordSync('');
    expect(h).toMatch(/^h_/);
  });
});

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
    const secret = 'sk-ant-abc123';
    expect(encryptSecret(secret)).not.toBe(secret);
  });
});

describe('maskSecret', () => {
  it('masks middle of string', () => {
    expect(maskSecret('abcdefghij')).toBe('abcd****ij');
  });

  it('handles short strings', () => {
    expect(maskSecret('ab')).toBe('ab****ab');
  });

  it('handles null/undefined', () => {
    expect(maskSecret(null)).toBe('****');
    expect(maskSecret(undefined)).toBe('****');
    expect(maskSecret('')).toBe('****');
  });
});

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
});

describe('fmtINR', () => {
  it('formats with rupee symbol', () => {
    expect(fmtINR(1000)).toMatch(/₹/);
    expect(fmtINR(1000)).toMatch(/1,000/);
  });

  it('handles zero', () => {
    expect(fmtINR(0)).toBe('₹0');
  });

  it('handles null/undefined', () => {
    expect(fmtINR(null)).toBe('₹0');
    expect(fmtINR(undefined)).toBe('₹0');
  });

  it('formats large Indian numbers with lakhs/crores', () => {
    const result = fmtINR(1500000);
    expect(result).toMatch(/₹/);
    expect(result).toMatch(/15,00,000/);
  });
});

describe('recalcQ', () => {
  it('calculates subtotal correctly', () => {
    const items = [
      { qty: 10, rate: 500 },
      { qty: 5, rate: 1000 },
    ];
    const result = recalcQ(items, 18);
    expect(result.subtotal).toBe(10000);
  });

  it('calculates GST correctly', () => {
    const items = [{ qty: 10, rate: 1000 }];
    const result = recalcQ(items, 18);
    expect(result.gstAmount).toBe(1800);
    expect(result.grandTotal).toBe(11800);
  });

  it('handles zero GST', () => {
    const items = [{ qty: 5, rate: 200 }];
    const result = recalcQ(items, 0);
    expect(result.subtotal).toBe(1000);
    expect(result.gstAmount).toBe(0);
    expect(result.grandTotal).toBe(1000);
  });

  it('handles empty items', () => {
    const result = recalcQ([], 18);
    expect(result.subtotal).toBe(0);
    expect(result.gstAmount).toBe(0);
    expect(result.grandTotal).toBe(0);
  });

  it('handles missing qty/rate', () => {
    const items = [{ qty: null, rate: 500 }, { qty: 10, rate: undefined }];
    const result = recalcQ(items, 18);
    expect(result.subtotal).toBe(0);
  });
});
