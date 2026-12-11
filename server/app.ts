import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { adminCrudRouter } from './routes/adminCrud.js';
import { adminRelationsRouter } from './routes/adminRelations.js';
import { mediaRouter } from './routes/media.js';
import { adminFinanceRouter } from './routes/finance.js';
import { dmRouter } from './routes/dm.js';
import { seedAll } from './seed.js';
import { expireOffers } from './offers.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } }));
  app.use(cors({ origin: process.env.CORS_ORIGIN ?? process.env.WEB_URL ?? true, credentials: true }));
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(['/dm', '/admin', '/login', '/register', '/api/dm'], (_req, res, next) => { res.set('X-Robots-Tag', 'noindex,nofollow'); next(); });

  app.get('/api/health', (_req, res) => { res.json({ ok: true, time: new Date().toISOString() }); });

  app.use('/api/auth', authRouter);
  app.use('/api/public', publicRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/admin/finance', adminFinanceRouter);
  app.use('/api/admin/media', mediaRouter);
  app.use('/api/admin', adminCrudRouter);
  app.use('/api/admin', adminRelationsRouter);
  app.use('/api/dm', dmRouter);

  app.get('/sitemap.xml', (req: Request, res: Response, next: NextFunction) => { req.url = '/sitemap.xml'; publicRouter(req, res, next); });
  app.get('/robots.txt', async (_req, res) => {
    const settings = await seedAll().then(() => import('./db.js')).then((m) => m.prisma.businessSettings.findUnique({ where: { id: 'main' } })).catch(() => null);
    const robots = settings?.robots ?? 'index,follow';
    const base = process.env.APP_URL ?? '';
    res.set('Content-Type', 'text/plain').send(`User-agent: *\n${robots === 'noindex' ? 'Disallow: /' : `Allow: /\nDisallow: /api/admin\nDisallow: /api/dm\nDisallow: /dm\nDisallow: /admin\nDisallow: /login\nDisallow: /register`}\nSitemap: ${base}/sitemap.xml\n`);
  });

  const uploadsRoot = path.resolve(process.cwd(), process.env.MEDIA_ROOT ?? 'uploads');
  fs.mkdirSync(uploadsRoot, { recursive: true });
  app.use('/uploads', (req, res, next) => { const p = req.path.replace(/^\/+/, ''); if (p.startsWith('dm/') || p.includes('/dm/')) { res.status(404).json({ error: 'NOT_FOUND' }); return; } next(); }, express.static(uploadsRoot, { maxAge: '1h', setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff') }));

  const dist = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { maxAge: '1h', setHeaders: (res, filePath) => { if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
    app.get('/*splat', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) { next(); return; }
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  app.use((_req, res) => { res.status(404).json({ error: 'NOT_FOUND' }); });
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    const message = process.env.NODE_ENV === 'production' ? 'Internal server error.' : err instanceof Error ? err.message : 'Internal server error.';
    res.status(500).json({ error: 'INTERNAL', message });
  });
  return app;
}

export async function initializeApp(): Promise<void> {
  await seedAll();
  await expireOffers();
}
