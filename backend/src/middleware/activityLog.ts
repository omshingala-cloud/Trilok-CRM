import { Request, Response, NextFunction } from 'express';
import { prisma } from '../index.js';

export function activityLogger(req: Request, res: Response, next: NextFunction): void {
  const originalSend = res.send.bind(res);

  res.send = function (body: any) {
    if (['POST', 'PUT', 'DELETE'].includes(req.method) && res.statusCode < 400 && req.user) {
      const pathParts = req.path.split('/').filter(Boolean);
      const entity = pathParts[0] || 'unknown';
      const entityId = req.params.id || pathParts[1] || '';
      const actionMap: Record<string, string> = { POST: 'create', PUT: 'update', DELETE: 'delete' };
      const action = actionMap[req.method] || req.method.toLowerCase();

      prisma.activityLog.create({
        data: {
          timestamp: new Date().toISOString(),
          user: req.user.displayName,
          username: req.user.username,
          action,
          entity: entity.replace(/-/g, '_'),
          entityId: String(entityId),
          details: JSON.stringify({ method: req.method, path: req.path }),
        },
      }).catch(() => {});
    }
    return originalSend(body);
  };

  next();
}
