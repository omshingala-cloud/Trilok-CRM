import rateLimit from 'express-rate-limit';

/**
 * Strict limit on authentication endpoints to defeat credential stuffing
 * and brute force. Tracks by IP (Vercel/X-Forwarded-For aware via Express
 * `trust proxy` setting).
 *
 * Values are intentionally conservative for a 12-user internal CRM — bump
 * once the system has rate-limit headers in place and we have real traffic
 * baselines.
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                  // 10 attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many authentication attempts. Try again in 15 minutes.' },
});

/**
 * Looser limit for any authenticated mutating endpoint. Mostly a safety
 * net against a buggy/malicious client running away with requests.
 */
export const apiWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Rate limit exceeded.' },
});
