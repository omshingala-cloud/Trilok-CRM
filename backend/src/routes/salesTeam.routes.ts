import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { activityLogger } from '../middleware/activityLog.js';

const router = Router();
router.use(authMiddleware, activityLogger);

router.get('/', async (_req, res) => {
  try {
    const members = await prisma.salesTeamMember.findMany({ orderBy: { name: 'asc' } });
    const data = members.map(m => ({ ...m, regions: JSON.parse(m.regions), states: JSON.parse(m.states) }));
    res.json({ success: true, data });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const { regions, states, ...rest } = req.body;
    const member = await prisma.salesTeamMember.create({ data: { ...rest, regions: JSON.stringify(regions || []), states: JSON.stringify(states || []) } });
    res.json({ success: true, data: { ...member, regions: JSON.parse(member.regions), states: JSON.parse(member.states) } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { regions, states, ...rest } = req.body;
    const data: any = { ...rest };
    if (regions) data.regions = JSON.stringify(regions);
    if (states) data.states = JSON.stringify(states);
    const member = await prisma.salesTeamMember.update({ where: { id: req.params.id }, data });
    res.json({ success: true, data: { ...member, regions: JSON.parse(member.regions), states: JSON.parse(member.states) } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.salesTeamMember.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Member deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
