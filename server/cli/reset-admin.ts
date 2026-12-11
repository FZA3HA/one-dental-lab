import { prisma } from '../db.js';
import { hashPassword, revokeAllSessions } from '../auth.js';

async function main() {
  const username = (process.env.ADMIN_USERNAME ?? '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!username) throw new Error('Set ADMIN_USERNAME.');
  if (password.length < 12) throw new Error('Set ADMIN_PASSWORD with at least 12 characters.');
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || user.role !== 'OWNER') throw new Error('Owner username not found.');
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hashPassword(password), passwordChangedAt: new Date(), failedLoginAttempts: 0, lockedUntil: null, status: 'ACTIVE' } });
  await revokeAllSessions(user.id);
  await prisma.auditLog.create({ data: { userId: user.id, action: 'PASSWORD_RESET', entityType: 'User', entityId: user.id, metadata: { source: 'cli-owner-reset' } } });
  console.log(`Password reset for owner: ${user.username}`);
  console.log('No password is stored in plaintext. Existing sessions invalidated.');
}

main().catch((err) => { console.error(err); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
