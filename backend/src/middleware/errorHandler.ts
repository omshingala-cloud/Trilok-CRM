import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

/**
 * Centralized error handler.
 *
 * - Logs the full error context server-side (stack, route, user, status).
 * - Returns a generic message to the client so Prisma/internal details
 *   don't leak schema or implementation hints to attackers.
 * - Skips logging well-formed 4xx errors thrown intentionally by routes
 *   (they're noise, not surprises).
 */
export interface ApiError extends Error {
  status?: number;
  publicMessage?: string;
  details?: unknown;
}

export function errorHandler(
  err: ApiError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const status = err.status ?? 500;
  const publicMessage = err.publicMessage ?? (status < 500 ? err.message : 'Server error');

  // Only log 5xx and unexpected errors. Validation 4xx are routine.
  if (status >= 500) {
    logger.error(
      {
        err,
        route: `${req.method} ${req.originalUrl}`,
        user: req.user?.username,
        status,
      },
      'request failed',
    );
  }

  res.status(status).json({ success: false, error: publicMessage });
}

/**
 * Wraps an async route handler so any thrown/rejected error reaches
 * `errorHandler` instead of hanging the request or returning a generic
 * Express 500 with no log entry.
 */
export const asyncRoute =
  <T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(handler: T) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };

/** Helper to throw a structured 4xx from a route. */
export function httpError(status: number, publicMessage: string, details?: unknown): ApiError {
  const err: ApiError = new Error(publicMessage);
  err.status = status;
  err.publicMessage = publicMessage;
  err.details = details;
  return err;
}
