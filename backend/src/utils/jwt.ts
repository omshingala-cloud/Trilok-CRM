import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'trilok-infratech-crm-secret-2026';

export interface TokenPayload {
  userId: number;
  username: string;
  role: string;
  salesId?: string | null;
  displayName: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, SECRET) as TokenPayload;
  } catch {
    return null;
  }
}
