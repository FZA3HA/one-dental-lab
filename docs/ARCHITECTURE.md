# Architecture

## Layout

- `src/` React public site + admin
- `server/` Express API, auth, RBAC, sanitization, media, offers, finance, audit, seed, CLI
- `prisma/schema.prisma` normalized PostgreSQL schema + migrations
- `scripts/verify-e2e.mjs` real HTTP end to end verification
- `shared/` reserved for shared types

## API

Public `/api/public/*`. Admin `/api/admin/*`. Auth `/api/auth/*`. Health `/api/health`. Sitemap `/sitemap.xml`. Robots `/robots.txt`. Uploads `/uploads/*`.

## Data

PostgreSQL. Foreign keys. Constraints. Indexes. `ContentStatus`. `OfferStatus`. `CommentStatus`. `InvoiceStatus`. `Decimal` money. `Session`. `UserPermission`. `AuditLog`. `MediaAsset`. `SitePage` + `SitePageSection` + `ContentBlock`. No complex business content in a single JSON column except justified flexible content configuration. No employee public listing. Financial records preserved.

## Auth

`scrypt` password hashing. Random session token stored as SHA-256. `httpOnly` `SameSite=Lax` `Secure` in production. Session expiration. Session invalidation on password change. Login rate limiting. Lockout. CSRF. Owner protected. No public registration. First-run owner only. No plaintext passwords. No hashes returned. No secrets logged.

## Media

`MediaStorage`. `LocalMediaStorage`. `S3MediaStorage`. MIME + extension + magic checks. Size. Safe random names. No SVG/JS/HTML. Dependency checks. Replacement. External video URLs. `/uploads` `nosniff`.

## Offers

Backend active query. `expireOffers`. 60s scheduler. `PUBLISHED`. `startAt`. `endAt`. `timezone`. Not frontend-only. `EXPIRED`. Manual `TERMINATED`. Preserved.
