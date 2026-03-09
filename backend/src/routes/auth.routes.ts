import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index.js';
import { signToken } from '../utils/jwt.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ success: false, error: 'Username and password required' });
      return;
    }
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }
    if (user.locked) {
      res.status(403).json({ success: false, error: 'Account locked. Contact admin.' });
      return;
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }
    const token = signToken({ userId: user.id, username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName });
    const perm = await prisma.permission.findUnique({ where: { userId: user.id } });

    await prisma.activityLog.create({
      data: { timestamp: new Date().toISOString(), user: user.displayName, username: user.username, action: 'login', entity: 'session', entityId: user.username, details: '{"note":"User logged in"}' },
    });

    res.json({
      success: true,
      data: {
        token,
        user: { id: user.id, username: user.username, role: user.role, salesId: user.salesId, displayName: user.displayName },
        permissions: perm ? { viewPages: JSON.parse(perm.viewPages), editPages: JSON.parse(perm.editPages), canExport: perm.canExport } : null,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      res.status(400).json({ success: false, error: 'Both passwords required' });
      return;
    }
    if (newPassword.length < 4) {
      res.status(400).json({ success: false, error: 'New password must be at least 4 characters' });
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }
    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid) {
      res.status(401).json({ success: false, error: 'Current password is incorrect' });
      return;
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });
    res.json({ success: true, data: { message: 'Password changed successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

export default router;
