import { Router } from 'express';
import { prisma } from '../index.js';
import { authMiddleware } from '../middleware/auth.js';
import { fetchIndiamartLeads } from '../services/indiamart.service.js';
import { guessProduct, classifyLeadType } from '../utils/helpers.js';

const router = Router();
router.use(authMiddleware);

router.post('/fetch', async (req, res) => {
  try {
    const { apiKey, startTime, endTime } = req.body;
    if (!apiKey) { res.status(400).json({ success: false, error: 'API key required' }); return; }
    const leads = await fetchIndiamartLeads(apiKey, startTime, endTime);
    res.json({ success: true, data: leads });
  } catch (e: any) { res.status(500).json({ success: false, error: e.message }); }
});

router.post('/import', async (req, res) => {
  try {
    const rawLeads: any[] = req.body.leads || [];
    const created = [];
    for (const im of rawLeads) {
      const product = guessProduct(im.SUBJECT || '', im.QUERY_MESSAGE || '');
      const lead = await prisma.lead.create({
        data: {
          company: im.SENDER_COMPANY || im.SENDER_NAME || 'Unknown',
          contact: im.SENDER_NAME || '',
          phone: im.SENDER_MOBILE || '',
          email: im.SENDER_EMAIL || '',
          location: `${im.SENDER_CITY || ''}, ${im.SENDER_STATE || ''}`.replace(/^,\s*|,\s*$/g, ''),
          type: classifyLeadType(im.SUBJECT || '', im.QUERY_MESSAGE || ''),
          stage: 'Inquiry / Lead',
          value: 0,
          source: 'indiamart',
          customerType: 'Contractors & Builders',
          notes: `[IndiaMart]\nSubject: ${im.SUBJECT || ''}\n${im.QUERY_MESSAGE || ''}`.trim(),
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
