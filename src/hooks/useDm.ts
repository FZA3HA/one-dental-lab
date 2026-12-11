import { useCallback, useEffect, useRef, useState } from 'react';
import { api, refreshCsrf } from '@/lib/api';
import type { AuthUser } from '@/lib/types';
import type { DmConversation, DmMessage, DmNotification } from '@/lib/dm';

const WS_URL = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`;
const RELOAD_EVENTS = new Set(['message.created', 'notification', 'message.delivered', 'message.read', 'conversation.updated', 'unread-count', 'connected']);

export function useDm(user: AuthUser | null) {
  const [conversations, setConversations] = useState<DmConversation[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<DmNotification[]>([]);
  const [connected, setConnected] = useState(false);
  const [realtimeVersion, setRealtimeVersion] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);

  const reload = useCallback(async () => {
    if (!user) { setConversations([]); setUnreadCount(0); setNotifications([]); return; }
    const [convs, count, notes] = await Promise.all([
      api<DmConversation[]>('/dm/conversations').catch(() => []),
      api<{ count: number }>('/dm/unread-count').catch(() => ({ count: 0 })),
      api<DmNotification[]>('/dm/notifications?limit=30').catch(() => []),
    ]);
    setConversations(convs); setUnreadCount(count.count); setNotifications(notes);
  }, [user]);

  useEffect(() => { void reload(); }, [reload]);

  useEffect(() => {
    if (!user) return;
    let closed = false; let retryMs = 1000; let reconnectTimer: number | null = null;
    const connect = () => {
      if (closed) return;
      const ws = new WebSocket(WS_URL); wsRef.current = ws;
      ws.onopen = () => { setConnected(true); retryMs = 1000; void reload(); };
      ws.onclose = () => { setConnected(false); if (!closed) { reconnectTimer = window.setTimeout(connect, retryMs); retryMs = Math.min(15_000, retryMs * 2); } };
      ws.onerror = () => { try { ws.close(); } catch { /* ignore */ } };
      ws.onmessage = (event) => {
        try {
          const { event: type } = JSON.parse(String(event.data)) as { event?: string };
          if (type && RELOAD_EVENTS.has(type)) { void reload(); setRealtimeVersion((v) => v + 1); }
        } catch { /* ignore */ }
      };
    };
    void refreshCsrf().catch(() => undefined); connect();
    return () => { closed = true; if (reconnectTimer) window.clearTimeout(reconnectTimer); const ws = wsRef.current; wsRef.current = null; if (ws) ws.close(); setConnected(false); };
  }, [user, reload]);

  const startConversation = useCallback(async (recipientId: string) => {
    const conversation = await api<{ id: string }>('/dm/conversations', { method: 'POST', body: JSON.stringify({ recipientId }) }); await reload(); return conversation;
  }, [reload]);

  const sendMessage = useCallback(async (conversationId: string, text: string, clientMessageId?: string, replyToId?: string, file?: File) => {
    let msg: DmMessage;
    if (file) { const body = new FormData(); body.append('text', text); if (clientMessageId) body.append('clientMessageId', clientMessageId); if (replyToId) body.append('replyToId', replyToId); body.append('file', file); msg = await api<DmMessage>(`/dm/conversations/${conversationId}/messages`, { method: 'POST', body }); }
    else { msg = await api<DmMessage>(`/dm/conversations/${conversationId}/messages`, { method: 'POST', body: JSON.stringify({ conversationId, text, clientMessageId, replyToId }) }); }
    await reload(); setRealtimeVersion((v) => v + 1); return msg;
  }, [reload]);

  const markRead = useCallback(async (conversationId: string) => { await api(`/dm/conversations/${conversationId}/read`, { method: 'POST', body: '{}' }); await reload(); }, [reload]);
  const markUnread = useCallback(async (conversationId: string) => { await api(`/dm/conversations/${conversationId}/unread`, { method: 'POST', body: '{}' }); await reload(); }, [reload]);
  const markAllNotificationsRead = useCallback(async () => { await api('/dm/notifications/read-all', { method: 'POST', body: '{}' }); await reload(); }, [reload]);

  return { conversations, unreadCount, notifications, connected, realtimeVersion, reload, startConversation, sendMessage, markRead, markUnread, markAllNotificationsRead };
}
