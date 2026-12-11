import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth, requireCsrf, audit } from '../auth.js';
import { sanitizePlainText, sanitizeRichText, slugify } from '../sanitize.js';

export type ResourceDef = {
  model: string;
  permission: string;
  createPermission?: string;
  editPermission?: string;
  deletePermission?: string;
  publishPermission?: string;
  allowedFields: string[];
  dateFields?: string[];
  decimalFields?: string[];
  intFields?: string[];
  boolFields?: string[];
  jsonFields?: string[];
  stringArrayFields?: string[];
  richTextFields?: string[];
  searchFields?: string[];
  orderBy?: Record<string, 'asc' | 'desc'>;
  include?: Record<string, unknown>;
  slugFrom?: string;
  statusField?: string;
};

type Delegate = {
  findMany: (args?: unknown) => Promise<unknown[]>;
  findUnique: (args: { where: { id: string }; include?: unknown }) => Promise<unknown | null>;
  findFirst: (args?: unknown) => Promise<unknown | null>;
  create: (args: { data: Record<string, unknown> }) => Promise<unknown>;
  update: (args: { where: { id: string }; data: Record<string, unknown> }) => Promise<unknown>;
  delete: (args: { where: { id: string } }) => Promise<unknown>;
  count: (args?: unknown) => Promise<number>;
};

const RESOURCES: Record<string, ResourceDef> = {
  services: {
    model: 'service', permission: 'manage_services', createPermission: 'create_services', editPermission: 'edit_services', deletePermission: 'delete_services', publishPermission: 'publish_content',
    allowedFields: ['slug','name','nameAr','shortDescription','shortDescriptionAr','description','descriptionAr','price','previousPrice','currency','unit','categoryId','availability','displayOrder','featured','status','pricingNotes','additionalInfo','seoTitle','seoDescription','videoUrl'],
    dateFields: [], decimalFields: ['price','previousPrice'], intFields: ['displayOrder'], boolFields: ['availability','featured'],
    richTextFields: ['description','descriptionAr','shortDescription','shortDescriptionAr','additionalInfo','pricingNotes'],
    searchFields: ['name','nameAr','slug','shortDescription'], orderBy: { displayOrder: 'asc' },
    include: { category: true, features: { orderBy: { order: 'asc' } }, media: { include: { media: true } } }, slugFrom: 'name', statusField: 'status',
  },
  'service-categories': {
    model: 'serviceCategory', permission: 'manage_services', allowedFields: ['slug','name','nameAr','description','descriptionAr','order','visible'], intFields: ['order'], boolFields: ['visible'], searchFields: ['name','nameAr','slug'], orderBy: { order: 'asc' }, slugFrom: 'name',
  },
  offers: {
    model: 'offer', permission: 'manage_offers', createPermission: 'create_offers', editPermission: 'edit_offers', deletePermission: 'delete_offers', publishPermission: 'publish_offers',
    allowedFields: ['slug','title','titleAr','description','descriptionAr','promotionalMediaId','videoMediaId','videoUrl','discountAmount','discountPercent','previousPrice','newPrice','currency','conditions','conditionsAr','startAt','endAt','timezone','status','featured','displayOrder','seoTitle','seoDescription'],
    dateFields: ['startAt','endAt'], decimalFields: ['discountAmount','discountPercent','previousPrice','newPrice'], intFields: ['displayOrder'], boolFields: ['featured'],
    richTextFields: ['description','descriptionAr','conditions','conditionsAr'], searchFields: ['title','titleAr','slug'], orderBy: { displayOrder: 'asc' }, slugFrom: 'title', statusField: 'status',
  },
  portfolio: {
    model: 'portfolioItem', permission: 'manage_portfolio', allowedFields: ['slug','title','titleAr','description','descriptionAr','serviceCategory','technicalDetails','technicalDetailsAr','categoryId','featured','status','displayOrder','coverMediaId','videoUrl','seoTitle','seoDescription','commentsEnabled'],
    intFields: ['displayOrder'], boolFields: ['featured','commentsEnabled'], richTextFields: ['description','descriptionAr','technicalDetails','technicalDetailsAr'], searchFields: ['title','titleAr','slug'], orderBy: { displayOrder: 'asc' }, slugFrom: 'title', statusField: 'status',
    include: { coverMedia: true, gallery: { orderBy: { order: 'asc' }, include: { media: true } }, category: true },
  },
  'portfolio-categories': {
    model: 'portfolioCategory', permission: 'manage_portfolio', allowedFields: ['slug','name','nameAr','description','order','visible'], intFields: ['order'], boolFields: ['visible'], searchFields: ['name','nameAr','slug'], orderBy: { order: 'asc' }, slugFrom: 'name',
  },
  testimonials: {
    model: 'testimonial', permission: 'manage_testimonials', allowedFields: ['dentistName','dentistNameAr','dentistPhotoMediaId','clinicName','professionalTitle','review','reviewAr','rating','videoMediaId','videoUrl','relatedServiceId','status','featured','displayOrder'],
    intFields: ['rating','displayOrder'], boolFields: ['featured'], richTextFields: ['review','reviewAr'], searchFields: ['dentistName','clinicName','review'], orderBy: { displayOrder: 'asc' }, statusField: 'status',
  },
  interviews: {
    model: 'interview', permission: 'manage_interviews', allowedFields: ['slug','title','titleAr','guestName','guestNameAr','guestPhotoMediaId','guestProfessionalInfo','coverMediaId','videoMediaId','videoUrl','description','descriptionAr','publishedAt','transcript','questionsAnswers','featured','status','seoTitle','seoDescription','commentsEnabled'],
    dateFields: ['publishedAt'], boolFields: ['featured','commentsEnabled'], jsonFields: ['questionsAnswers'], richTextFields: ['description','descriptionAr','transcript'], searchFields: ['title','guestName','slug'], orderBy: { publishedAt: 'desc' }, slugFrom: 'title', statusField: 'status',
  },
  articles: {
    model: 'article', permission: 'manage_articles', createPermission: 'create_content', editPermission: 'edit_content', publishPermission: 'publish_content',
    allowedFields: ['slug','title','titleAr','excerpt','excerptAr','body','bodyAr','coverMediaId','author','publishedAt','status','featured','seoTitle','seoDescription','commentsEnabled'],
    dateFields: ['publishedAt'], boolFields: ['featured','commentsEnabled'], richTextFields: ['body','bodyAr','excerpt','excerptAr'], searchFields: ['title','titleAr','excerpt'], orderBy: { publishedAt: 'desc' }, slugFrom: 'title', statusField: 'status',
  },
  comments: {
    model: 'comment', permission: 'manage_comments', deletePermission: 'delete_comments', allowedFields: ['status','spam','reported','moderationMetadata','body','displayName'],
    boolFields: ['spam','reported'], jsonFields: ['moderationMetadata'], searchFields: ['body','displayName'], orderBy: { createdAt: 'desc' }, statusField: 'status',
  },
  inquiries: {
    model: 'contactInquiry', permission: 'view_inquiries', editPermission: 'respond_to_inquiries', allowedFields: ['status','respondedAt','response'],
    dateFields: ['respondedAt'], searchFields: ['name','email','clinicName','message','relatedTitle'], orderBy: { createdAt: 'desc' }, statusField: 'status',
  },
  'media': {
    model: 'mediaAsset', permission: 'manage_media_library', editPermission: 'edit_media', deletePermission: 'delete_media',
    allowedFields: ['alt','caption','kind','externalUrl','tags'], stringArrayFields: ['tags'], searchFields: ['filename','originalFilename','alt','caption'], orderBy: { createdAt: 'desc' },
  },
  pages: {
    model: 'sitePage', permission: 'manage_articles', allowedFields: ['slug','title','titleAr','status','seoTitle','seoDescription','visible'], boolFields: ['visible'], searchFields: ['title','slug'], orderBy: { createdAt: 'desc' }, slugFrom: 'title', statusField: 'status',
  },
  navigation: {
    model: 'siteNavigation', permission: 'view_business_settings', allowedFields: ['label','labelAr','href','order','visible','parentId'], intFields: ['order'], boolFields: ['visible'], searchFields: ['label','href'], orderBy: { order: 'asc' },
  },
  'expense-categories': {
    model: 'expenseCategory', permission: 'manage_expense_categories', allowedFields: ['name','nameAr','description'], searchFields: ['name','nameAr'], orderBy: { createdAt: 'desc' },
  },
};

