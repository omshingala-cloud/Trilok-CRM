import cron from 'node-cron';
import { prisma } from '../index.js';

export function startCronJobs(): void {
  // Daily at 8:00 AM - check for overdue tasks
  cron.schedule('0 8 * * *', async () => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const overdue = await prisma.task.findMany({
        where: { done: false, dueDate: { lt: today } },
      });
      if (overdue.length > 0) {
        console.log(`[CRON] Found ${overdue.length} overdue tasks`);
        await prisma.activityLog.create({
          data: {
            timestamp: new Date().toISOString(),
            user: 'System',
            username: 'system',
            action: 'overdue_check',
            entity: 'task',
            entityId: 'batch',
            details: JSON.stringify({ overdueCount: overdue.length, tasks: overdue.map(t => t.title) }),
          },
        });
      }
    } catch (err) {
      console.error('[CRON] Error checking overdue tasks:', err);
    }
  });

  console.log('[CRON] Scheduled daily overdue task check at 8:00 AM');
}
