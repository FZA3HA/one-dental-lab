import { Router } from 'express';
import crypto from 'node:crypto';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireCsrf, requirePermission, audit } from '../auth.js';
import { validateUpload, saveMediaAsset, maxUploadBytes, ALLOWED_MIME, mediaDependents, mediaStorage } from '../media.js';
import { sanitizePlainText } from '../sanitize.js';

export const mediaRouter = Router();
mediaRouter.use(requireAuth, requireCsrf);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxUploadBytes(), files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) { cb(new Error('UNSUPPORTED_FILE_TYPE')); return; }
    cb(null, true);
  },
});

const perm = requirePermission('manage_media_library', 'upload_images', 'upload_videos', 'edit_media');

mediaRouter.post('/', perm, upload.single('file'), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: 'NO_FILE' }); return; }
  const check = validateUpload(req.file);
  if (!check.ok) { res.status(400).json({ error: 'VALIDATION', message: check.error }); return; }
  const kind = req.file.mimetype.startsWith('image/') ? 'IMAGE' : req.file.mimetype.startsWith('video/') ? 'VIDEO' : 'FILE';
  const asset = await saveMediaAsset(req.file, req.user!.id, kind);
  if (typeof req.body?.alt === 'string') await prisma.mediaAsset.update({ where: { id: asset.id }, data: { alt: sanitizePlainText(req.body.alt) } });
  await audit({ req, action: 'MEDIA_UPLOADED', entityType: 'MediaAsset', entityId: asset.id, metadata: { kind, mimeType: asset.mimeType, size: asset.size } });
  res.status(201).json(asset);
});

mediaRouter.post('/link', requirePermission('manage_media_library', 'edit_media', 'upload_videos'), async (req, res) => {
  const schema = z.object({ externalUrl: z.string().url().max(2000), title: z.string().max(255).optional().or(z.literal('')), kind: z.enum(['VIDEO','FILE']).default('VIDEO') });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const id = crypto.randomUUID();
  const asset = await prisma.mediaAsset.create({ data: { kind: parsed.data.kind, filename: parsed.data.title || 'external-link', originalFilename: parsed.data.title || 'external-link', mimeType: 'external', size: 0, storageKey: `external-${id}`, url: parsed.data.externalUrl, externalUrl: parsed.data.externalUrl, createdById: req.user!.id } });
  await audit({ req, action: 'MEDIA_LINK_ADDED', entityType: 'MediaAsset', entityId: asset.id });
  res.status(201).json(asset);
});

mediaRouter.patch('/:id', requirePermission('manage_media_library', 'edit_media'), async (req, res) => {
  const schema = z.object({ alt: z.string().max(1000).optional().or(z.literal('')), caption: z.string().max(1000).optional().or(z.literal('')), tags: z.array(z.string()).optional(), externalUrl: z.string().url().max(2000).optional().or(z.literal('')) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const data: Record<string, unknown> = {};
  if (parsed.data.alt !== undefined) data.alt = parsed.data.alt ? sanitizePlainText(parsed.data.alt) : null;
  if (parsed.data.caption !== undefined) data.caption = parsed.data.caption ? sanitizePlainText(parsed.data.caption) : null;
  if (parsed.data.tags !== undefined) data.tags = parsed.data.tags;
  if (parsed.data.externalUrl !== undefined) data.externalUrl = parsed.data.externalUrl ? parsed.data.externalUrl : null;
  const updated = await prisma.mediaAsset.update({ where: { id: (req.params.id as string) }, data });
  await audit({ req, action: 'MEDIA_UPDATED', entityType: 'MediaAsset', entityId: (req.params.id as string) });
  res.json(updated);
});

mediaRouter.get('/:id/dependencies', requirePermission('manage_media_library', 'edit_media'), async (req, res) => {
  const deps = await mediaDependents((req.params.id as string));
  res.json({ dependencies: deps });
});

mediaRouter.delete('/:id', requirePermission('manage_media_library', 'delete_media'), async (req, res) => {
  const asset = await prisma.mediaAsset.findUnique({ where: { id: (req.params.id as string) } });
  if (!asset) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  const deps = await mediaDependents(asset.id);
  if (deps.length > 0) { res.status(409).json({ error: 'MEDIA_IN_USE', dependencies: deps, message: 'Media is referenced. Replace or clear references before deletion.' }); return; }
  const storage = mediaStorage();
  await storage.remove(asset.storageKey);
  if (asset.thumbnailKey) await storage.remove(asset.thumbnailKey);
  await prisma.mediaAsset.delete({ where: { id: asset.id } });
  await audit({ req, action: 'MEDIA_DELETED', entityType: 'MediaAsset', entityId: asset.id, metadata: { kind: asset.kind } });
  res.json({ ok: true });
});

mediaRouter.use((err: unknown, _req: unknown, res: { status: (n: number) => { json: (b: unknown) => void } }, next: () => void) => {
  if (err instanceof multer.MulterError) { res.status(400).json({ error: 'UPLOAD_ERROR', message: err.message }); return; }
  if (err instanceof Error && err.message === 'UNSUPPORTED_FILE_TYPE') { res.status(400).json({ error: 'UNSUPPORTED_FILE_TYPE' }); return; }
  next();
});
