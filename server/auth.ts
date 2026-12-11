import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { prisma } from './db.js';

export const SESSION_COOKIE = 'onedental_session';
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('base64');
  const derived = crypto.scryptSync(password, salt, KEYLEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derived.toString('base64')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
    const [, n, r, p, salt, hash] = parts;
    const expected = Buffer.from(hash, 'base64');
    const derived = crypto.scryptSync(password, salt, expected.length, { N: Number(n), r: Number(r), p: Number(p) });
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function generateSecureToken(bytes = 48): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(`${process.env.SESSION_SECRET ?? ''}:${token}`).digest('hex');
}

export type AuthedUser = {
  id: string;
  username: string;
  displayName: string;
  role: 'OWNER' | 'EMPLOYEE' | 'ACCOUNTANT' | 'USER' | 'DENTIST';
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  isPrimary: boolean;
  permissions: string[];
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthedUser;
      sessionId?: string;
      csrfToken?: string;
    }
  }
}

const PUBLIC_SAFE_USER = (u: {
  id: string; username: string; displayName: string; role: 'OWNER' | 'EMPLOYEE' | 'ACCOUNTANT' | 'USER' | 'DENTIST';
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED'; isPrimary: boolean;
}): Omit<AuthedUser, 'permissions'> => ({
  id: u.id, username: u.username, displayName: u.displayName, role: u.role, status: u.status, isPrimary: u.isPrimary,
});

export async function createSession(userId: string, req: Request): Promise<{ token: string; csrfToken: string; expiresAt: Date }> {
  const token = generateSecureToken();
  const csrfToken = generateSecureToken(32);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      csrfToken,
      expiresAt,
      ip: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    },
  });
  return { token, csrfToken, expiresAt };
}

export function setSessionCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === 'true', path: '/' });
}

export async function loadSession(token: string | undefined): Promise<{ user: AuthedUser; sessionId: string; csrfToken: string } | null> {
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { permissions: { include: { permission: true } } } } },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  const u = session.user;
  if (u.status !== 'ACTIVE') return null;
  const granted = u.permissions.filter((p) => p.granted).map((p) => p.permission.key);
  const user: AuthedUser = {
    ...PUBLIC_SAFE_USER(u),
    permissions: granted,
  };
  await prisma.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date() } }).catch(() => undefined);
  return { user, sessionId: session.id, csrfToken: session.csrfToken };
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    const loaded = await loadSession(token);
    if (!loaded) {
      res.status(401).json({ error: 'UNAUTHENTICATED', message: 'Authentication required.' });
      return;
    }
    req.user = loaded.user;
    req.sessionId = loaded.sessionId;
    req.csrfToken = loaded.csrfToken;
    next();
  } catch (err) {
    next(err);
  }
}

export function isOwner(user: AuthedUser | undefined): boolean {
  return user?.role === 'OWNER' && user.status === 'ACTIVE';
}

export function hasPermission(user: AuthedUser | undefined, key: string): boolean {
  if (!user || user.status !== 'ACTIVE') return false;
  if (user.role === 'OWNER') return true;
  return user.permissions.includes(key);
}

export function requirePermission(...keys: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'UNAUTHENTICATED' });
      return;
    }
    const ok = keys.some((k) => hasPermission(req.user, k)) || (keys.length === 0 && req.user.status === 'ACTIVE');
    if (!ok) {
      res.status(403).json({ error: 'FORBIDDEN', message: 'You do not have permission.' });
      return;
    }
    next();
  };
}

export function requireOwner(req: Request, res: Response, next: NextFunction): void {
  if (!isOwner(req.user)) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'Owner only.' });
    return;
  }
  next();
}

export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) { next(); return; }
  const token = req.headers['x-csrf-token'];
  if (!req.csrfToken || typeof token !== 'string') {
    res.status(403).json({ error: 'CSRF', message: 'Invalid CSRF token.' });
    return;
  }
  const a = Buffer.from(token);
  const b = Buffer.from(req.csrfToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(403).json({ error: 'CSRF', message: 'Invalid CSRF token.' });
    return;
  }
  next();
}

export async function audit(params: {
  req: Request;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      userId: params.req.user?.id ?? null,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      metadata: (params.metadata ?? {}) as object,
      ip: params.req.ip ?? null,
      userAgent: params.req.headers['user-agent'] ?? null,
    },
  }).catch(() => undefined);
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}
