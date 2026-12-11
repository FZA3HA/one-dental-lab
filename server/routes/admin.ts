import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireCsrf, requirePermission, requireOwner, hasPermission, audit, hashPassword, revokeAllSessions } from '../auth.js';
import { PERMISSIONS } from '../permissions.js';
import { seedAll } from '../seed.js';
import { sanitizePlainText } from '../sanitize.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireCsrf);

const MAX_EMPLOYEES = 5;
const MAX_ACCOUNTANTS = 2;

adminRouter.get('/dashboard', requirePermission('view_dashboard'), async (req, res) => {
  await prisma.offer.updateMany({ where: { status: { in: ['PUBLISHED', 'SCHEDULED'] }, endAt: { not: null, lt: new Date() } }, data: { status: 'EXPIRED' } });
  const [services, activeOffers, expiredOffers, portfolio, testimonials, interviews, pendingComments, recentInquiries, recentAudit] = await Promise.all([
    prisma.service.count({ where: { status: 'PUBLISHED' } }),
    prisma.offer.count({ where: { status: 'PUBLISHED', OR: [{ endAt: null }, { endAt: { gt: new Date() } }] } }),
    prisma.offer.count({ where: { status: 'EXPIRED' } }),
    prisma.portfolioItem.count({ where: { status: 'PUBLISHED' } }),
    prisma.testimonial.count({ where: { status: 'PUBLISHED' } }),
    prisma.interview.count({ where: { status: 'PUBLISHED' } }),
    prisma.comment.count({ where: { status: 'PENDING' } }),
    prisma.contactInquiry.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
    prisma.auditLog.findMany({ take: 8, orderBy: { createdAt: 'desc' }, include: { user: { select: { username: true, displayName: true } } } }),
  ]);
  const canFinance = hasPermission(req.user, 'view_financial_dashboard') || hasPermission(req.user, 'view_financial_summaries');
  let financial: Record<string, unknown> | null = null;
  if (canFinance) {
    const [invoices, payments, expenses] = await Promise.all([
      prisma.invoice.count({ where: { voided: false } }),
      prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'COMPLETED' } }),
      prisma.expense.aggregate({ _sum: { amount: true }, where: { voided: false } }),
    ]);
    financial = { invoices, paymentsTotal: payments._sum.amount?.toString() ?? '0', expensesTotal: expenses._sum.amount?.toString() ?? '0' };
  }
  res.json({
    user: req.user,
    counts: { services, activeOffers, expiredOffers, portfolio, testimonials, interviews, pendingComments, recentInquiries, recentAudit },
    recentInquiries, recentAudit, financial,
  });
});

adminRouter.get('/settings', requirePermission('view_business_settings', 'edit_business_biography', 'edit_contact_info', 'edit_logo'), async (_req, res) => {
  const settings = await prisma.businessSettings.findUnique({ where: { id: 'main' }, include: { logoMedia: true, faviconMedia: true, ogImageMedia: true } });
  res.json(settings ?? {});
});

