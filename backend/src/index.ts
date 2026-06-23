import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth.routes.js';
import leadsRoutes from './routes/leads.routes.js';
import tasksRoutes from './routes/tasks.routes.js';
import productsRoutes from './routes/products.routes.js';
import quotationsRoutes from './routes/quotations.routes.js';
import paymentsRoutes from './routes/payments.routes.js';
import dispatchRoutes from './routes/dispatch.routes.js';
import salesTeamRoutes from './routes/salesTeam.routes.js';
import usersRoutes from './routes/users.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import activityLogRoutes from './routes/activityLog.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import indiamartRoutes from './routes/indiamart.routes.js';
import metaRoutes from './routes/meta.routes.js';
import aiAgentsRoutes from './routes/aiAgents.routes.js';
import opportunitiesRoutes from './routes/opportunities.routes.js';
import { startCronJobs } from './services/cron.service.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 3001;

// Trust the Vercel/proxy `X-Forwarded-For` header so rate-limiter sees
// the real client IP instead of the proxy's.
app.set('trust proxy', 1);

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://trilok-crm.vercel.app',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  }),
);

// Tight JSON body limit — quotation payloads are a few KB at most. The
// previous 10 MB cap was a needless DoS surface on a serverless function.
app.use(express.json({ limit: '256kb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/quotations', quotationsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/dispatches', dispatchRoutes);
app.use('/api/sales-team', salesTeamRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/activity-log', activityLogRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/indiamart', indiamartRoutes);
app.use('/api/meta', metaRoutes);
app.use('/api/ai-agents', aiAgentsRoutes);
app.use('/api/opportunities', opportunitiesRoutes);

// Health check — cheap liveness probe. Does NOT touch the database, so it
// stays fast for uptime monitors.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Readiness probe — verifies the database is actually reachable by running a
// trivial `SELECT 1`. Doubles as the keep-alive target: Supabase free-tier
// projects auto-pause after ~7 days without DB activity (taking the whole CRM
// offline), and a real query through Prisma resets that timer. The daily
// GitHub Action at .github/workflows/keep-alive.yml hits this endpoint.
// Kept separate from /api/health so liveness checks don't hammer the DB.
app.get('/api/health/db', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'up', timestamp: new Date().toISOString() });
  } catch (err) {
    logger.error({ err }, 'DB readiness check failed');
    res.status(503).json({ status: 'error', db: 'down', timestamp: new Date().toISOString() });
  }
});

// Centralized error handler — MUST be mounted last so it catches errors
// thrown from any route (or surfaced via asyncRoute / next(err)).
app.use(errorHandler);

// Only start listener and cron when running standalone (not in Vercel).
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    logger.info({ port: PORT }, 'Trilok CRM Backend listening');
    startCronJobs();
  });
}

export default app;
