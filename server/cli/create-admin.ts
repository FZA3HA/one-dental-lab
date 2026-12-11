import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { prisma } from '../db.js';
import { hashPassword } from '../auth.js';
import { seedAll } from '../seed.js';

async function main() {
  await seedAll();
  const count = await prisma.user.count();
  if (count > 0) {
    console.error('Refusing to create another administrator while users exist. Use the owner dashboard to create employees or accountants.');
    process.exit(1);
  }
  const username = (process.env.ADMIN_USERNAME ?? '').trim().toLowerCase();
  const displayName = (process.env.ADMIN_DISPLAY_NAME ?? '').trim();
  const password = process.env.ADMIN_PASSWORD ?? '';
  const rl = readline.createInterface({ input, output });
  try {
    const usernameFinal = username || (await rl.question('Owner username (not necessarily email): ')).trim().toLowerCase();
    const displayNameFinal = displayName || (await rl.question('Owner display name: ')).trim();
    let passwordFinal = password;
    if (!passwordFinal) {
      passwordFinal = await rl.question('Owner password (min 12 chars, hidden not supported in this CLI): ');
    }
    if (!/^[a-zA-Z0-9._-]{3,64}$/.test(usernameFinal)) throw new Error('Invalid username.');
    if (!displayNameFinal) throw new Error('Display name required.');
    if (passwordFinal.length < 12) throw new Error('Password must be at least 12 characters.');
    const user = await prisma.user.create({
      data: { username: usernameFinal, displayName: displayNameFinal, passwordHash: hashPassword(passwordFinal), role: 'OWNER', status: 'ACTIVE', isPrimary: true },
    });
    await prisma.auditLog.create({ data: { userId: user.id, action: 'OWNER_SETUP', entityType: 'User', entityId: user.id, metadata: { source: 'cli' } } });
    console.log(`Created primary owner: ${user.username}`);
    console.log('No public registration is available. Create employees/accountants from the owner dashboard.');
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
