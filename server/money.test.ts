import { describe, it, expect } from 'vitest';
import Decimal from 'decimal.js';

describe('money decimals', () => {
  it('avoids floating point errors', () => {
    const a = new Decimal('0.1'); const b = new Decimal('0.2');
    expect(a.plus(b).toString()).toBe('0.3');
    expect(a.plus(b).toString()).not.toBe('0.30000000000000004');
  });
  it('calculates invoice totals', () => { expect(new Decimal('12.34').mul(2).plus(new Decimal('1.11')).toString()).toBe('25.79'); });
});
