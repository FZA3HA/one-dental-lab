import type { IncomingMessage } from 'node:http';
import type { Server } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { loadSession, SESSION_COOKIE } from './auth.js';


const clients = new Map<string, Set<WebSocket>>();

function parseCookie(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('='); if (i === -1) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function emitToUser(userId: string, event: string, data: unknown): void {
  const set = clients.get(userId); if (!set) return;
  const payload = JSON.stringify({ event, data });
  for (const ws of set) { try { if (ws.readyState === ws.OPEN) ws.send(payload); } catch { /* ignore */ } }
}

export function emitToUsers(userIds: string[], event: string, data: unknown): void {
  for (const userId of [...new Set(userIds)]) emitToUser(userId, event, data);
}

export async function setupRealtime(server: Server): Promise<void> {
  const wss = new WebSocketServer({ noServer: true });
  server.on('upgrade', (req: IncomingMessage, socket, head) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname !== '/ws' && url.pathname !== '/api/dm/ws') { socket.destroy(); return; }
    void (async () => {
      const session = await loadSession(parseCookie(req.headers.cookie)[SESSION_COOKIE]);
      if (!session) { socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n'); socket.destroy(); return; }
      wss.handleUpgrade(req, socket, head, (ws) => { wss.emit('connection', ws, req, session.user.id); });
    })();
  });
  wss.on('connection', (ws: WebSocket, _req: IncomingMessage, userId: string) => {
    const set = clients.get(userId) ?? new Set<WebSocket>(); set.add(ws); clients.set(userId, set);
    ws.send(JSON.stringify({ event: 'connected', data: { userId } }));
    ws.on('message', (raw) => {
      try { const msg = JSON.parse(raw.toString()) as { type?: string; conversationId?: string };
        if (msg.type === 'ping') ws.send(JSON.stringify({ event: 'pong', data: {} }));
        if (msg.type === 'markRead' && msg.conversationId) emitToUser(userId, 'markRead', { conversationId: msg.conversationId });
      } catch { /* ignore */ }
    });
    ws.on('close', () => { const s = clients.get(userId); if (s) { s.delete(ws); if (s.size === 0) clients.delete(userId); } });
  });
  server.on('close', () => wss.close());
}
