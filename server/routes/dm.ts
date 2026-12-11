import { Router, type Request, type Response, type NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';


import { prisma } from '../db.js';
import { requireAuth, requireCsrf, audit, hasPermission, type AuthedUser } from '../auth.js';
import { sanitizePlainText } from '../sanitize.js';
import { getOrCreateDirect, sendMessage, markRead, markUnread, markDelivered, inbox, unreadCount, isParticipant, canConverse, assertCanConverseIn } from '../dm.js';
import { emitToUsers, emitToUser } from '../realtime.js';
import { validateUpload, maxUploadBytes, mediaStorage, LocalMediaStorage, S3MediaStorage } from '../media.js';

export const dmRouter = Router();
dmRouter.use(requireAuth, requireCsrf);

async function requireDmAccess(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user: AuthedUser | undefined = req.user; const role = user?.role;
  const allowed = role === 'OWNER' || role === 'USER' || role === 'DENTIST' || (role === 'EMPLOYEE' && hasPermission(user, 'manage_messages'));
  if (!allowed) { res.status(403).json({ error: 'FORBIDDEN', message: 'لا تملك صلاحية استخدام الرسائل.' }); return; }
  try { const current = user ? await prisma.user.findUnique({ where: { id: user.id }, select: { status: true, messagingBanned: true } }) : null; if (!current || current.status !== 'ACTIVE' || current.messagingBanned) { res.status(403).json({ error: 'FORBIDDEN' }); return; } next(); } catch (e) { next(e); }
}
dmRouter.use(requireDmAccess);

const sendLimiter = rateLimit({ windowMs: 60_000, limit: process.env.NODE_ENV === 'test' ? 1000 : 30, standardHeaders: true, legacyHeaders: false });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxUploadBytes(), files: 1 } });
function uploadSingle(req: Request, res: Response, next: NextFunction): void {
  upload.single('file')(req, res, (err: unknown) => { if (err) { const code = (err as { code?: string }).code; res.status(400).json({ error: 'VALIDATION', message: code === 'LIMIT_FILE_SIZE' ? 'الملف أكبر من الحد المسموح.' : 'تعذر رفع الملف.' }); return; } next(); });
}

const participantSelect = { id: true, username: true, displayName: true, role: true, status: true, profilePhotoMediaId: true, profilePhotoMedia: { select: { id: true, url: true, alt: true } } };

dmRouter.get('/recipients', async (req, res) => {
  const q = typeof req.query.q === 'string' ? sanitizePlainText(req.query.q) : '';
  const callerRole = req.user!.role; const recipientRoles = callerRole === 'OWNER' ? ['USER', 'DENTIST', 'EMPLOYEE'] : callerRole === 'EMPLOYEE' ? ['OWNER', 'USER', 'DENTIST'] : ['OWNER'];
  const users = await prisma.user.findMany({
    where: { id: { not: req.user!.id }, status: 'ACTIVE', messagingBanned: false, role: { in: recipientRoles as ('OWNER' | 'EMPLOYEE' | 'USER' | 'DENTIST')[] }, AND: q ? [{ OR: [{ username: { contains: q, mode: 'insensitive' } }, { displayName: { contains: q, mode: 'insensitive' } }] }] : [] },
    orderBy: [{ displayName: 'asc' }], take: 50, select: participantSelect,
  });
  res.json(users);
});
dmRouter.get('/users', async (req, res) => { const users = await prisma.user.findMany({ where: { id: { not: req.user!.id }, status: 'ACTIVE', messagingBanned: false, role: { in: ['OWNER', 'USER', 'DENTIST', 'EMPLOYEE'] } }, orderBy: { displayName: 'asc' }, take: 100, select: participantSelect }); res.json(users); });
dmRouter.get('/lab', async (_req, res) => { const lab = await prisma.user.findFirst({ where: { role: 'OWNER', status: 'ACTIVE' }, orderBy: { isPrimary: 'desc' }, select: participantSelect }); res.json(lab); });
dmRouter.get('/lab-conversation', async (req, res) => { const lab = await prisma.user.findFirst({ where: { role: 'OWNER', status: 'ACTIVE' }, orderBy: { isPrimary: 'desc' }, select: { id: true } }); if (!lab || !(await canConverse(req.user!.id, lab.id))) { res.status(404).json({ error: 'NOT_FOUND' }); return; } res.json(await getOrCreateDirect(req.user!.id, lab.id)); });

