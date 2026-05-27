import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index.js';
import { signToken } from '../utils/jwt.js';
import { authMiddleware } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { asyncRoute, httpError } from '../middleware/errorHandler.js';
import { loginSchema, changePasswordSchema } from '../schemas/auth.schema.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * Pre-computed dummy bcrypt hash used when the requested username does not
 * exist. We still call `bcrypt.compare` so the response time is identical
 * whether the username is valid or not — closes the timing side-channel
 * (≈100 ms) that previously let attackers enumerate valid usernames.
 *
 * NOTE: bcrypt.hashSync is fine at module load — runs once at cold start.
 */
const DUMMY_HASH = bcrypt.hashSync('___no_user_dummy_value___', 10);

router.post(
  '/login',
  loginLimiter,
  validateBody(loginSchema),
  asyncRoute(async (req, res) => {
    const { username, password } = req.body;

    const user = await prisma.user.findUnique({ where: { username } });
    // Always run bcrypt.compare — eliminates the timing side-channel that
    // distinguished "user not found" (<1 ms) from "wrong password" (~100 ms).
    const passwordValid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

    if (!user || !passwordValid) {
      logger.warn({ username, ip: req.ip }, 'login failed');
      throw httpError(401, 'Invalid credentials');
    }
    if (user.locked) {
      logger.warn({ username, ip: req.ip }, 'login attempt on locked account');
      throw httpError(403, 'Account locked. Contact admin.');
    }

    const token = signToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      salesId: user.salesId,
      displayName: user.displayName,
    });
    const perm = await prisma.permission.findUnique({ where: { userId: user.id } });

    await prisma.activityLog.create({
      data: {
        timestamp: new Date().toISOString(),
        user: user.displayName,
        username: user.username,
        action: 'login',
        entity: 'session',
        entityId: user.username,
        details: JSON.stringify({ note: 'User logged in' }),
      },
    });
    logger.info({ username: user.username, role: user.role }, 'login succeeded');

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          salesId: user.salesId,
          displayName: user.displayName,
        },
        permissions: perm
          ? {
              viewPages: JSON.parse(perm.viewPages),
              editPages: JSON.parse(perm.editPages),
              canExport: perm.canExport,
            }
          : null,
      },
    });
  }),
);

router.post(
  '/change-password',
  authMiddleware,
  validateBody(changePasswordSchema),
  asyncRoute(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) throw httpError(404, 'User not found');

    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid) throw httpError(401, 'Current password is incorrect');

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });

    logger.info({ username: user.username }, 'password changed');
    res.json({ success: true, data: { message: 'Password changed successfully' } });
  }),
);

export default router;