export const adminCrudRouter = Router();
adminCrudRouter.use(requireAuth, requireCsrf);

function delegate(model: string): Delegate {
  return (prisma as unknown as Record<string, Delegate>)[model];
}

function resourceOr404(name: string): ResourceDef | null {
  return RESOURCES[name] ?? null;
}

adminCrudRouter.get('/resources/:resource', async (req, res) => {
  const def = resourceOr404(req.params.resource);
  if (!def) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!requirePerm(req.user!, def.permission, def.editPermission)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize ?? 25)));
  const search = typeof req.query.search === 'string' ? req.query.search : '';
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const where: Record<string, unknown> = {};
  if (search && def.searchFields?.length) {
    where.OR = def.searchFields.map((f) => ({ [f]: { contains: search, mode: 'insensitive' } }));
  }
  if (status && def.statusField) where[def.statusField] = status;
  const orderBy = def.orderBy ?? { createdAt: 'desc' };
  const d = delegate(def.model);
  const [items, total] = await Promise.all([
    d.findMany({ where, orderBy, skip: (page - 1) * pageSize, take: pageSize, include: def.include }),
    d.count({ where }),
  ]);
  res.json({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

adminCrudRouter.get('/resources/:resource/:id', async (req, res) => {
  const def = resourceOr404(req.params.resource);
  if (!def) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!requirePerm(req.user!, def.permission, def.editPermission)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const item = await delegate(def.model).findUnique({ where: { id: req.params.id }, include: def.include });
  if (!item) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(item);
});

adminCrudRouter.post('/resources/:resource', async (req, res) => {
  const def = resourceOr404(req.params.resource);
  if (!def) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!requirePerm(req.user!, def.permission, def.createPermission)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const data = prepareData(def, req.body, true);
  if (def.slugFrom && !data.slug && typeof data[def.slugFrom] === 'string') data.slug = await uniqueSlug(def.model, slugify(String(data[def.slugFrom])));
  const supportsCreatedBy = ['service','offer','mediaAsset','invoice','payment','expense','financialRecord'].includes(def.model);
  const created = await delegate(def.model).create({ data: { ...data, ...(supportsCreatedBy ? { createdById: req.user!.id } : {}) } as Record<string, unknown> });
  await audit({ req, action: `${def.model.toUpperCase()}_CREATED`, entityType: def.model, entityId: (created as { id?: string }).id ?? null });
  res.status(201).json(created);
});

adminCrudRouter.patch('/resources/:resource/:id', async (req, res) => {
  const def = resourceOr404(req.params.resource);
  if (!def) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!requirePerm(req.user!, def.permission, def.editPermission)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const data = prepareData(def, req.body, false);
  const updated = await delegate(def.model).update({ where: { id: req.params.id }, data });
  await audit({ req, action: `${def.model.toUpperCase()}_UPDATED`, entityType: def.model, entityId: req.params.id });
  res.json(updated);
});

adminCrudRouter.delete('/resources/:resource/:id', async (req, res) => {
  const def = resourceOr404(req.params.resource);
  if (!def) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!requirePerm(req.user!, def.permission, def.deletePermission)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  await delegate(def.model).delete({ where: { id: req.params.id } });
  await audit({ req, action: `${def.model.toUpperCase()}_DELETED`, entityType: def.model, entityId: req.params.id });
  res.json({ ok: true });
});

adminCrudRouter.post('/resources/:resource/:id/status', async (req, res) => {
  const def = resourceOr404(req.params.resource);
  if (!def || !def.statusField) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!requirePerm(req.user!, def.permission, def.publishPermission, def.editPermission)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const status = req.body?.status;
  if (typeof status !== 'string') { res.status(400).json({ error: 'VALIDATION' }); return; }
  const updated = await delegate(def.model).update({ where: { id: req.params.id }, data: { [def.statusField]: status } });
  await audit({ req, action: `${def.model.toUpperCase()}_STATUS_CHANGED`, entityType: def.model, entityId: req.params.id, metadata: { status } });
  res.json(updated);
});

function requirePerm(user: { role: string; permissions: string[]; status: string }, ...keys: (string | undefined)[]): boolean {
  if (user.status !== 'ACTIVE') return false;
  if (user.role === 'OWNER') return true;
  return keys.some((k) => k && user.permissions.includes(k));
}

function prepareData(def: ResourceDef, body: unknown, _isCreate: boolean): Record<string, unknown> {
  const src = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of def.allowedFields) {
    if (!(field in src)) continue;
    if (field === '__proto__' || field === 'constructor' || field === 'prototype') continue;
    const value = src[field];
    out[field] = convertField(def, field, value);
  }
  if ('status' in out && typeof out.status === 'string') out.status = out.status.toUpperCase();
  if ('kind' in out && typeof out.kind === 'string') out.kind = out.kind.toUpperCase();
  return out;
}

function convertField(def: ResourceDef, field: string, value: unknown): unknown {
  if (value === null || value === '' && !def.richTextFields?.includes(field) && !def.stringArrayFields?.includes(field)) {
    return isNullableScalar(field) ? null : value === '' ? '' : null;
  }
  if (value === undefined) return undefined;
  if (def.dateFields?.includes(field)) {
    if (value === null || value === '') return null;
    const d = new Date(String(value));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (def.decimalFields?.includes(field)) {
    if (value === null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? String(value) : null;
  }
  if (def.intFields?.includes(field)) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.trunc(n) : 0;
  }
  if (def.boolFields?.includes(field)) return value === true || value === 'true' || value === 1 || value === '1';
  if (def.jsonFields?.includes(field)) {
    if (typeof value === 'string') { try { return JSON.parse(value); } catch { return value; } }
    return value;
  }
  if (def.stringArrayFields?.includes(field)) {
    if (Array.isArray(value)) return value.map(String);
    if (typeof value === 'string') return value.split(',').map((s) => s.trim()).filter(Boolean);
    return [];
  }
  if (typeof value === 'string') {
    if (def.richTextFields?.includes(field)) return sanitizeRichText(value);
    return sanitizePlainText(value);
  }
  return value;
}

function isNullableScalar(field: string): boolean {
  return field.endsWith('Id') || field.endsWith('MediaId') || field.endsWith('CategoryId') || field.endsWith('ServiceId') || field.endsWith('MediaId') || field === 'parentId';
}

async function uniqueSlug(model: string, base: string): Promise<string> {
  let slug = base;
  let i = 1;
  while (await delegate(model).findFirst({ where: { slug } })) {
    slug = `${base}-${++i}`;
  }
  return slug;
}