dmRouter.get('/inbox', async (req, res) => { res.json(await inbox(req.user!.id)); });
dmRouter.get('/conversations', async (req, res) => { const items = await inbox(req.user!.id); res.json(req.query.archived === 'true' ? items.filter((x) => x.archived) : items.filter((x) => !x.archived)); });
dmRouter.get('/conversations/:id', async (req, res) => {
  const id = req.params.id as string; if (!(await isParticipant(req.user!.id, id))) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const conversation = await prisma.conversation.findUnique({ where: { id }, include: { participants: { include: { user: { select: participantSelect } } } } });
  if (!conversation) { res.status(404).json({ error: 'NOT_FOUND' }); return; } res.json(conversation);
});
dmRouter.get('/conversations/:id/messages', async (req, res) => {
  const id = req.params.id as string; if (!(await isParticipant(req.user!.id, id))) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const take = Math.min(100, Math.max(1, Number(req.query.limit ?? 50))); const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
  const messages = await prisma.message.findMany({ where: { conversationId: id, deletedAt: null, ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}) }, orderBy: { createdAt: 'desc' }, take, include: { attachments: true, sender: { select: participantSelect }, receiver: { select: participantSelect }, replyTo: { select: { id: true, text: true, senderId: true } } } });
  res.json(messages.reverse());
});

dmRouter.post('/conversations', async (req, res) => {
  const recipientId = String((req.body as { recipientId?: string }).recipientId ?? ''); if (!recipientId) { res.status(400).json({ error: 'RECIPIENT_REQUIRED' }); return; }
  try { const conversation = await getOrCreateDirect(req.user!.id, recipientId); emitToUser(recipientId, 'conversation.updated', conversation); res.status(201).json(conversation); }
  catch { res.status(403).json({ error: 'RECIPIENT_NOT_ALLOWED' }); }
});
dmRouter.post('/conversations/with/:recipientId', async (req, res) => { try { res.status(201).json(await getOrCreateDirect(req.user!.id, req.params.recipientId as string)); } catch { res.status(403).json({ error: 'RECIPIENT_NOT_ALLOWED' }); } });
dmRouter.post('/conversations/:recipientId', async (req, res) => { try { res.status(201).json(await getOrCreateDirect(req.user!.id, req.params.recipientId as string)); } catch { res.status(403).json({ error: 'RECIPIENT_NOT_ALLOWED' }); } });

async function pushUnread(userId: string): Promise<void> { emitToUser(userId, 'unread-count', { count: await unreadCount(userId) }); }
function emitCreated(message: { id: string; conversationId: string; senderId: string; receiverId: string }, conversationId: string, senderId: string, receiverId: string): void { emitToUsers([senderId, receiverId], 'message.created', message); emitToUser(receiverId, 'notification', { type: 'DM_MESSAGE', conversationId, messageId: message.id }); }

dmRouter.post('/start', sendLimiter, async (req, res) => {
  const body = req.body as { recipientId?: string; text?: string; clientMessageId?: string }; const recipientId = String(body.recipientId ?? '');
  if (!recipientId) { res.status(400).json({ error: 'RECIPIENT_REQUIRED' }); return; }
  try { const conversation = await getOrCreateDirect(req.user!.id, recipientId); if (body.clientMessageId) { const existing = await prisma.message.findUnique({ where: { conversationId_senderId_clientMessageId: { conversationId: conversation.id, senderId: req.user!.id, clientMessageId: body.clientMessageId } } }); if (existing) { res.json({ conversation, message: existing }); return; } } const message = await sendMessage({ conversationId: conversation.id, senderId: req.user!.id, text: body.text, clientMessageId: body.clientMessageId }); emitCreated(message, conversation.id, req.user!.id, message.receiverId); await pushUnread(message.receiverId); res.status(201).json({ conversation, message }); }
  catch (e) { const err = e as Error; res.status(err.message === 'EMPTY_MESSAGE' ? 400 : 403).json({ error: err.message }); }
});

