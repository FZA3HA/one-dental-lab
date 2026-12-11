import { describe, it, expect } from 'vitest';
import { isOfferActive } from './offers.js';

describe('isOfferActive', () => {
  const now = new Date('2026-12-06T12:00:00Z');
  it('active published offer with no schedule', () => { expect(isOfferActive({ status: 'PUBLISHED', startAt: null, endAt: null }, now)).toBe(true); });
  it('not active before start', () => { expect(isOfferActive({ status: 'PUBLISHED', startAt: new Date('2026-12-07T12:00:00Z'), endAt: null }, now)).toBe(false); });
  it('not active after end', () => { expect(isOfferActive({ status: 'PUBLISHED', startAt: null, endAt: new Date('2026-12-06T12:00:00Z') }, now)).toBe(false); });
  it('not active if not published', () => { expect(isOfferActive({ status: 'PAUSED', startAt: null, endAt: null }, now)).toBe(false); expect(isOfferActive({ status: 'TERMINATED', startAt: null, endAt: null }, now)).toBe(false); });
  it('not active scheduled', () => { expect(isOfferActive({ status: 'SCHEDULED', startAt: null, endAt: null }, now)).toBe(false); });
});
