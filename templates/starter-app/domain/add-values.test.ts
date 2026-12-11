import { describe, expect, it } from 'vitest';
import { addValues } from './add-values';

describe('addValues', () => {
  it('adds integers and decimal values without display rounding', () => {
    expect(addValues(12, 8)).toBe(20);
    expect(addValues(0.15, 0.2)).toBeCloseTo(0.35);
  });

  it('supports negative values', () => {
    expect(addValues(-4, 10)).toBe(6);
  });

  it('rejects non-finite inputs', () => {
    expect(() => addValues(Number.NaN, 1)).toThrow(RangeError);
  });
});
