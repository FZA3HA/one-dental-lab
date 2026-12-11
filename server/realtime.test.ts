import { afterAll, beforeAll, expect, it } from 'vitest';
import { createServer } from 'node:http';
import type { Request } from 'express';
import { WebSocket } from 'ws';
import { prisma } from './db.js';
import { createSession, SESSION_COOKIE } from './auth.js';
import { setupRealtime, emitToUser } from './realtime.js';

let server: ReturnType<typeof createServer>; let url = ''; let userId = ''; let sessionToken = ''; const sockets: WebSocket[] = []; const createdUserIds: string[] = [];

beforeAll(async () => { const user = await prisma.user.create({ data: { username: `rt_${Date.now().toString(36)}`, displayName: 'Realtime test', passwordHash: 'x', role: 'USER', status: 'ACTIVE' } }); userId = user.id; createdUserIds.push(user.id); const session = await createSession(user.id, { ip: '127.0.0.1', headers: {} } as Request); sessionToken = session.token; server = createServer(); await setupRealtime(server); await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve)); const address = server.address(); if (!address || typeof address === 'string') throw new Error('NO_ADDRESS'); url = `ws://127.0.0.1:${address.port}/ws`; });
afterAll(async () => { for (const ws of sockets) ws.close(); await new Promise<void>((resolve) => server.close(() => resolve())); if (createdUserIds.length) await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }); });

function waitEvent(ws: WebSocket, eventName: string): Promise<unknown> { return new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${eventName}`)), 3000); const onMessage = (raw: Buffer) => { try { const parsed = JSON.parse(raw.toString()) as { event?: string; data?: unknown }; if (parsed.event === eventName) { clearTimeout(timer); ws.off('message', onMessage); resolve(parsed.data); } } catch { /* ignore */ } }; ws.on('message', onMessage); }); }

it('sends only events addressed to the authenticated user and answers ping', async () => { const ws = new WebSocket(url, { headers: { Cookie: `${SESSION_COOKIE}=${sessionToken}` } }); sockets.push(ws); await waitEvent(ws, 'connected'); let unrelated = false; ws.on('message', (raw) => { try { if ((JSON.parse(raw.toString()) as { event?: string }).event === 'message.created') unrelated = true; } catch { /* ignore */ } }); for (const event of ['message.created', 'notification', 'message.read', 'unread-count']) { const received = waitEvent(ws, event); emitToUser(userId, event, { ok: true }); expect(await received).toEqual({ ok: true }); } unrelated = false; emitToUser(`not-${userId}`, 'message.created', { ok: true }); const pong = waitEvent(ws, 'pong'); ws.send(JSON.stringify({ type: 'ping' })); await pong; expect(unrelated).toBe(false); });
