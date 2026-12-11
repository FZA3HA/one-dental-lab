import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, generateSecureToken, hashToken } from './auth.js';

describe('password hashing', () => {
  it('hashes and verifies without storing plaintext', () => {
    const hash = hashPassword('correct horse battery staple');
    expect(hash).not.toContain('correct horse');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(verifyPassword('correct horse battery staple', hash)).toBe(true);
    expect(verifyPassword('wrong', hash)).toBe(false);
  });
  it('rejects malformed hashes', () => { expect(verifyPassword('x', 'not-a-hash')).toBe(false); });
});

describe('tokens', () => {
  it('generates secure random tokens', () => { expect(generateSecureToken()).not.toBe(generateSecureToken()); expect(generateSecureToken().length).toBeGreaterThan(32); });
  it('hashes token for storage', () => { const t = generateSecureToken(); expect(hashToken(t)).not.toBe(t); expect(hashToken(t)).toHaveLength(64); });
});
