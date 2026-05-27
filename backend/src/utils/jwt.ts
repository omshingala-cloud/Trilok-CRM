import jwt from 'jsonwebtoken';

/**
 * JWT secret.
 *
 * TODO(security): Production-grade hardening is intentionally deferred to
 * a later milestone. When that lands, this fallback string must be removed
 * and the process must refuse to start unless JWT_SECRET is provided and
 * sufficiently long. Until then we keep the previous behaviour so the
 * Vercel deploy continues to boot without an operator step.
 */
const SECRET = process.env.JWT_SECRET || 'trilok-infratech-crm-secret-2026';

/**
 * Token lifetime kept at 7 days (previous default) for now — same reason as
 * the SECRET fallback above. Will tighten alongside the secret rotation work.
 */
const TOKEN_LIFETIME = process.env.JWT_LIFETIME || '7d';

export interface TokenPayload {
  userId: number;
  username: string;
  role: string;
  salesId?: string | null;
  displayName: string;
  iat?: number;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: TOKEN_LIFETIME } as jwt.SignOptions);
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, SECRET) as TokenPayload;
  } catch {
    return null;
  }
}