adminRouter.put('/settings', requirePermission('view_business_settings', 'edit_business_biography', 'edit_contact_info', 'edit_logo'), async (req, res) => {
  const allowed = ['name','legalName','logoMediaId','faviconMediaId','biography','biographyAr','businessIntro','businessIntroAr','mission','missionAr','experience','phone','whatsapp','email','address','addressAr','mapsLink','workingHours','social','contactInstructions','contactInstructionsAr','contactCta','contactCtaAr','defaultLanguage','direction','currency','timezone','footerContent','footerContentAr','canonicalUrl','seoTitle','seoDescription','ogImageMediaId','robots','maintenanceMode','commentSettings','homepageConfig','navigationVisible'];
  const data: Record<string, unknown> = {};
  const src = (req.body ?? {}) as Record<string, unknown>;
  for (const key of allowed) {
    if (!(key in src)) continue;
    const v = src[key];
    if (['phone'].includes(key)) data[key] = Array.isArray(v) ? v.map(String) : [];
    else if (['workingHours','social','commentSettings','homepageConfig'].includes(key)) data[key] = v ?? {};
    else if (['maintenanceMode','navigationVisible'].includes(key)) data[key] = v === true || v === 'true';
    else data[key] = v === '' ? null : typeof v === 'string' ? sanitizePlainText(v) : v;
  }
  const saved = await prisma.businessSettings.upsert({ where: { id: 'main' }, update: data, create: { id: 'main', name: '1D | ONE DENTAL LAB', ...data } });
  await audit({ req, action: 'BUSINESS_SETTINGS_UPDATED', entityType: 'BusinessSettings', entityId: 'main', metadata: { keys: Object.keys(data) } });
  if (data.logoMediaId !== undefined) await audit({ req, action: 'LOGO_CHANGED', entityType: 'BusinessSettings', entityId: 'main' });
  res.json(saved);
});

adminRouter.get('/manager', requirePermission('view_business_settings', 'edit_business_biography'), async (_req, res) => {
  res.json(await prisma.managerProfile.findUnique({ where: { id: 'main' }, include: { photoMedia: true } }) ?? {});
});

adminRouter.put('/manager', requirePermission('edit_business_biography'), async (req, res) => {
  const schema = z.object({
    name: z.string().max(160).optional(), nameAr: z.string().max(160).optional().or(z.literal('')), photoMediaId: z.string().optional().or(z.literal('')),
    professionalTitle: z.string().max(160).optional().or(z.literal('')), professionalTitleAr: z.string().max(160).optional().or(z.literal('')),
    biography: z.string().max(8000).optional().or(z.literal('')), biographyAr: z.string().max(8000).optional().or(z.literal('')),
    qualifications: z.string().max(4000).optional().or(z.literal('')), experience: z.string().max(4000).optional().or(z.literal('')), publicContact: z.string().max(500).optional().or(z.literal('')),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) data[k] = v === '' ? null : typeof v === 'string' ? sanitizePlainText(v) : v;
  if (data.name === null) data.name = '';
  const saved = await prisma.managerProfile.upsert({ where: { id: 'main' }, update: data, create: { id: 'main', name: '', ...data } });
  await audit({ req, action: 'MANAGER_PROFILE_UPDATED', entityType: 'ManagerProfile', entityId: 'main' });
  res.json(saved);
});

adminRouter.get('/navigation', requirePermission('view_business_settings'), async (_req, res) => {
  res.json(await prisma.siteNavigation.findMany({ orderBy: { order: 'asc' } }));
});

adminRouter.put('/navigation', requirePermission('view_business_settings', 'edit_business_biography'), async (req, res) => {
  const schema = z.object({ items: z.array(z.object({ id: z.string().optional(), label: z.string().min(1).max(120), labelAr: z.string().max(120).optional().or(z.literal('')), href: z.string().min(1).max(500), order: z.number().int(), visible: z.boolean(), parentId: z.string().optional().or(z.literal('')) })) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  await prisma.$transaction(async (tx) => {
    await tx.siteNavigation.deleteMany({});
    for (const item of parsed.data.items) {
      await tx.siteNavigation.create({ data: { label: sanitizePlainText(item.label), labelAr: item.labelAr ? sanitizePlainText(item.labelAr) : null, href: item.href, order: item.order, visible: item.visible, parentId: item.parentId ? item.parentId : null } });
    }
  });
  await audit({ req, action: 'NAVIGATION_UPDATED', entityType: 'SiteNavigation' });
  res.json({ ok: true });
});

adminRouter.get('/permissions', requirePermission('view_dashboard'), async (_req, res) => { res.json(PERMISSIONS); });

adminRouter.get('/users', requireOwner, async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' }, include: { permissions: { include: { permission: true } }, profilePhotoMedia: true } });
  res.json(users.map(safeUser));
});

adminRouter.post('/users', requireOwner, async (req, res) => {
  await seedAll();
  const schema = z.object({
    username: z.string().min(3).max(64).regex(/^[a-zA-Z0-9._-]+$/),
    displayName: z.string().min(1).max(120),
    password: z.string().min(12).max(512),
    role: z.enum(['EMPLOYEE', 'ACCOUNTANT']),
    profilePhotoMediaId: z.string().optional().or(z.literal('')),
    permissions: z.array(z.string()).default([]),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION', message: 'Invalid account.' }); return; }
  const username = parsed.data.username.toLowerCase();
  if (await prisma.user.findUnique({ where: { username } })) { res.status(409).json({ error: 'USERNAME_TAKEN' }); return; }
  const role = parsed.data.role;
  const limit = role === 'EMPLOYEE' ? MAX_EMPLOYEES : MAX_ACCOUNTANTS;
  const count = await prisma.user.count({ where: { role, status: { not: 'DEACTIVATED' } } });
  if (count >= limit) { res.status(403).json({ error: 'ACCOUNT_LIMIT', message: `Maximum ${limit} ${role.toLowerCase()} accounts.` }); return; }
  const validKeys = new Set<string>(PERMISSIONS.map((p) => p.key));
  const perms = parsed.data.permissions.filter((k) => validKeys.has(k));
  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { username, displayName: sanitizePlainText(parsed.data.displayName), passwordHash: hashPassword(parsed.data.password), role, status: 'ACTIVE', profilePhotoMediaId: parsed.data.profilePhotoMediaId ? parsed.data.profilePhotoMediaId : null, createdById: req.user!.id } });
    const permissions = await tx.permission.findMany({ where: { key: { in: perms } } });
    for (const p of permissions) await tx.userPermission.create({ data: { userId: user.id, permissionId: p.id, granted: true } });
    return user;
  });
  await audit({ req, action: 'ACCOUNT_CREATED', entityType: 'User', entityId: created.id, metadata: { role, permissions: perms } });
  res.status(201).json(safeUser({ ...created, permissions: [], profilePhotoMedia: null }));
});

