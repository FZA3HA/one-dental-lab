# 1D | ONE DENTAL LAB

Premium dental laboratory website + complete database-backed CMS + multi-role administration system.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS + accessible components + Framer Motion
- Arabic only, RTL
- Node.js + Express 5
- PostgreSQL + Prisma migrations
- Secure session authentication (username + password, not email-only)
- Granular RBAC + CSRF + rate limiting + sanitized rich text + secure uploads
- Local media + S3-compatible object storage abstraction
- Financial foundation with proper decimals + audit history
- Vitest + Supertest automated tests

## Quick start

Requirements: Node.js LTS, PostgreSQL 16+, a writable media directory. No C: writes are required; keep temp/cache outside C:.

```bash
cp .env.example .env
# edit DATABASE_URL, SESSION_SECRET, CSRF_SECRET, APP_URL, WEB_URL, CORS_ORIGIN
npm install
npx prisma migrate deploy
npm run build
```

### Create first owner (secure authorized setup)

No public registration. No default admin password. No hardcoded credentials.

```bash
ADMIN_USERNAME=owner ADMIN_DISPLAY_NAME="Laboratory Owner" ADMIN_PASSWORD="a-long-secure-password" npm run admin:create
```

On Windows use `set` / PowerShell environment syntax. `ADMIN_PASSWORD` can be supplied via your secret manager. `npm run admin:create` refuses to create another admin if any user exists.

Alternatively first-run `/api/auth/setup` is available only when no users exist. In production set `SETUP_TOKEN` (or `ADMIN_SETUP_TOKEN`) and send `X-Setup-Token`; otherwise production requires `npm run admin:create`.

### Run

```bash
npm start
```

API: `http://localhost:4000`
Public site: `http://localhost:4000`
Admin: `http://localhost:4000/admin`
Health: `http://localhost:4000/api/health`

Development:

```bash
npm run dev
```

Vite: `http://localhost:5173`, API: `http://localhost:4000`, proxied `/api` and `/uploads`.

## Commands

- `npm run build` — Prisma generate + typecheck + production Vite build
- `npm run typecheck`
- `npm test`
- `npm run prisma:migrate` — development migration
- `npm run prisma:deploy` — production migration
- `npm run admin:create`
- `node scripts/verify-e2e.mjs` with `BASE_URL` against a running production server
- `npm run start`

## CMS coverage

Owner + employee + accountant. 1 owner + up to 5 employees + up to 2 accountants. Granular permissions. Business settings, branding, logo, favicon, homepage, navigation, footer, manager profile, services, categories, features, pricing, offers, scheduling + automatic expiration + manual termination, portfolio, media, testimonials, interviews, articles, content blocks, pages, comments moderation, contact inquiries, SEO, statuses, ordering, featured content. No employee internals are publicly listed. No fabricated claims or prices are seeded. Empty states are used.

## Financial

Real database records. Invoices, invoice items, payments, expenses, expense categories, financial records, financial documents, voiding + reversal, CSV export, granular accountant permissions, audit. Proper Prisma `Decimal`. No tax compliance is claimed.

## Docs

- docs/ARCHITECTURE.md
- docs/DEPLOYMENT.md
- docs/BACKUP_RESTORE.md
- docs/OWNER_USAGE.md
- docs/SECURITY.md
- docs/FINAL_TEST_REPORT.md
- docs/RUNTIME.md
