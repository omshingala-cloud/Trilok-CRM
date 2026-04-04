// ── Secret Encryption (client-side obfuscation for localStorage) ──────────────
// NOTE: True secret security requires a backend. These utilities provide
// basic obfuscation to prevent plain-text secrets in localStorage.

// CLIENT-SIDE OBFUSCATION ONLY — not a cryptographic secret.
// True secret security requires a backend; this provides basic
// obfuscation to prevent plain-text secrets in localStorage.
const SECRET_SALT = "TI_CRM_2026";

/**
 * Obfuscates a plain-text secret for storage in localStorage using base64 + salt + reversal.
 * NOTE: This is obfuscation only, not true encryption — a backend is required for real security.
 */
export const encryptSecret = (plain: string): string => {
  if (!plain) return "";
  try { return btoa(SECRET_SALT + plain).split("").reverse().join(""); }
  catch { return plain; }
};

/**
 * Reverses the obfuscation applied by encryptSecret to recover the original plain-text secret.
 */
export const decryptSecret = (cipher: string): string => {
  if (!cipher) return "";
  try {
    const decoded = atob(cipher.split("").reverse().join(""));
    return decoded.startsWith(SECRET_SALT) ? decoded.slice(SECRET_SALT.length) : cipher;
  } catch { return cipher; }
};

/**
 * Masks a secret string for safe display, showing only the first 4 and last 2 characters.
 */
export const maskSecret = (s: string): string => s ? s.slice(0, 4) + "****" + s.slice(-2) : "****";

/**
 * Strips dangerous HTML elements and removes inline event handlers to prevent XSS.
 */
export const sanitizeHTML = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const dangerous = doc.querySelectorAll("script, iframe, object, embed, link[rel=import]");
  dangerous.forEach(el => el.remove());
  doc.querySelectorAll("*").forEach(el => {
    [...el.attributes].forEach(attr => {
      if (attr.name.startsWith("on") || attr.value.startsWith("javascript:")) el.removeAttribute(attr.name);
    });
  });
  return doc.body.innerHTML;
};
