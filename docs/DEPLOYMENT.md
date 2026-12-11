# Deployment

## Requirements

Node.js LTS. PostgreSQL 16+. Media volume or S3-compatible bucket. Reverse proxy HTTPS. Secret manager. No secrets in repo. No default admin. No C: writes.

## Environment

Copy `.env.example`. Set `NODE_ENV=production`. `DATABASE_URL=postgresql://...`. `SESSION_SECRET` + `CSRF_SECRET` long random. `COOKIE_SECURE=true`. `APP_URL=https://...`. `WEB_URL=...`. `CORS_ORIGIN=https://...`. `MEDIA_ROOT`. `PUBLIC_MEDIA_URL`. `MAX_UPLOAD_BYTES`. `DEFAULT_CURRENCY`. `DEFAULT_TIMEZONE`. `DEFAULT_LANGUAGE`. `DEFAULT_DIRECTION`. `SETUP_TOKEN` for first-run. `ADMIN_SETUP_TOKEN` alternate. S3 variables if `MEDIA_STORAGE=s3`: `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL`, `S3_FORCE_PATH_STYLE`. Secrets stay server-side.

## Build

```bash
npm ci
npx prisma migrate deploy
npm run build
```

## First owner

```bash
ADMIN_USERNAME=owner ADMIN_DISPLAY_NAME="Laboratory Owner" ADMIN_PASSWORD="..." npm run admin:create
```

Then sign in `/admin`. Change password. Create employees/accountants. No public staff registration.

## Run

```bash
npm start
```

Serves API + `dist` + uploads. Put PostgreSQL backups + media in persistent volumes. Set `COOKIE_SECURE=true`. HTTPS. Do not expose `/api/admin`. Keep `.env` out of git. No C:.

## S3

Set `MEDIA_STORAGE=s3`. `S3MediaStorage` uses `@aws-sdk/client-s3`. Local `/uploads` not needed for uploads. Ensure bucket private or public read only for published media. No storage secrets reach browser.

## Maintenance

Owner can set maintenance mode. `robots`. SEO. `prisma migrate deploy`. Session secret rotation invalidates sessions. No tax compliance claimed.
