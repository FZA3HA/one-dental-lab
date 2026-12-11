import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { createApp, initializeApp } from './app.js';
import { prisma } from './db.js';
import { seedAll } from './seed.js';

let app: ReturnType<typeof createApp>;
let sessionCookie = '';
let csrfToken = '';

beforeAll(async () => { app = createApp(); await initializeApp(); });

beforeEach(async () => {
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE "User","Session","UserPermission","AuditLog","Service","ServiceCategory","ServiceFeature","ServiceMedia","Offer","OfferService","OfferMedia","PortfolioItem","PortfolioCategory","PortfolioMedia","Testimonial","Interview","InterviewService","InterviewPortfolio","Article","ContentBlock","Comment","ContactInquiry","Invoice","InvoiceItem","Payment","Expense","FinancialRecord","FinancialDocument","SiteNavigation","SitePage","SitePageSection","MediaAsset" RESTART IDENTITY CASCADE`);
  await seedAll();
  sessionCookie = ''; csrfToken = '';
});

afterAll(async () => { await prisma.$disconnect(); });

async function setupOwner() {
  const res = await request(app).post('/api/auth/setup').send({ username: 'owner', displayName: 'Owner', password: 'a-long-secure-password-123' }).expect(201);
  const cookies = (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
  sessionCookie = cookies.find((c) => c.startsWith('onedental_session='))?.split(';')[0] ?? '';
  csrfToken = res.body.csrfToken;
  const csrfRes = await request(app).get('/api/auth/csrf').set('Cookie', sessionCookie).expect(200);
  csrfToken = csrfRes.body.csrfToken;
  expect(sessionCookie).toContain('onedental_session=');
}

function authed(method: 'post' | 'patch' | 'delete' | 'put', path: string) {
  return request(app)[method](path).set('Cookie', sessionCookie).set('X-CSRF-Token', csrfToken);
}

describe('authentication', () => {
  it('rejects unauthenticated admin APIs', async () => { await request(app).get('/api/admin/users').expect(401); await request(app).get('/api/admin/dashboard').expect(401); });
  it('creates first owner securely and invalidates logout session', async () => {
    await setupOwner();
    const me = await request(app).get('/api/auth/me').set('Cookie', sessionCookie).expect(200);
    expect(me.body.user.role).toBe('OWNER');
    expect(me.body.user.passwordHash).toBeUndefined();
    await authed('post', '/api/auth/logout').send({}).expect(200);
    await request(app).get('/api/auth/me').set('Cookie', sessionCookie).expect(401);
  });
  it('login works with username not email', async () => {
    await request(app).post('/api/auth/setup').send({ username: 'owner', displayName: 'Owner', password: 'a-long-secure-password-123' }).expect(201);
    const res = await request(app).post('/api/auth/login').send({ username: 'owner', password: 'a-long-secure-password-123' }).expect(200);
    expect(res.body.user.username).toBe('owner');
    expect(res.body.user.email).toBeUndefined();
  });
  it('password change invalidates sessions', async () => {
    await setupOwner();
    const otherCookie = sessionCookie;
    const res = await authed('post', '/api/auth/password').send({ currentPassword: 'a-long-secure-password-123', newPassword: 'another-long-secure-password-456' }).expect(200);
    const newCookie = ((res.headers['set-cookie'] as unknown as string[] | undefined) ?? []).find((c) => c.startsWith('onedental_session='))?.split(';')[0] ?? '';
    await request(app).get('/api/auth/me').set('Cookie', otherCookie).expect(401);
    await request(app).get('/api/auth/me').set('Cookie', newCookie).expect(200);
  });
});

describe('CSRF', () => { it('rejects admin mutation without CSRF token', async () => { await setupOwner(); await request(app).post('/api/admin/resources/services').set('Cookie', sessionCookie).send({ name: 'X' }).expect(403); }); });

describe('CMS persistence', () => {
  it('creates published service and public API reflects saved content', async () => {
    await setupOwner();
    await authed('post', '/api/admin/resources/services').send({ name: 'Zirconia Crown', slug: 'zirconia-crown', shortDescription: 'Strong', price: '123.45', currency: 'USD', status: 'PUBLISHED', availability: true, featured: true }).expect(201);
    const pub = await request(app).get('/api/public/services').expect(200);
    expect(pub.body.items.find((s: { slug: string }) => s.slug === 'zirconia-crown').price).toBe('123.45');
    const saved = await prisma.service.findUnique({ where: { slug: 'zirconia-crown' } });
    expect(saved?.name).toBe('Zirconia Crown');
  });
});

describe('offers expiration', () => {
  it('expired offers are not publicly active and are marked expired', async () => {
    await setupOwner();
    await authed('post', '/api/admin/resources/offers').send({ title: 'Old Offer', slug: 'old-offer', status: 'PUBLISHED', endAt: new Date(Date.now() - 1000).toISOString(), timezone: 'UTC' }).expect(201);
    const pub = await request(app).get('/api/public/offers').expect(200);
    expect(pub.body.find((o: { slug: string }) => o.slug === 'old-offer')).toBeUndefined();
    const saved = await prisma.offer.findUnique({ where: { slug: 'old-offer' } });
    expect(saved?.status).toBe('EXPIRED');
  });
  it('manual termination hides offer', async () => {
    await setupOwner();
    const created = await authed('post', '/api/admin/resources/offers').send({ title: 'Temp', slug: 'temp', status: 'PUBLISHED', timezone: 'UTC' }).expect(201);
    await request(app).get('/api/public/offers').expect(200);
    await authed('post', `/api/admin/resources/offers/${created.body.id}/status`).send({ status: 'TERMINATED' }).expect(200);
    const pub = await request(app).get('/api/public/offers').expect(200);
    expect(pub.body.find((o: { slug: string }) => o.slug === 'temp')).toBeUndefined();
  });
});

describe('comments', () => {
  it('stores pending comment, hides email, approves moderation', async () => {
    await setupOwner();
    const portfolio = await authed('post', '/api/admin/resources/portfolio').send({ title: 'Case', slug: 'case', status: 'PUBLISHED', commentsEnabled: true }).expect(201);
    await request(app).post('/api/public/comments').send({ contentType: 'PORTFOLIO', contentId: portfolio.body.id, displayName: 'Dr X', email: 'private@example.com', body: '<script>alert(1)</script>Nice' }).expect(201);
    const before = await request(app).get(`/api/public/comments?contentType=PORTFOLIO&contentId=${portfolio.body.id}`).expect(200);
    expect(before.body.length).toBe(0);
    const pending = await request(app).get('/api/admin/resources/comments').set('Cookie', sessionCookie).expect(200);
    expect(pending.body.items[0].body).not.toContain('script');
    await authed('post', `/api/admin/resources/comments/${pending.body.items[0].id}/status`).send({ status: 'APPROVED' }).expect(200);
    const after = await request(app).get(`/api/public/comments?contentType=PORTFOLIO&contentId=${portfolio.body.id}`).expect(200);
    expect(after.body[0].body).toBe('Nice');
    expect(after.body[0].email).toBeUndefined();
  });
});

describe('employee permissions and limits', () => {
  it('owner can create employee, employee cannot elevate, limit enforced', async () => {
    await setupOwner();
    const perms = await prisma.permission.findMany({ take: 1 });
    const created = await authed('post', '/api/admin/users').send({ username: 'emp1', displayName: 'Employee', password: 'a-long-secure-password-123', role: 'EMPLOYEE', permissions: [perms[0]?.key ?? 'view_dashboard'] }).expect(201);
    const empSession = await request(app).post('/api/auth/login').send({ username: 'emp1', password: 'a-long-secure-password-123' }).expect(200);
    const empCookies = ((empSession.headers['set-cookie'] as unknown as string[] | undefined) ?? []).find((c) => c.startsWith('onedental_session='))?.split(';')[0] ?? '';
    const empCsrf = (await request(app).get('/api/auth/csrf').set('Cookie', empCookies).expect(200)).body.csrfToken;
    await request(app).put(`/api/admin/users/${created.body.id}/permissions`).set('Cookie', empCookies).set('X-CSRF-Token', empCsrf).send({ permissions: [{ key: 'manage_users', granted: true }] }).expect(403);
    await request(app).post('/api/admin/users').set('Cookie', empCookies).set('X-CSRF-Token', empCsrf).send({ username: 'x', displayName: 'X', password: 'a-long-secure-password-123', role: 'EMPLOYEE' }).expect(403);
    for (let i = 2; i <= 5; i++) await authed('post', '/api/admin/users').send({ username: `emp${i}`, displayName: `E${i}`, password: 'a-long-secure-password-123', role: 'EMPLOYEE', permissions: [] }).expect(201);
    await authed('post', '/api/admin/users').send({ username: 'emp6', displayName: 'E6', password: 'a-long-secure-password-123', role: 'EMPLOYEE', permissions: [] }).expect(403);
  });
  it('accountant cannot access non-financial admin sections', async () => {
    await setupOwner();
    await authed('post', '/api/admin/users').send({ username: 'acct', displayName: 'Accountant', password: 'a-long-secure-password-123', role: 'ACCOUNTANT', permissions: ['view_financial_dashboard'] }).expect(201);
    const sess = await request(app).post('/api/auth/login').send({ username: 'acct', password: 'a-long-secure-password-123' }).expect(200);
    const cookie = ((sess.headers['set-cookie'] as unknown as string[] | undefined) ?? []).find((c) => c.startsWith('onedental_session='))?.split(';')[0] ?? '';
    const csrf = (await request(app).get('/api/auth/csrf').set('Cookie', cookie).expect(200)).body.csrfToken;
    await request(app).get('/api/admin/finance/dashboard').set('Cookie', cookie).expect(200);
    await request(app).get('/api/admin/settings').set('Cookie', cookie).expect(403);
    await request(app).post('/api/admin/resources/services').set('Cookie', cookie).set('X-CSRF-Token', csrf).send({ name: 'X' }).expect(403);
  });
});

describe('media uploads', () => {
  it('uploads image, stores metadata, generates thumbnail, serves safe file, deletes', async () => {
    await setupOwner();
    const png = await sharp({ create: { width: 4, height: 4, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } }).png().toBuffer();
    const res = await request(app).post('/api/admin/media').set('Cookie', sessionCookie).set('X-CSRF-Token', csrfToken).attach('file', png, { filename: 'test.png', contentType: 'image/png' }).expect(201);
    expect(res.body.kind).toBe('IMAGE');
    expect(res.body.mimeType).toBe('image/png');
    expect(res.body.size).toBeGreaterThan(0);
    expect(res.body.originalFilename).toBe('test.png');
    expect(res.body.width).toBe(4);
    expect(res.body.height).toBe(4);
    expect(res.body.thumbnailUrl).toBeTruthy();
    await request(app).get(res.body.url).expect(200);
    await request(app).get(res.body.thumbnailUrl).expect(200);
    await authed('delete', `/api/admin/media/${res.body.id}`).expect(200);
  });
  it('rejects dangerous file types', async () => { await setupOwner(); await request(app).post('/api/admin/media').set('Cookie', sessionCookie).set('X-CSRF-Token', csrfToken).attach('file', Buffer.from('<script>alert(1)</script>'), { filename: 'x.html', contentType: 'text/html' }).expect(400); });
});

describe('financial records', () => {
  it('creates invoice with decimal totals and audit', async () => {
    await setupOwner();
    const res = await authed('post', '/api/admin/finance/invoices').send({ customerName: 'Clinic', currency: 'USD', status: 'ISSUED', items: [{ description: 'Crown', quantity: 1, unitPrice: '123.45' }, { description: 'Bridge', quantity: 1, unitPrice: '0.55' }] }).expect(201);
    expect(res.body.total).toBe('124');
    const list = await request(app).get('/api/admin/finance/invoices').set('Cookie', sessionCookie).expect(200);
    expect(list.body.items.length).toBe(1);
    const audit = await request(app).get('/api/admin/audit').set('Cookie', sessionCookie).expect(200);
    expect(audit.body.items.some((a: { action: string }) => a.action === 'FINANCIAL_RECORD_CREATED')).toBe(true);
  });
});
