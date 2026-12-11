import { prisma } from './db.js';
import { sanitizePlainText } from './sanitize.js';

export async function canConverse(a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return false;
  const users = await prisma.user.findMany({ where: { id: { in: [a, b] }, status: 'ACTIVE', messagingBanned: false }, select: { id: true, role: true } });
  if (users.length !== 2) return false;
  const sender = users.find((u) => u.id === a); const recipient = users.find((u) => u.id === b); if (!sender || !recipient) return false;
  if (sender.role === 'ACCOUNTANT' || recipient.role === 'ACCOUNTANT') return false;
  if (sender.role === 'OWNER') return true;
  if (sender.role === 'EMPLOYEE') { const granted = await prisma.userPermission.findFirst({ where: { userId: a, granted: true, permission: { key: 'manage_messages' } }, select: { id: true } }); if (!granted) return false; }
  if (recipient.role === 'OWNER') return sender.role === 'USER' || sender.role === 'DENTIST' || sender.role === 'EMPLOYEE';
  if (sender.role === 'EMPLOYEE') return recipient.role === 'USER' || recipient.role === 'DENTIST' || recipient.role === 'EMPLOYEE';
  return false;
}

export async function isParticipant(userId: string, conversationId: string): Promise<boolean> {
  const p = await prisma.conversationParticipant.findUnique({ where: { conversationId_userId: { conversationId, userId } }, include: { user: { select: { status: true, messagingBanned: true } } } });
  return Boolean(p && !p.leftAt && p.user.status === 'ACTIVE' && !p.user.messagingBanned);
}

export async function getOrCreateDirect(userId: string, recipientId: string) {
  if (!(await canConverse(userId, recipientId))) throw new Error('RECIPIENT_NOT_ALLOWED');
  const pairKey = [userId, recipientId].sort().join(':');
  const existing = await prisma.conversation.findUnique({ where: { pairKey } });
  if (existing) return existing;
  try {
    return await prisma.conversation.create({ data: { type: 'DIRECT', pairKey, participants: { create: [{ userId }, { userId: recipientId }] } } });
  } catch (e) {
    const raced = await prisma.conversation.findUnique({ where: { pairKey } }); if (raced) return raced; throw e;
  }
}

export async function assertCanConverseIn(conversationId: string, userId: string) {
  if (!(await isParticipant(userId, conversationId))) throw new Error('FORBIDDEN');
  const other = await prisma.conversationParticipant.findFirst({ where: { conversationId, userId: { not: userId }, leftAt: null } });
  if (!other) throw new Error('RECIPIENT_NOT_ALLOWED');
  if (!(await canConverse(userId, other.userId))) throw new Error('RECIPIENT_NOT_ALLOWED');
  return other.userId;
}

export async function sendMessage(params: { conversationId: string; senderId: string; text?: string; clientMessageId?: string; replyToId?: string; hasAttachment?: boolean }) {
  const receiverId = await assertCanConverseIn(params.conversationId, params.senderId);
  const text = sanitizePlainText(params.text ?? '');
  if (!text && !params.hasAttachment) throw new Error('EMPTY_MESSAGE');
  if (params.replyToId) {
    const reply = await prisma.message.findUnique({ where: { id: params.replyToId } });
    if (!reply || reply.conversationId !== params.conversationId) throw new Error('INVALID_REPLY');
  }
  const clientMessageId = params.clientMessageId ? sanitizePlainText(params.clientMessageId).slice(0, 120) : null;
  const created = await prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: { conversationId: params.conversationId, senderId: params.senderId, receiverId, text, clientMessageId, replyToId: params.replyToId ?? null, status: 'SENT' },
      include: { attachments: true, sender: { select: { id: true, username: true, displayName: true, role: true, profilePhotoMedia: { select: { id: true, url: true, alt: true } } } }, receiver: { select: { id: true, username: true, displayName: true, role: true, profilePhotoMedia: { select: { id: true, url: true, alt: true } } } } },
    });
    await tx.conversation.update({ where: { id: params.conversationId }, data: { lastMessageAt: message.createdAt, lastMessagePreview: text.slice(0, 160), updatedAt: new Date() } });
    await tx.conversationParticipant.update({ where: { conversationId_userId: { conversationId: params.conversationId, userId: receiverId } }, data: { unreadCount: { increment: 1 }, archived: false } });
    await tx.notification.create({ data: { userId: receiverId, type: 'DM_MESSAGE', title: 'رسالة جديدة', body: text.slice(0, 120), entityType: 'CONVERSATION', entityId: params.conversationId, conversationId: params.conversationId, messageId: message.id } });
    return message;
  });
  return created;
}