dmRouter.post('/messages', sendLimiter, async (req, res) => {
  const body = req.body as { conversationId?: string; recipientId?: string; text?: string; clientMessageId?: string; replyToId?: string }; const senderId = req.user!.id;
  try {
    const conversation = body.conversationId ? { id: body.conversationId } : body.recipientId ? await getOrCreateDirect(senderId, body.recipientId) : null;
    if (!conversation) { res.status(400).json({ error: 'CONVERSATION_REQUIRED' }); return; }
    if (body.clientMessageId) { const existing = await prisma.message.findUnique({ where: { conversationId_senderId_clientMessageId: { conversationId: conversation.id, senderId, clientMessageId: body.clientMessageId } } }); if (existing) { res.json(existing); return; } }
    const message = await sendMessage({ conversationId: conversation.id, senderId, text: body.text, clientMessageId: body.clientMessageId, replyToId: body.replyToId });
    emitCreated(message, message.conversationId, senderId, message.receiverId); await pushUnread(message.receiverId); res.status(201).json(message);
  } catch (e) { const err = e as Error; res.status(err.message === 'FORBIDDEN' ? 403 : err.message === 'EMPTY_MESSAGE' ? 400 : 403).json({ error: err.message }); }
});

dmRouter.post('/conversations/:id/messages', sendLimiter, uploadSingle, async (req, res) => {
  const conversationId = req.params.id as string; const senderId = req.user!.id; const text = typeof req.body?.text === 'string' ? req.body.text : ''; const clientMessageId = typeof req.body?.clientMessageId === 'string' ? req.body.clientMessageId : undefined; const replyToId = typeof req.body?.replyToId === 'string' ? req.body.replyToId : undefined;
  let createdMessageId: string | null = null; let storedKey: string | null = null; let storageForCleanup: ReturnType<typeof mediaStorage> | null = null;
  try {
    await assertCanConverseIn(conversationId, senderId);
    if (clientMessageId) { const existing = await prisma.message.findUnique({ where: { conversationId_senderId_clientMessageId: { conversationId, senderId, clientMessageId } } }); if (existing) { const fullExisting = await prisma.message.findUnique({ where: { id: existing.id }, include: { attachments: true, sender: { select: participantSelect }, receiver: { select: participantSelect } } }); res.json(fullExisting); return; } }
    if (req.file) { const check = validateUpload(req.file); if (!check.ok) { res.status(400).json({ error: 'VALIDATION', message: check.error }); return; } }
    const message = await sendMessage({ conversationId, senderId, text, clientMessageId, replyToId, hasAttachment: Boolean(req.file) }); createdMessageId = message.id;
    if (req.file) {
      const originalFilename = sanitizePlainText(req.file.originalname).slice(0, 255); const storage = mediaStorage(); storageForCleanup = storage; const key = `dm/${message.id}/${Date.now()}-${Math.random().toString(36).slice(2)}`; storedKey = key; await storage.put(key, req.file.buffer, req.file.mimetype);
      await prisma.messageAttachment.create({ data: { messageId: message.id, uploaderId: senderId, kind: req.file.mimetype.startsWith('image/') ? 'image' : req.file.mimetype.startsWith('video/') ? 'video' : 'file', filename: `att-${message.id}`, originalFilename, mimeType: req.file.mimetype, size: req.file.size, storageKey: key, url: `/api/dm/attachments/${message.id}` } });
      if (!text.trim()) { await prisma.message.update({ where: { id: message.id }, data: { text: originalFilename } }); await prisma.conversation.update({ where: { id: conversationId }, data: { lastMessagePreview: originalFilename.slice(0, 160) } }); }
    }
    const full = await prisma.message.findUnique({ where: { id: message.id }, include: { attachments: true, sender: { select: participantSelect }, receiver: { select: participantSelect } } });
    emitCreated(full ?? message, conversationId, senderId, message.receiverId); await pushUnread(message.receiverId); res.status(201).json(full);
  } catch (e) {
    if (createdMessageId) { await prisma.notification.deleteMany({ where: { messageId: createdMessageId } }).catch(() => undefined); await prisma.message.delete({ where: { id: createdMessageId } }).catch(() => undefined); }
    if (storedKey && storageForCleanup) await storageForCleanup.remove(storedKey).catch(() => undefined);
    res.status((e as Error).message === 'FORBIDDEN' ? 403 : (e as Error).message === 'EMPTY_MESSAGE' ? 400 : 400).json({ error: (e as Error).message });
  }
});

