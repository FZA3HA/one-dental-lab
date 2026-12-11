import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../db.js';
import { expireOffers, listActiveOffers } from '../offers.js';
import { sanitizePlainText, sanitizeRichText } from '../sanitize.js';

export const publicRouter = Router();

const commentLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 5, standardHeaders: true, legacyHeaders: false });
const contactLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 5, standardHeaders: true, legacyHeaders: false });

const published = { status: 'PUBLISHED' as const };

publicRouter.get('/settings', async (_req, res) => {
  const settings = await prisma.businessSettings.findUnique({ where: { id: 'main' }, include: { logoMedia: true, faviconMedia: true, ogImageMedia: true } });
  if (!settings) { res.json({}); return; }
  res.json(settings);
});

publicRouter.get('/manager', async (_req, res) => {
  const manager = await prisma.managerProfile.findUnique({ where: { id: 'main' }, include: { photoMedia: true } });
  res.json(manager ?? {});
});

publicRouter.get('/navigation', async (_req, res) => {
  const items = await prisma.siteNavigation.findMany({ where: { visible: true }, orderBy: { order: 'asc' } });
  res.json(items);
});

publicRouter.get('/home', async (_req, res) => {
  await expireOffers();
  const [settings, manager, services, portfolio, offers, testimonials, interviews, articles] = await Promise.all([
    prisma.businessSettings.findUnique({ where: { id: 'main' }, include: { logoMedia: true } }),
    prisma.managerProfile.findUnique({ where: { id: 'main' }, include: { photoMedia: true } }),
    prisma.service.findMany({ where: { ...published, availability: true, featured: true }, orderBy: { displayOrder: 'asc' }, take: 6, include: { category: true, media: { include: { media: true } }, features: true } }),
    prisma.portfolioItem.findMany({ where: { ...published, featured: true }, orderBy: { displayOrder: 'asc' }, take: 6, include: { coverMedia: true, gallery: { include: { media: true } }, category: true } }),
    listActiveOffers(),
    prisma.testimonial.findMany({ where: { ...published, featured: true }, orderBy: { displayOrder: 'asc' }, take: 6, include: { dentistPhotoMedia: true, videoMedia: true, relatedService: true } }),
    prisma.interview.findMany({ where: { ...published, featured: true }, orderBy: { publishedAt: 'desc' }, take: 4, include: { guestPhotoMedia: true, coverMedia: true, videoMedia: true } }),
    prisma.article.findMany({ where: { ...published }, orderBy: { publishedAt: 'desc' }, take: 6, include: { coverMedia: true } }),
  ]);
  res.json({ settings, manager, services, portfolio, offers: offers.filter((o) => o.featured).slice(0, 4), testimonials, interviews, articles });
});

publicRouter.get('/services', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const items = await prisma.service.findMany({
    where: { ...published, availability: true, ...(category ? { category: { slug: category } } : {}) },
    orderBy: [{ featured: 'desc' }, { displayOrder: 'asc' }],
    include: { category: true, media: { include: { media: true } }, features: { orderBy: { order: 'asc' } } },
  });
  const categories = await prisma.serviceCategory.findMany({ where: { visible: true }, orderBy: { order: 'asc' } });
  res.json({ items, categories });
});

publicRouter.get('/services/:slug', async (req, res) => {
  const item = await prisma.service.findFirst({ where: { slug: req.params.slug, ...published, availability: true }, include: { category: true, media: { include: { media: true }, orderBy: { order: 'asc' } }, features: { orderBy: { order: 'asc' } } } });
  if (!item) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(item);
});

publicRouter.get('/offers', async (_req, res) => { res.json(await listActiveOffers()); });
publicRouter.get('/offers/:slug', async (req, res) => {
  await expireOffers();
  const now = new Date();
  const offer = await prisma.offer.findFirst({
    where: { slug: req.params.slug, status: 'PUBLISHED', OR: [{ startAt: null }, { startAt: { lte: now } }], AND: [{ OR: [{ endAt: null }, { endAt: { gt: now } }] }] },
    include: { promotionalMedia: true, videoMedia: true, services: { include: { service: true } }, media: { include: { media: true } } },
  });
  if (!offer) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(offer);
});

