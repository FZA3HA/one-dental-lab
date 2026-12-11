import { createApp, initializeApp } from './app.js';
import { expireOffers } from './offers.js';
import { prisma } from './db.js';
import { setupRealtime } from './realtime.js';

const port = Number(process.env.PORT ?? 4000);

async function main() {
  await initializeApp();
  const app = createApp();
  const server = app.listen(port, () => { console.log(`1D | ONE DENTAL LAB API listening on :${port}`); });
  await setupRealtime(server);
  const timer = setInterval(() => { expireOffers().catch((e) => console.error('expireOffers', e)); }, 60_000);
  const shutdown = async () => { clearInterval(timer); server.close(() => undefined); await prisma.$disconnect(); process.exit(0); };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => { console.error(err); process.exit(1); });
