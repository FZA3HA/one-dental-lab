# Backup and restore

## PostgreSQL

```bash
pg_dump --format=custom --file=onedental-$(date +%F).dump "$DATABASE_URL"
```

Restore into a fresh database:

```bash
createdb onedental_restore
pg_restore --clean --if-exists --no-owner --dbname=postgresql://.../onedental_restore onedental-YYYY-MM-DD.dump
```

Then `npx prisma migrate deploy`. Test restore on a non-production instance.

## Media

Local: backup `MEDIA_ROOT` (`uploads/`). S3: bucket versioning + cross-region backup. Backup `.env` secrets securely, not in repo. Restore DB + media together. Preserve `storageKey`. `MediaAsset` references `onDelete: SetNull`. Dependency checks reduce broken references. Audit logs retained on user deletion.