publicRouter.get('/portfolio', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const items = await prisma.portfolioItem.findMany({
    where: { ...published, ...(category ? { category: { slug: category } } : {}) },
    orderBy: [{ featured: 'desc' }, { displayOrder: 'asc' }],
    include: { coverMedia: true, gallery: { include: { media: true }, orderBy: { order: 'asc' } }, category: true },
  });
  const categories = await prisma.portfolioCategory.findMany({ where: { visible: true }, orderBy: { order: 'asc' } });
  res.json({ items, categories });
});

publicRouter.get('/portfolio/:slug', async (req, res) => {
  const item = await prisma.portfolioItem.findFirst({ where: { slug: req.params.slug, ...published }, include: { coverMedia: true, gallery: { include: { media: true }, orderBy: { order: 'asc' } }, category: true, blocks: { orderBy: { order: 'asc' } } } });
  if (!item) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(item);
});

publicRouter.get('/testimonials', async (_req, res) => {
  const items = await prisma.testimonial.findMany({ where: published, orderBy: [{ featured: 'desc' }, { displayOrder: 'asc' }], include: { dentistPhotoMedia: true, videoMedia: true, relatedService: true } });
  res.json(items);
});

publicRouter.get('/interviews', async (_req, res) => {
  const items = await prisma.interview.findMany({ where: published, orderBy: [{ featured: 'desc' }, { publishedAt: 'desc' }], include: { guestPhotoMedia: true, coverMedia: true, videoMedia: true } });
  res.json(items);
});

publicRouter.get('/interviews/:slug', async (req, res) => {
  const item = await prisma.interview.findFirst({ where: { slug: req.params.slug, ...published }, include: { guestPhotoMedia: true, coverMedia: true, videoMedia: true, services: { include: { service: true } }, portfolio: { include: { portfolioItem: true } } } });
  if (!item) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(item);
});

publicRouter.get('/articles', async (_req, res) => {
  const items = await prisma.article.findMany({ where: published, orderBy: [{ featured: 'desc' }, { publishedAt: 'desc' }], include: { coverMedia: true } });
  res.json(items);
});

publicRouter.get('/articles/:slug', async (req, res) => {
  const item = await prisma.article.findFirst({ where: { slug: req.params.slug, ...published }, include: { coverMedia: true, blocks: { orderBy: { order: 'asc' } } } });
  if (!item) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(item);
});

publicRouter.get('/pages/:slug', async (req, res) => {
  const page = await prisma.sitePage.findFirst({ where: { slug: req.params.slug, ...published, visible: true }, include: { sections: { where: { visible: true }, orderBy: { order: 'asc' }, include: { blocks: { orderBy: { order: 'asc' } } } } } });
  if (!page) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(page);
});

publicRouter.get('/comments', async (req, res) => {
  const contentType = typeof req.query.contentType === 'string' ? req.query.contentType : '';
  const contentId = typeof req.query.contentId === 'string' ? req.query.contentId : '';
  if (!contentType || !contentId) { res.json([]); return; }
  const items = await prisma.comment.findMany({ where: { contentType, contentId, status: 'APPROVED', spam: false }, orderBy: { createdAt: 'desc' }, take: 100 });
  res.json(items.map((c) => ({ id: c.id, displayName: c.displayName, body: c.body, createdAt: c.createdAt })));
});

const commentSchema = z.object({
  contentType: z.enum(['PORTFOLIO', 'ARTICLE', 'INTERVIEW', 'POST']),
  contentId: z.string().min(1).max(120),
  displayName: z.string().min(1).max(120),
  email: z.string().email().max(255).optional().or(z.literal('')),
  body: z.string().min(1).max(4000),
  honeypot: z.string().max(0).optional(),
});

publicRouter.post('/comments', commentLimiter, async (req, res) => {
  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  if (parsed.data.honeypot) { res.status(201).json({ ok: true }); return; }
  const settings = await prisma.businessSettings.findUnique({ where: { id: 'main' } });
  const commentSettings = (settings?.commentSettings ?? {}) as { allowedTypes?: string[]; requireApproval?: boolean; autoPublish?: boolean };
  const allowedTypes = commentSettings.allowedTypes ?? ['PORTFOLIO', 'ARTICLE', 'INTERVIEW', 'POST'];
  if (!allowedTypes.includes(parsed.data.contentType)) { res.status(403).json({ error: 'COMMENTS_DISABLED' }); return; }
  const requireApproval = commentSettings.requireApproval !== false && commentSettings.autoPublish !== true;
  const commentsEnabled = await isCommentsEnabled(parsed.data.contentType, parsed.data.contentId);
  if (!commentsEnabled) { res.status(403).json({ error: 'COMMENTS_DISABLED' }); return; }
  await prisma.comment.create({
    data: {
      contentType: parsed.data.contentType,
      contentId: parsed.data.contentId,
      displayName: sanitizePlainText(parsed.data.displayName),
      email: parsed.data.email ? sanitizePlainText(parsed.data.email) : null,
      body: sanitizePlainText(parsed.data.body),
      status: requireApproval ? 'PENDING' : 'APPROVED',
      ip: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    },
  });
  res.status(201).json({ ok: true, status: requireApproval ? 'PENDING' : 'APPROVED' });
});

