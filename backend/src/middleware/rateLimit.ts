import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

/**
 * Strict limit on the login endpoint to blunt credential stuffing / brute
 * force. Keyed on IP + username so one IP can't burn the budget across many
 * accounts and a shared-NAT office isn't locked out wholesale; `ipKeyGenerator`
 * normalises IPv6. IP is Vercel/X-Forwarded-For aware via Express `trust proxy`.
 *
 * NOTE: the default store is in-memory and RESETS on Vercel serverless cold
 * starts (and isn't shared across instances), so treat this as a best-effort
 * first layer. The durable, authoritative enforcement is the per-account
 * temporary lockout in auth.routes.ts (see utils/lockout.ts).
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,                   // 5 attempts per IP+username per window
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? '')}:${String(req.body?.username ?? '').toLowerCase()}`,
  message: { success: false, error: 'Too many login attempts. Try again in 15 minutes.' },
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
