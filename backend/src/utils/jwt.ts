import jwt from 'jsonwebtoken';

/**
 * JWT_SECRET MUST be provided via environment variable and be at least
 * 32 characters long. Refusing to start with a missing or weak secret
 * forces an explicit deployment configuration step and removes the
 * previously-committed fallback string from the threat surface.
 */
const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error(
    'JWT_SECRET environment variable is missing or shorter than 32 characters. ' +
    'Refusing to start. Generate one with `openssl rand -base64 48` and configure ' +
    'it in your deployment environment (e.g., Vercel project settings).',
  );
}

// Help TypeScript narrow SECRET below.
const JWT_SECRET: string = SECRET;

/** Default lifetime: 1 day. Previous 7-day default created a long window for token theft. */
const TOKEN_LIFETIME = process.env.JWT_LIFETIME || '1d';

export interface TokenPayload {
  userId: number;
  username: string;
  role: string;
  salesId?: string | null;
  displayName: string;
  iat?: number;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_LIFETIME } as jwt.SignOptions);
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}
