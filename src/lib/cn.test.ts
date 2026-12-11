import { describe, it, expect } from 'vitest';
import { cn } from './cn';

describe('cn', () => { it('merges classes', () => { expect(cn('p-2', 'p-4', 'text-sm')).toBe('p-4 text-sm'); }); });
