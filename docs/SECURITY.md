# Security

- Secure password hashing (`scrypt`, not plaintext, not MD5/SHA1). No password hash returned. No public registration. No default admin. Session invalidation on password change/reset. Login rate limiting + lockout. Protected primary owner. No employee self elevation. Backend RBAC on every admin API. Accountant isolation. Account limits backend.
- Secure session management. `httpOnly`. `SameSite=Lax`. `Secure` in production. Expiration. Session table. No session token logs. CSRF for admin mutations. Rate limiting public + auth.
- SQL injection protection via Prisma. Input validation Zod + allowed fields. No role injection. No `__proto__`. Output escaping. Stored XSS protection `sanitize-html`. Safe rich text. Public comments text. No arbitrary JS. Safe URL schemes.
- Secure uploads. MIME + extension + magic. Size. Safe random. No dangerous types. `nosniff`. No silent deletion of referenced media. S3 secrets server side. No secrets committed. No internal DB errors production. No undocumented backdoor. Audit log protected. No plaintext password/session in audit.
- CSP note: `helmet` baseline. Consider strict CSP at reverse proxy. `CORS` explicit. `trust proxy` with secure proxy. `COOKIE_SECURE`.
- Financial protected. Proper decimals. Void/reversal. No historical silent rewrite. No tax compliance claim. No auth data in financial records.