dmRouter.post('/conversations/:id/read', async (req, res) => { try { const conversationId = req.params.id as string; const result = await markRead(conversationId, req.user!.id); await pushUnread(req.user!.id); emitToUsers(result.readers, 'message.read', { conversationId, readMessageIds: result.readMessageIds, readBy: req.user!.id }); res.json(result); } catch { res.status(403).json({ error: 'FORBIDDEN' }); } });
dmRouter.post('/conversations/:id/unread', async (req, res) => { try { const result = await markUnread(req.params.id as string, req.user!.id); await pushUnread(req.user!.id); res.json(result); } catch { res.status(403).json({ error: 'FORBIDDEN' }); } });
dmRouter.post('/messages/:id/read', async (req, res) => { const m = await prisma.message.findUnique({ where: { id: req.params.id as string } }); if (!m) { res.status(404).json({ error: 'NOT_FOUND' }); return; } try { const result = await markRead(m.conversationId, req.user!.id); await pushUnread(req.user!.id); emitToUsers(result.readers, 'message.read', { conversationId: m.conversationId, readMessageIds: result.readMessageIds, readBy: req.user!.id }); res.json(result); } catch { res.status(403).json({ error: 'FORBIDDEN' }); } });
dmRouter.post('/messages/:id/delivered', async (req, res) => { const m = await markDelivered(req.params.id as string, req.user!.id); if (m) emitToUser(m.senderId, 'message.delivered', { messageId: m.id, conversationId: m.conversationId }); res.json(m ?? { ok: true }); });
dmRouter.post('/conversations/:id/mute', async (req, res) => { const id = req.params.id as string; if (!(await isParticipant(req.user!.id, id))) { res.status(403).json({ error: 'FORBIDDEN' }); return; } const muted = Boolean((req.body as { muted?: boolean }).muted); const p = await prisma.conversationParticipant.update({ where: { conversationId_userId: { conversationId: id, userId: req.user!.id } }, data: { muted } }); res.json(p); });
dmRouter.post('/conversations/:id/archive', async (req, res) => { const id = req.params.id as string; if (!(await isParticipant(req.user!.id, id))) { res.status(403).json({ error: 'FORBIDDEN' }); return; } const archived = (req.body as { archived?: boolean }).archived !== false; const p = await prisma.conversationParticipant.update({ where: { conversationId_userId: { conversationId: id, userId: req.user!.id } }, data: { archived } }); res.json(p); });
dmRouter.post('/conversations/:id/pin', async (req, res) => { const id = req.params.id as string; if (!(await isParticipant(req.user!.id, id))) { res.status(403).json({ error: 'FORBIDDEN' }); return; } const pinned = Boolean((req.body as { pinned?: boolean }).pinned); const p = await prisma.conversationParticipant.update({ where: { conversationId_userId: { conversationId: id, userId: req.user!.id } }, data: { pinned } }); res.json(p); });
dmRouter.delete('/conversations/:id', async (req, res) => { const id = req.params.id as string; if (!(await isParticipant(req.user!.id, id))) { res.status(403).json({ error: 'FORBIDDEN' }); return; } await prisma.conversationParticipant.update({ where: { conversationId_userId: { conversationId: id, userId: req.user!.id } }, data: { leftAt: new Date() } }); res.json({ ok: true }); });