adminRouter.patch('/users/:id', requireOwner, async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: (req.params.id as string) } });
  if (!target) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (target.role === 'OWNER' && target.isPrimary) { res.status(403).json({ error: 'PROTECTED_OWNER' }); return; }
  const schema = z.object({ displayName: z.string().min(1).max(120).optional(), status: z.enum(['ACTIVE','SUSPENDED','DEACTIVATED']).optional(), profilePhotoMediaId: z.string().optional().or(z.literal('')), role: z.enum(['EMPLOYEE','ACCOUNTANT']).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  if (parsed.data.role && parsed.data.role !== target.role) {
    const limit = parsed.data.role === 'EMPLOYEE' ? MAX_EMPLOYEES : MAX_ACCOUNTANTS;
    const count = await prisma.user.count({ where: { role: parsed.data.role, status: { not: 'DEACTIVATED' }, id: { not: target.id } } });
    if (count >= limit) { res.status(403).json({ error: 'ACCOUNT_LIMIT' }); return; }
  }
  const data: Record<string, unknown> = {};
  if (parsed.data.displayName !== undefined) data.displayName = sanitizePlainText(parsed.data.displayName);
  if (parsed.data.status !== undefined) data.status = parsed.data.status;
  if (parsed.data.profilePhotoMediaId !== undefined) data.profilePhotoMediaId = parsed.data.profilePhotoMediaId ? parsed.data.profilePhotoMediaId : null;
  if (parsed.data.role !== undefined) data.role = parsed.data.role;
  const updated = await prisma.user.update({ where: { id: target.id }, data });
  if (parsed.data.status === 'SUSPENDED' || parsed.data.status === 'DEACTIVATED') await revokeAllSessions(target.id);
  await audit({ req, action: 'ACCOUNT_UPDATED', entityType: 'User', entityId: target.id, metadata: data });
  res.json(safeUser({ ...updated, permissions: [], profilePhotoMedia: null }));
});

