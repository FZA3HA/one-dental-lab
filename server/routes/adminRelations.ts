import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireCsrf, requirePermission, audit } from '../auth.js';
import { sanitizePlainText } from '../sanitize.js';

export const adminRelationsRouter = Router();
adminRelationsRouter.use(requireAuth, requireCsrf);

adminRelationsRouter.put('/services/:id/features', requirePermission('manage_services', 'edit_services'), async (req, res) => {
  const schema = z.object({ features: z.array(z.object({ label: z.string().min(1).max(255), labelAr: z.string().max(255).optional().or(z.literal('')), order: z.number().int().optional() })) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  await prisma.$transaction(async (tx) => {
    await tx.serviceFeature.deleteMany({ where: { serviceId: (req.params.id as string) } });
    await tx.serviceFeature.createMany({ data: parsed.data.features.map((f, i) => ({ serviceId: (req.params.id as string), label: sanitizePlainText(f.label), labelAr: f.labelAr ? sanitizePlainText(f.labelAr) : null, order: f.order ?? i })) });
  });
  await audit({ req, action: 'SERVICE_FEATURES_UPDATED', entityType: 'Service', entityId: (req.params.id as string) });
  res.json({ ok: true });
});

adminRelationsRouter.put('/services/:id/media', requirePermission('manage_services', 'edit_services', 'manage_media_library'), async (req, res) => {
  const schema = z.object({ media: z.array(z.object({ mediaId: z.string(), role: z.string().default('gallery'), order: z.number().int().optional() })) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  await prisma.$transaction(async (tx) => {
    await tx.serviceMedia.deleteMany({ where: { serviceId: (req.params.id as string) } });
    await tx.serviceMedia.createMany({ data: parsed.data.media.map((m, i) => ({ serviceId: (req.params.id as string), mediaId: m.mediaId, role: m.role, order: m.order ?? i })) });
  });
  await audit({ req, action: 'SERVICE_MEDIA_UPDATED', entityType: 'Service', entityId: (req.params.id as string) });
  res.json({ ok: true });
});

adminRelationsRouter.put('/offers/:id/services', requirePermission('manage_offers', 'edit_offers'), async (req, res) => {
  const schema = z.object({ serviceIds: z.array(z.string()) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  await prisma.$transaction(async (tx) => {
    await tx.offerService.deleteMany({ where: { offerId: (req.params.id as string) } });
    await tx.offerService.createMany({ data: parsed.data.serviceIds.map((serviceId) => ({ offerId: (req.params.id as string), serviceId })) });
  });
  await audit({ req, action: 'OFFER_SERVICES_UPDATED', entityType: 'Offer', entityId: (req.params.id as string) });
  res.json({ ok: true });
});

adminRelationsRouter.put('/portfolio/:id/media', requirePermission('manage_portfolio', 'edit_media'), async (req, res) => {
  const schema = z.object({ media: z.array(z.object({ mediaId: z.string(), order: z.number().int().optional(), caption: z.string().max(500).optional().or(z.literal('')) })) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  await prisma.$transaction(async (tx) => {
    await tx.portfolioMedia.deleteMany({ where: { portfolioItemId: (req.params.id as string) } });
    await tx.portfolioMedia.createMany({ data: parsed.data.media.map((m, i) => ({ portfolioItemId: (req.params.id as string), mediaId: m.mediaId, order: m.order ?? i, caption: m.caption ? sanitizePlainText(m.caption) : null })) });
  });
  await audit({ req, action: 'PORTFOLIO_MEDIA_UPDATED', entityType: 'PortfolioItem', entityId: (req.params.id as string) });
  res.json({ ok: true });
});
