import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware, adminOnly);

router.get('/', async (_req, res) => {
  try {
    const agents = await prisma.aiAgentConfig.findMany({ orderBy: { type: 'asc' } });
    const data = agents.map(a => ({ ...a, triggers: JSON.parse(a.triggers) }));
    res.json({ success: true, data });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/', async (req, res) => {
  try {
    const { triggers, ...rest } = req.body;
    const agent = await prisma.aiAgentConfig.create({ data: { ...rest, triggers: JSON.stringify(triggers || []) } });
    res.json({ success: true, data: { ...agent, triggers: JSON.parse(agent.triggers) } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { triggers, ...rest } = req.body;
    const data: any = { ...rest };
    if (triggers) data.triggers = JSON.stringify(triggers);
    const agent = await prisma.aiAgentConfig.update({ where: { id: parseInt(req.params.id) }, data });
    res.json({ success: true, data: { ...agent, triggers: JSON.parse(agent.triggers) } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.aiAgentConfig.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, data: { message: 'Agent deleted' } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

router.post('/test', async (req, res) => {
  try {
    const { type } = req.body;
    res.json({ success: true, data: { message: `${type || 'Agent'} connection test successful (placeholder)` } });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

export default router;
