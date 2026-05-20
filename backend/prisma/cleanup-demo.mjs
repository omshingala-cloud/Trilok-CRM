/**
 * Removes seeded demo data while preserving structural/config tables.
 *
 * KEEPS: User, Permission, SalesTeamMember, LeadStage, Product,
 *        CompanyProfile, NotificationPref, AiAgentConfig
 * WIPES: Lead, LeadProduct (cascade), Dispatch, Task, Quotation,
 *        Payment, ActivityLog
 *
 * Run from the backend directory:
 *   node prisma/cleanup-demo.mjs
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting demo data cleanup...\n');

  // Order matters: children before parents for FK constraints.
  const leadProductCount = await prisma.leadProduct.deleteMany();
  console.log(`Removed ${leadProductCount.count} lead-product links`);

  const dispatchCount = await prisma.dispatch.deleteMany();
  console.log(`Removed ${dispatchCount.count} dispatches`);

  const leadCount = await prisma.lead.deleteMany();
  console.log(`Removed ${leadCount.count} leads`);

  const taskCount = await prisma.task.deleteMany();
  console.log(`Removed ${taskCount.count} tasks`);

  const quotationCount = await prisma.quotation.deleteMany();
  console.log(`Removed ${quotationCount.count} quotations`);

  const paymentCount = await prisma.payment.deleteMany();
  console.log(`Removed ${paymentCount.count} payments`);

  const activityCount = await prisma.activityLog.deleteMany();
  console.log(`Removed ${activityCount.count} activity log entries`);

  console.log('\nKept intact:');
  console.log(`  Users:              ${await prisma.user.count()}`);
  console.log(`  Permissions:        ${await prisma.permission.count()}`);
  console.log(`  Sales team:         ${await prisma.salesTeamMember.count()}`);
  console.log(`  Lead stages:        ${await prisma.leadStage.count()}`);
  console.log(`  Products:           ${await prisma.product.count()}`);
  console.log(`  Company profile:    ${await prisma.companyProfile.count()}`);
  console.log(`  Notification prefs: ${await prisma.notificationPref.count()}`);

  console.log('\nCleanup complete.');
  await prisma.$disconnect();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