dmRouter.get('/unread-count', async (req, res) => { res.json({ count: await unreadCount(req.user!.id) }); });
dmRouter.get('/unread', async (req, res) => { res.json({ count: await unreadCount(req.user!.id) }); });
dmRouter.get('/notifications', async (req, res) => { const take = Math.min(100, Math.max(1, Number(req.query.limit ?? 50))); const items = await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' }, take }); res.json(items); });
dmRouter.get('/notifications/unread-count', async (req, res) => { res.json({ count: await prisma.notification.count({ where: { userId: req.user!.id, readAt: null } }) }); });
dmRouter.post('/users/:userId/block', async (req, res) => { if (req.user!.role !== 'OWNER') { res.status(403).json({ error: 'FORBIDDEN' }); return; } const targetId = req.params.userId as string; const blocked = (req.body as { blocked?: boolean }).blocked !== false; const target = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true, role: true } }); if (!target || target.role === 'OWNER' || target.role === 'ACCOUNTANT') { res.status(404).json({ error: 'NOT_FOUND' }); return; } await prisma.user.update({ where: { id: targetId }, data: { messagingBanned: blocked } }); await audit({ req, action: blocked ? 'DM_USER_BLOCKED' : 'DM_USER_UNBLOCKED', entityType: 'User', entityId: targetId }); res.json({ ok: true, blocked }); });
dmRouter.post('/messages/:id/report', async (req, res) => { const id = req.params.id as string; const message = await prisma.message.findUnique({ where: { id }, select: { id: true, conversationId: true, senderId: true } }); if (!message) { res.status(404).json({ error: 'NOT_FOUND' }); return; } if (!(await isParticipant(req.user!.id, message.conversationId))) { res.status(403).json({ error: 'FORBIDDEN' }); return; } await audit({ req, action: 'DM_MESSAGE_REPORTED', entityType: 'Message', entityId: id, metadata: { conversationId: message.conversationId } }); res.json({ ok: true }); });

dmRouter.post('/notifications/read-all', async (req, res) => { await prisma.notification.updateMany({ where: { userId: req.user!.id, readAt: null }, data: { readAt: new Date() } }); res.json({ ok: true }); });
dmRouter.post('/notifications/:id/read', async (req, res) => { await prisma.notification.updateMany({ where: { id: req.params.id as string, userId: req.user!.id }, data: { readAt: new Date() } }); res.json({ ok: true }); });

dmRouter.get('/attachments/:id', async (req, res) => {
  const id = req.params.id as string; const message = await prisma.message.findUnique({ where: { id }, include: { attachments: true, conversation: { include: { participants: true } } } }); if (!message) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  if (!message.conversation.participants.some((p) => p.userId === req.user!.id && !p.leftAt)) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  const attachment = message.attachments[0]; if (!attachment) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  const storage = mediaStorage(); const safeName = attachment.originalFilename.replace(/[\r\n"]/g, '').slice(0, 180); const dispositionType = attachment.mimeType.startsWith('image/') || attachment.mimeType.startsWith('video/') ? 'inline' : 'attachment'; res.set('X-Content-Type-Options', 'nosniff'); res.set('Cache-Control', 'private, no-store'); res.set('Content-Disposition', `${dispositionType}; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`); res.type(attachment.mimeType);
  if (storage instanceof LocalMediaStorage) { const root = path.resolve(process.cwd(), process.env.MEDIA_ROOT ?? 'uploads'); const data = await fs.readFile(path.resolve(root, attachment.storageKey)); res.send(data); return; }
  if (storage instanceof S3MediaStorage) { const obj = await storage.get(attachment.storageKey); const body = obj.Body as unknown; if (body instanceof Readable) { body.pipe(res); return; } const bytes = Buffer.from(await (obj.Body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray()); res.send(bytes); return; }
  res.status(501).json({ error: 'STORAGE_UNSUPPORTED' });
});
