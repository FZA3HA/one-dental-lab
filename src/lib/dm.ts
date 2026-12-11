export type DmUser = {
  id: string;
  username: string;
  displayName: string;
  role: string;
  status?: string;
  profilePhotoMediaId?: string | null;
  profilePhotoMedia?: { id: string; url: string; alt?: string | null } | null;
};

export type DmAttachment = {
  id: string;
  kind?: string;
  filename?: string;
  originalFilename?: string;
  mimeType?: string;
  size?: number;
  url?: string;
  createdAt?: string;
};

export type DmMessageStatus = 'SENT' | 'DELIVERED' | 'READ';

export type DmMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  clientMessageId?: string | null;
  text: string;
  status: DmMessageStatus;
  replyToId?: string | null;
  sentAt: string;
  createdAt: string;
  deliveredAt?: string | null;
  readAt?: string | null;
  attachments?: DmAttachment[];
  sender?: DmUser | null;
  receiver?: DmUser | null;
  replyTo?: { id: string; text: string; senderId: string } | null;
};

export type DmConversation = {
  conversationId?: string;
  id?: string;
  unreadCount: number;
  muted?: boolean;
  archived?: boolean;
  pinned?: boolean;
  participant?: DmUser | null;
  otherParticipant?: DmUser | null;
  lastMessagePreview?: string | null;
  lastMessageAt?: string | null;
  lastMessage?: DmMessage | null;
  type?: string;
};

export type DmNotification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body?: string | null;
  conversationId?: string | null;
  messageId?: string | null;
  readAt?: string | null;
  createdAt: string;
};

export const DM_AR = {
  inbox: 'الرسائل',
  sendMessage: 'إرسال رسالة',
  newMessage: 'رسالة جديدة',
  write: 'اكتب رسالة…',
  send: 'إرسال',
  conversations: 'المحادثات',
  noConversations: 'لا توجد محادثات بعد.',
  noMessages: 'لا توجد رسائل بعد.',
  unread: 'غير مقروء',
  sent: 'أُرسلت',
  delivered: 'تم الاستلام',
  read: 'تمت القراءة',
  notifications: 'الإشعارات',
  failed: 'تعذر إرسال الرسالة.',
};
