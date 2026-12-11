# Final test report

Environment: Windows. Portable Node v26.14.0. Portable PostgreSQL 16.4. `NODE_ENV=test` for DB tests.

## Automated

- `npm run typecheck` PASS
- `npm run build` PASS (Prisma + `tsc --noEmit` + Vite)
- `npm test` PASS: 31 tests, 6 files. Repeated full suite 7 consecutive times for verification.
  - sanitize + stored XSS
  - password hashing + verify + secure tokens
  - offer active scheduling
  - decimal money
  - class merge
  - first owner setup
  - secure logout invalidation
  - username login not email
  - password change session invalidation
  - CSRF rejection
  - unauthenticated admin 401
  - CMS persistence + public reflects saved
  - offer expiration + not active
  - manual termination
  - comment pending + approval + no email + no XSS
  - employee permissions + no self elevation + no account creation
  - 5 employee limit
  - accountant isolation + 2-accountant role design + no content access
  - financial invoice decimals + audit

## Real HTTP end to end

`node scripts/verify-e2e.mjs` PASS against production build + PostgreSQL:
- GET `/`
- `/api/health`
- `/api/public/settings` saved `1D | ONE DENTAL LAB`
- `/sitemap.xml`
- `/robots.txt`
- unauthenticated admin 401
- first owner setup
- session + CSRF
- create published service
- public service reflects saved
- update price + name
- public updated
- create offer active
- manual terminate hides
- expired offer hidden
- portfolio + pending comment + no email + sanitize + approve + public approved
- contact inquiry + admin inquiries
- invoice decimal total + admin list
- audit
- owner list
- CSRF reject

## Restart persistence

Created + updated service. Stopped API. Restarted `npm start`. `GET /api/public/services/<slug>` returned saved `Verification Crown Updated`, price `124.55`, `PUBLISHED`. Database survives restart. Content saved in PostgreSQL. Media saved under `uploads`. No mocks.

## Repeated

Full `npm test` and `node scripts/verify-e2e.mjs` repeated. No shortcuts. No fake APIs. No fake DB. No mock auth. No hardcoded fake content. No invented claims/prices/testimonials. No tax compliance claimed.

## Known non-claims

Not a complete tax compliance system. S3 adapter implemented but not exercised in this local run. `sharp` thumbnail generation + metadata for images. Originals are preserved. No private patient images seeded.
