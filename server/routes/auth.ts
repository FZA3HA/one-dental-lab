import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../db.js';
import { hashPassword, verifyPassword, createSession, setSessionCookie, clearSessionCookie, revokeAllSessions, requireAuth, requireCsrf, audit, SESSION_COOKIE } from '../auth.js';
import { seedAll } from '../seed.js';
import { sanitizePlainText } from '../sanitize.js';

export const authRouter = Router();

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 10, standardHeaders: true, legacyHeaders: false });
const registerLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 5, standardHeaders: true, legacyHeaders: false });
const setupLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 5, standardHeaders: true, legacyHeaders: false });

const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(512),
});

authRouter.post('/register', registerLimiter, async (req, res) => {
  const schema = z.object({
    username: z.string().min(3).max(64).regex(/^[a-zA-Z0-9._-]+$/),
    displayName: z.string().min(1).max(120),
    password: z.string().min(12).max(512),
    role: z.enum(['USER', 'DENTIST']).default('USER'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION', message: 'تحقق من اسم المستخدم والاسم الظاهر وكلمة المرور.' }); return; }
  const username = parsed.data.username.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { username }, select: { id: true } }); if (existing) { res.status(409).json({ error: 'USERNAME_TAKEN', message: 'اسم المستخدم موجود بالفعل.' }); return; }
  const user = await prisma.user.create({ data: { username, displayName: sanitizePlainText(parsed.data.displayName), passwordHash: hashPassword(parsed.data.password), role: parsed.data.role, status: 'ACTIVE', isPrimary: false } });
  await audit({ req, action: 'PUBLIC_REGISTER', entityType: 'User', entityId: user.id, metadata: { role: user.role } }); req.user = { id: user.id, username: user.username, displayName: user.displayName, role: user.role, status: user.status, isPrimary: false, permissions: [] };
  const { token, csrfToken, expiresAt } = await createSession(user.id, req); setSessionCookie(res, token, expiresAt); res.status(201).json({ user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role, isPrimary: false }, csrfToken });
});

authRouter.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION', message: 'Invalid credentials.' }); return; }
  const username = sanitizePlainText(parsed.data.username).toLowerCase();
  const user = await prisma.user.findUnique({ where: { username } });
  const generic = { error: 'INVALID_CREDENTIALS', message: 'Invalid username or password.' };
  if (!user || user.status !== 'ACTIVE') {
    await audit({ req, action: 'LOGIN_FAILED', entityType: 'User', entityId: user?.id ?? null, metadata: { username } });
    res.status(401).json(generic); return;
  }
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    await audit({ req, action: 'LOGIN_FAILED_LOCKED', entityType: 'User', entityId: user.id, metadata: { username } });
    res.status(401).json(generic); return;
  }
  const ok = verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    const failed = user.failedLoginAttempts + 1;
    const lockedUntil = failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: failed, lockedUntil } });
    await audit({ req, action: 'LOGIN_FAILED', entityType: 'User', entityId: user.id, metadata: { username } });
    res.status(401).json(generic); return;
  }
  await prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } });
  const { token, csrfToken, expiresAt } = await createSession(user.id, req);
  setSessionCookie(res, token, expiresAt);
  await audit({ req, action: 'LOGIN_SUCCESS', entityType: 'User', entityId: user.id });
  res.json({ user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role, isPrimary: user.isPrimary }, csrfToken });
});

authRouter.post('/logout', requireAuth, requireCsrf, async (req, res) => {
  if (req.sessionId) await prisma.session.delete({ where: { id: req.sessionId } }).catch(() => undefined);
  clearSessionCookie(res);
  await audit({ req, action: 'LOGOUT', entityType: 'User', entityId: req.user?.id ?? null });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => { res.json({ user: req.user }); });
authRouter.get('/csrf', requireAuth, (req, res) => { res.json({ csrfToken: req.csrfToken }); });

authRouter.post('/password', requireAuth, requireCsrf, async (req, res) => {
  const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(512) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION', message: 'New password must be at least 12 characters.' }); return; }
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user || !verifyPassword(parsed.data.currentPassword, user.passwordHash)) { res.status(400).json({ error: 'INVALID_CREDENTIALS' }); return; }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hashPassword(parsed.data.newPassword), passwordChangedAt: new Date(), failedLoginAttempts: 0, lockedUntil: null } });
  await revokeAllSessions(user.id);
  const { token, csrfToken, expiresAt } = await createSession(user.id, req);
  setSessionCookie(res, token, expiresAt);
  await audit({ req, action: 'PASSWORD_CHANGED', entityType: 'User', entityId: user.id });
  res.json({ ok: true, csrfToken });
});

authRouter.get('/setup/status', async (_req, res) => {
  const count = await prisma.user.count();
  res.json({ setupRequired: count === 0 });
});

authRouter.post('/setup', setupLimiter, async (req, res) => {
  await seedAll();
  const count = await prisma.user.count();
  if (count > 0) { res.status(403).json({ error: 'ALREADY_INITIALIZED' }); return; }
  const setupToken = process.env.SETUP_TOKEN || process.env.ADMIN_SETUP_TOKEN;
  if (setupToken) {
    if (req.headers['x-setup-token'] !== setupToken) { res.status(403).json({ error: 'FORBIDDEN' }); return; }
  } else if (process.env.NODE_ENV === 'production') {
    res.status(503).json({ error: 'SETUP_TOKEN_REQUIRED', message: 'Set SETUP_TOKEN or use npm run admin:create.' }); return;
  }
  const schema = z.object({
    username: z.string().min(3).max(64).regex(/^[a-zA-Z0-9._-]+$/),
    displayName: z.string().min(1).max(120),
    password: z.string().min(12).max(512),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'VALIDATION', message: 'Invalid owner setup.' }); return; }
  const user = await prisma.user.create({
    data: {
      username: parsed.data.username.toLowerCase(),
      displayName: sanitizePlainText(parsed.data.displayName),
      passwordHash: hashPassword(parsed.data.password),
      role: 'OWNER',
      status: 'ACTIVE',
      isPrimary: true,
    },
  });
  await audit({ req, action: 'OWNER_SETUP', entityType: 'User', entityId: user.id });
  const { token, csrfToken, expiresAt } = await createSession(user.id, req);
  setSessionCookie(res, token, expiresAt);
  res.status(201).json({ user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role, isPrimary: true }, csrfToken });
});

export function clearCookieName(): string { return SESSION_COOKIE; }
