# Runtime note

On this machine Node.js was not initially on PATH. Portable Node.js v26.14.0 was installed under `D:\Tools\node`. Portable PostgreSQL 16.4 was installed under `D:\Tools\pgsql`. Data `D:\Tools\pgsql-data`. Nothing was written to C:. Caches `D:\Caches\npm`. Temp `D:\Temp\opencode`. `.npmrc` uses D:. `.env` is local and ignored. No C: writes. No `C:\Program Files` modifications. No hardcoded secrets.

Local DB `onedental`. Test DB `onedental_test`. `pg_ctl` start. `DATABASE_URL`. `SESSION_SECRET`. `CSRF_SECRET`. generated random in local `.env`. No default admin password shipped.
