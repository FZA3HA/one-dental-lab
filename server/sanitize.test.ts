import { describe, it, expect } from 'vitest';
import { sanitizeRichText, escapeHtml, slugify, sanitizePlainText } from './sanitize.js';

describe('sanitizeRichText', () => {
  it('removes scripts and unsafe protocols', () => {
    const out = sanitizeRichText('<p>Hi</p><script>alert(1)</script><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">x</a>');
    expect(out).not.toContain('script');
    expect(out).not.toContain('onerror');
    expect(out).not.toContain('javascript:');
    expect(out).toContain('<p>Hi</p>');
  });
  it('keeps safe rich text', () => {
    expect(sanitizeRichText('<h2>Title</h2><ul><li>A</li></ul>')).toContain('<h2>Title</h2>');
  });
});

describe('escapeHtml', () => {
  it('escapes html', () => { expect(escapeHtml('<img src=x onerror=1>')).toBe('&lt;img src=x onerror=1&gt;'); });
});

describe('slugify', () => {
  it('creates safe slugs', () => { expect(slugify('Zirconia Crown!')).toBe('zirconia-crown'); });
});

describe('sanitizePlainText', () => {
  it('strips tags', () => { expect(sanitizePlainText('<b>Hi</b>')).toBe('Hi'); });
});