export async function markDelivered(messageId: string, userId: string) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message || message.receiverId !== userId || message.status === 'READ') return null;
  if (message.status === 'DELIVERED' && message.deliveredAt) return message;
  return prisma.message.update({ where: { id: messageId }, data: { status: 'DELIVERED', deliveredAt: message.deliveredAt ?? new Date() } });
}

export async function markRead(conversationId: string, userId: string) {
  if (!(await isParticipant(userId, conversationId))) throw new Error('FORBIDDEN');
  const now = new Date();
  const unread = await prisma.message.findMany({ where: { conversationId, receiverId: userId, status: { not: 'READ' } }, select: { id: true, senderId: true }, orderBy: { createdAt: 'asc' } });
  await prisma.$transaction(async (tx) => {
    await tx.message.updateMany({ where: { conversationId, receiverId: userId, status: { not: 'READ' } }, data: { status: 'READ', readAt: now, deliveredAt: now } });
    await tx.conversationParticipant.update({ where: { conversationId_userId: { conversationId, userId } }, data: { unreadCount: 0, lastReadAt: now, lastReadMessageId: unread[unread.length - 1]?.id ?? null } });
    await tx.notification.updateMany({ where: { userId, conversationId, readAt: null }, data: { readAt: now } });
  });
  return { ok: true, readMessageIds: unread.map((m) => m.id), readers: [...new Set(unread.map((m) => m.senderId))] };
}

export async function markUnread(conversationId: string, userId: string) {
  if (!(await isParticipant(userId, conversationId))) throw new Error('FORBIDDEN');
  await prisma.conversationParticipant.update({ where: { conversationId_userId: { conversationId, userId } }, data: { unreadCount: { increment: 1 }, lastReadAt: null, lastReadMessageId: null } });
  return { ok: true };
}

export async function inbox(userId: string) {
  const participants = await prisma.conversationParticipant.findMany({
    where: { userId, leftAt: null }, orderBy: [{ pinned: 'desc' }, { conversation: { lastMessageAt: 'desc' } }],
    include: { conversation: { include: { participants: { include: { user: { select: { id: true, username: true, displayName: true, role: true, status: true, profilePhotoMediaId: true, profilePhotoMedia: { select: { id: true, url: true, alt: true } } } } } }, messages: { orderBy: { createdAt: 'desc' }, take: 1, include: { attachments: true } } } } },
  });
  return participants.map((p) => {
    const other = p.conversation.participants.find((x) => x.userId !== userId); const last = p.conversation.messages[0];
    return { conversationId: p.conversationId, id: p.conversationId, type: p.conversation.type, lastMessageAt: p.conversation.lastMessageAt, lastMessagePreview: p.conversation.lastMessagePreview, unreadCount: p.unreadCount, muted: p.muted, archived: p.archived, pinned: p.pinned, participant: other?.user ?? null, otherParticipant: other?.user ?? null, lastMessage: last ? { id: last.id, text: last.text, senderId: last.senderId, status: last.status, createdAt: last.createdAt, attachments: last.attachments } : null };
  });
}

export async function unreadCount(userId: string): Promise<number> { const agg = await prisma.conversationParticipant.aggregate({ where: { userId, leftAt: null }, _sum: { unreadCount: true } }); return agg._sum.unreadCount ?? 0; }
