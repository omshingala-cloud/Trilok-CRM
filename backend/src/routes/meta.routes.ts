import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { guessProduct } from '../utils/helpers.js';

const router = Router();
router.use(authMiddleware);

router.post('/fetch', async (req, res) => {
  try {
    // Placeholder - Meta Leads API integration
    const { accessToken, formId } = req.body;
    if (!accessToken) { res.status(400).json({ success: false, error: 'Access token required' }); return; }
    // In production, call Facebook Marketing API here
    res.json({ success: true, data: [], message: 'Meta Leads fetch placeholder' });
  } catch (e: any) { res.status(500).json({ success: false, error: e.message }); }
});

router.post('/import', async (req, res) => {
  try {
    const rawLeads: any[] = req.body.leads || [];
    const created = [];
    for (const ml of rawLeads) {
      const product = guessProduct('', (ml.ad_name || '') + ' ' + (ml.form_name || ''));
      const lead = await prisma.lead.create({
        data: {
          company: ml.company_name || ml.full_name || 'Unknown',
          contact: ml.full_name || '',
          phone: ml.phone_number || '',
          email: ml.email || '',
          location: `${ml.city || ''}, ${ml.state_name || ''}`.replace(/^,\s*|,\s*$/g, ''),
          type: 'warm',
          stage: 'Inquiry / Lead',
          value: 0,
          source: 'meta',
          customerType: 'Contractors & Builders',
          notes: `[Meta Lead]\n${ml.ad_name || ''}\n${ml.form_name || ''}`.trim(),
          assignedTo: '',
          createdDate: new Date().toISOString().slice(0, 10),
          lastContact: new Date().toISOString().slice(0, 10),
          nextFollowUp: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
          products: { create: [{ product, qty: 0 }] },
        },
        include: { products: true },
      });
      created.push(lead);
    }
    res.json({ success: true, data: created, count: created.length });
  } catch (e: any) { res.status(500).json({ success: false, error: e.message }); }
});

export default router;