async function isCommentsEnabled(contentType: string, contentId: string): Promise<boolean> {
  if (contentType === 'PORTFOLIO') return (await prisma.portfolioItem.findUnique({ where: { id: contentId } }))?.commentsEnabled ?? false;
  if (contentType === 'ARTICLE') return (await prisma.article.findUnique({ where: { id: contentId } }))?.commentsEnabled ?? false;
  if (contentType === 'INTERVIEW') return (await prisma.interview.findUnique({ where: { id: contentId } }))?.commentsEnabled ?? false;
  return true;
}

const contactSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(255).optional().or(z.literal('')),
  phone: z.string().max(64).optional().or(z.literal('')),
  clinicName: z.string().max(160).optional().or(z.literal('')),
  message: z.string().min(1).max(5000),
  relatedType: z.string().max(64).optional().or(z.literal('')),
  relatedId: z.string().max(120).optional().or(z.literal('')),
  relatedTitle: z.string().max(255).optional().or(z.literal('')),
  serviceInterest: z.string().max(255).optional().or(z.literal('')),
  offerInterest: z.string().max(255).optional().or(z.literal('')),
  honeypot: z.string().max(0).optional(),
});

publicRouter.post('/contact', contactLimiter, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  if (parsed.data.honeypot) { res.status(201).json({ ok: true }); return; }
  await prisma.contactInquiry.create({
    data: {
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email ? sanitizePlainText(parsed.data.email) : null,
      phone: parsed.data.phone ? sanitizePlainText(parsed.data.phone) : null,
      clinicName: parsed.data.clinicName ? sanitizePlainText(parsed.data.clinicName) : null,
      message: sanitizeRichText(parsed.data.message),
      relatedType: parsed.data.relatedType ? sanitizePlainText(parsed.data.relatedType) : null,
      relatedId: parsed.data.relatedId ? sanitizePlainText(parsed.data.relatedId) : null,
      relatedTitle: parsed.data.relatedTitle ? sanitizePlainText(parsed.data.relatedTitle) : null,
      serviceInterest: parsed.data.serviceInterest ? sanitizePlainText(parsed.data.serviceInterest) : null,
      offerInterest: parsed.data.offerInterest ? sanitizePlainText(parsed.data.offerInterest) : null,
      ip: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    },
  });
  res.status(201).json({ ok: true });
});

publicRouter.get('/sitemap.xml', async (req, res) => {
  await expireOffers();
  const base = process.env.APP_URL ?? `${req.protocol}://${req.get('host')}`;
  const [services, portfolio, interviews, articles, offers, pages] = await Promise.all([
    prisma.service.findMany({ where: published, select: { slug: true, updatedAt: true } }),
    prisma.portfolioItem.findMany({ where: published, select: { slug: true, updatedAt: true } }),
    prisma.interview.findMany({ where: published, select: { slug: true, updatedAt: true } }),
    prisma.article.findMany({ where: published, select: { slug: true, updatedAt: true } }),
    prisma.offer.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    prisma.sitePage.findMany({ where: { ...published, visible: true }, select: { slug: true, updatedAt: true } }),
  ]);
  const urls = [
    `${base}/`, `${base}/services`, `${base}/pricing`, `${base}/offers`, `${base}/portfolio`, `${base}/testimonials`, `${base}/interviews`, `${base}/articles`, `${base}/about`, `${base}/contact`,
    ...services.map((x) => `${base}/services/${x.slug}`),
    ...portfolio.map((x) => `${base}/portfolio/${x.slug}`),
    ...interviews.map((x) => `${base}/interviews/${x.slug}`),
    ...articles.map((x) => `${base}/articles/${x.slug}`),
    ...offers.map((x) => `${base}/offers/${x.slug}`),
    ...pages.map((x) => `${base}/pages/${x.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>`;
  res.set('Content-Type', 'application/xml').send(xml);
});