adminRouter.delete('/users/:id', requireOwner, async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: (req.params.id as string) } });
  if (!target) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (target.role === 'OWNER') { res.status(403).json({ error: 'PROTECTED_OWNER' }); return; }
  await prisma.user.delete({ where: { id: target.id } });
  await audit({ req, action: 'ACCOUNT_DELETED', entityType: 'User', entityId: target.id, metadata: { username: target.username, role: target.role } });
  res.json({ ok: true });
});

adminRouter.post('/users/:id/reset-password', requireOwner, async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: (req.params.id as string) } });
  if (!target) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (target.role === 'OWNER' && target.isPrimary && target.id !== req.user!.id) { res.status(403).json({ error: 'PROTECTED_OWNER' }); return; }
  const schema = z.object({ password: z.string().min(12).max(512) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  await prisma.user.update({ where: { id: target.id }, data: { passwordHash: hashPassword(parsed.data.password), passwordChangedAt: new Date(), failedLoginAttempts: 0, lockedUntil: null } });
  await revokeAllSessions(target.id);
  await audit({ req, action: 'PASSWORD_RESET', entityType: 'User', entityId: target.id });
  res.json({ ok: true });
});

adminRouter.get('/users/:id/permissions', requireOwner, async (req, res) => {
  const rows = await prisma.userPermission.findMany({ where: { userId: (req.params.id as string) }, include: { permission: true } });
  res.json(rows.map((r) => ({ key: r.permission.key, granted: r.granted })));
});

adminRouter.put('/users/:id/permissions', requireOwner, async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: (req.params.id as string) } });
  if (!target) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (target.role === 'OWNER') { res.status(403).json({ error: 'PROTECTED_OWNER' }); return; }
  if (target.id === req.user!.id) { res.status(403).json({ error: 'SELF_ELEVATION_DENIED' }); return; }
  const schema = z.object({ permissions: z.array(z.object({ key: z.string(), granted: z.boolean() })) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const valid = await prisma.permission.findMany({ where: { key: { in: parsed.data.permissions.map((p) => p.key) } } });
  const byKey = new Map(valid.map((p) => [p.key, p.id]));
  await prisma.$transaction(async (tx) => {
    await tx.userPermission.deleteMany({ where: { userId: target.id } });
    for (const p of parsed.data.permissions) {
      const permissionId = byKey.get(p.key);
      if (!permissionId) continue;
      await tx.userPermission.create({ data: { userId: target.id, permissionId, granted: p.granted } });
    }
  });
  await audit({ req, action: 'PERMISSIONS_CHANGED', entityType: 'User', entityId: target.id, metadata: { permissions: parsed.data.permissions } });
  res.json({ ok: true });
});

adminRouter.get('/audit', requireOwner, async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize ?? 50)));
  const where = typeof req.query.action === 'string' ? { action: req.query.action } : {};
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize, include: { user: { select: { username: true, displayName: true, role: true } } } }),
    prisma.auditLog.count({ where }),
  ]);
  res.json({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

function safeUser(u: {
  id: string; username: string; displayName: string; role: string; status: string; isPrimary: boolean; createdAt: Date; updatedAt: Date; lastLoginAt: Date | null;
  permissions?: { granted: boolean; permission: { key: string } }[]; profilePhotoMedia?: unknown;
}) {
  return {
    id: u.id, username: u.username, displayName: u.displayName, role: u.role, status: u.status, isPrimary: u.isPrimary,
    createdAt: u.createdAt, updatedAt: u.updatedAt, lastLoginAt: u.lastLoginAt,
    permissions: (u.permissions ?? []).filter((p) => p.granted).map((p) => p.permission.key),
    profilePhotoMedia: u.profilePhotoMedia ?? null,
  };
}
