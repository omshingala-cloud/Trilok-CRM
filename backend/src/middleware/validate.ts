import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny, infer as ZInfer } from 'zod';
import { httpError } from './errorHandler.js';

/**
 * Express middleware factory that validates req.body against a Zod schema.
 * On success, replaces req.body with the parsed (and coerced) value so
 * routes always receive sanitized data with default values applied.
 *
 * On failure, throws a structured 400 with the Zod error tree under
 * `details` — the central errorHandler returns it to the client without
 * leaking server internals.
 */
export function validateBody<S extends ZodTypeAny>(schema: S) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(httpError(400, 'Invalid request body', result.error.flatten()));
    }
    req.body = result.data as ZInfer<S>;
    next();
  };
}
