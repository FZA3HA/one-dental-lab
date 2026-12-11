import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:4000';
let sessionCookie = '';
let csrfToken = '';

function captureCookie(res) {
  const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  const session = setCookies.find((c) => c.startsWith('onedental_session='));
  if (session) sessionCookie = session.split(';')[0];
}

async function raw(method, path, body, auth = true) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && sessionCookie) headers['Cookie'] = sessionCookie;
  if (auth && csrfToken && method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
  const res = await fetch(`${BASE_URL}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  captureCookie(res);
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data, headers: res.headers, text };
}

async function api(method, path, body) { return raw(method, `/api${path}`, body, true); }
async function pub(method, path, body) { return raw(method, `/api/public${path}`, body, false); }

async function refreshCsrf() { const r = await api('GET', '/auth/csrf'); csrfToken = r.data.csrfToken; }

async function main() {
  const home = await raw('GET', '/', undefined, false);
  assert.equal(home.status, 200); assert.ok(home.text.includes('1D | ONE DENTAL LAB') || home.text.includes('id="root"'));
  const health = await raw('GET', '/api/health', undefined, false); assert.equal(health.status, 200); assert.equal(health.data.ok, true);
  const settings = await pub('GET', '/settings'); assert.equal(settings.status, 200); assert.equal(settings.data.name, '1D | ONE DENTAL LAB');
  const sitemap = await raw('GET', '/sitemap.xml', undefined, false); assert.equal(sitemap.status, 200); assert.ok(sitemap.text.includes('<urlset'));
  const robots = await raw('GET', '/robots.txt', undefined, false); assert.equal(robots.status, 200);
  const unauth = await raw('GET', '/api/admin/users', undefined, false); assert.equal(unauth.status, 401);

  const setupRequired = await raw('GET', '/api/auth/setup/status', undefined, false); assert.equal(setupRequired.status, 200);
  const username = `owner_${Date.now()}`;
  const password = `verify-${crypto.randomBytes(18).toString('base64url')}-123456`;
  if (setupRequired.data.setupRequired) {
    const created = await api('POST', '/auth/setup', { username, displayName: 'Verification Owner', password }); assert.equal(created.status, 201);
  } else {
    const login = await api('POST', '/auth/login', { username: process.env.VERIFY_USERNAME ?? 'owner', password: process.env.VERIFY_PASSWORD ?? password }); assert.equal(login.status, 200, `login failed: ${JSON.stringify(login.data)}`);
  }
  await refreshCsrf();
  const me = await api('GET', '/auth/me'); assert.equal(me.status, 200); assert.equal(me.data.user.role, 'OWNER'); assert.equal(me.data.user.passwordHash, undefined);

  const slug = `verify-crown-${Date.now()}`;
  const service = await api('POST', '/admin/resources/services', { name: 'Verification Crown', slug, shortDescription: 'Real saved service', price: '123.45', currency: 'USD', status: 'PUBLISHED', availability: true, featured: true });
  assert.equal(service.status, 201, JSON.stringify(service.data));
  const services = await pub('GET', '/services'); assert.equal(services.status, 200); assert.ok(services.data.items.some((s) => s.slug === slug));
  const detail = await pub('GET', `/services/${slug}`); assert.equal(detail.status, 200); assert.equal(detail.data.price, '123.45');
  const serviceRow = service.data;

  const update = await api('PATCH', `/admin/resources/services/${serviceRow.id}`, { price: '124.55', name: 'Verification Crown Updated' }); assert.equal(update.status, 200);
  const updated = await pub('GET', `/services/${slug}`); assert.equal(updated.data.price, '124.55'); assert.equal(updated.data.name, 'Verification Crown Updated');

  const offerSlug = `verify-offer-${Date.now()}`;
  const offer = await api('POST', '/admin/resources/offers', { title: 'Verification Offer', slug: offerSlug, status: 'PUBLISHED', timezone: 'UTC', endAt: new Date(Date.now() + 60000).toISOString() });
  assert.equal(offer.status, 201, JSON.stringify(offer.data));
  const activeOffers = await pub('GET', '/offers'); assert.ok(activeOffers.data.some((o) => o.slug === offerSlug));
  const term = await api('POST', `/admin/resources/offers/${offer.data.id}/status`, { status: 'TERMINATED' }); assert.equal(term.status, 200);
  const afterTerm = await pub('GET', '/offers'); assert.ok(!afterTerm.data.some((o) => o.slug === offerSlug));

  const expiredSlug = `verify-expired-${Date.now()}`;
  await api('POST', '/admin/resources/offers', { title: 'Expired', slug: expiredSlug, status: 'PUBLISHED', timezone: 'UTC', endAt: new Date(Date.now() - 1000).toISOString() });
  const noExpired = await pub('GET', '/offers'); assert.ok(!noExpired.data.some((o) => o.slug === expiredSlug));

  const caseSlug = `verify-case-${Date.now()}`;
  const portfolio = await api('POST', '/admin/resources/portfolio', { title: 'Verification Case', slug: caseSlug, status: 'PUBLISHED', commentsEnabled: true }); assert.equal(portfolio.status, 201);
  const comment = await pub('POST', '/comments', { contentType: 'PORTFOLIO', contentId: portfolio.data.id, displayName: 'Dr Verify', email: 'private@example.com', body: '<script>alert(1)</script>Great work' }); assert.equal(comment.status, 201);
  const publicComments = await pub('GET', `/comments?contentType=PORTFOLIO&contentId=${portfolio.data.id}`); assert.equal(publicComments.data.length, 0);
  const pending = await api('GET', '/admin/resources/comments?status=PENDING'); assert.ok(pending.data.items.some((c) => c.contentId === portfolio.data.id));
  const pendingComment = pending.data.items.find((c) => c.contentId === portfolio.data.id); assert.ok(!pendingComment.body.includes('script'));
  await api('POST', `/admin/resources/comments/${pendingComment.id}/status`, { status: 'APPROVED' });
  const approved = await pub('GET', `/comments?contentType=PORTFOLIO&contentId=${portfolio.data.id}`); assert.equal(approved.data.length, 1); assert.ok(!('email' in approved.data[0]));

  const inquiry = await pub('POST', '/contact', { name: 'Verify Clinic', email: 'clinic@example.com', message: 'Please quote', serviceInterest: 'Verification Crown' }); assert.equal(inquiry.status, 201);
  const inquiries = await api('GET', '/admin/resources/inquiries'); assert.ok(inquiries.data.total >= 1);

  const invoice = await api('POST', '/admin/finance/invoices', { customerName: 'Verification Clinic', currency: 'USD', status: 'ISSUED', items: [{ description: 'Crown', quantity: 1, unitPrice: '123.45' }, { description: 'Small', quantity: 1, unitPrice: '0.55' }] });
  assert.equal(invoice.status, 201, JSON.stringify(invoice.data)); assert.equal(invoice.data.total, '124');
  const financial = await api('GET', '/admin/finance/invoices'); assert.ok(financial.data.items.length >= 1);

  const audit = await api('GET', '/admin/audit'); assert.equal(audit.status, 200); assert.ok(audit.data.items.length >= 1);
  const users = await api('GET', '/admin/users'); assert.equal(users.status, 200); assert.ok(users.data.some((u) => u.role === 'OWNER'));

  const savedCsrf = csrfToken; csrfToken = '';
  const noCsrf = await raw('POST', '/api/admin/resources/services', { name: 'No CSRF' }, true); assert.equal(noCsrf.status, 403);
  csrfToken = savedCsrf;

  console.log(JSON.stringify({ ok: true, serviceSlug: slug, offerSlug, caseSlug, invoiceNumber: invoice.data.invoiceNumber }, null, 2));
}

main().catch((err) => { console.error(err); process.exit(1); });
