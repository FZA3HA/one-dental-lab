import { prisma } from './db.js';

export async function expireOffers(): Promise<number> {
  const now = new Date();
  const result = await prisma.offer.updateMany({
    where: {
      status: { in: ['PUBLISHED', 'SCHEDULED'] },
      endAt: { not: null, lt: now },
    },
    data: { status: 'EXPIRED' },
  });
  return result.count;
}

export function isOfferActive(offer: { status: string; startAt: Date | null; endAt: Date | null }, now = new Date()): boolean {
  if (offer.status !== 'PUBLISHED') return false;
  if (offer.startAt && offer.startAt.getTime() > now.getTime()) return false;
  if (offer.endAt && offer.endAt.getTime() <= now.getTime()) return false;
  return true;
}

export async function listActiveOffers() {
  await expireOffers();
  const now = new Date();
  return prisma.offer.findMany({
    where: {
      status: 'PUBLISHED',
      OR: [{ startAt: null }, { startAt: { lte: now } }],
      AND: [{ OR: [{ endAt: null }, { endAt: { gt: now } }] }],
    },
    orderBy: [{ featured: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: { promotionalMedia: true, videoMedia: true, services: { include: { service: true } } },
  });
}
