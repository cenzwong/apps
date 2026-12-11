import { describe, expect, it } from 'vitest';
import { convert, parseInput } from '../../src/features/fuel-economy-converter/domain/conversion';

describe('fuel economy conversion', () => {
  it('uses the legacy constants in both directions', () => {
    expect(convert(6.2, 'l100')?.mpguk).toBeCloseTo(282.481 / 6.2, 10);
    expect(convert(45, 'mpguk')?.l100).toBeCloseTo(282.481 / 45, 10);
    expect(convert(32, 'mpgus')?.l100).toBeCloseTo(235.215 / 32, 10);
    expect(convert(20, 'kml')?.l100).toBe(5);
  });
  it('rejects invalid values and preserves comma parsing', () => {
    expect(convert(0, 'l100')).toBeNull();
    expect(convert(Infinity, 'l100')).toBeNull();
    expect(parseInput('1,234')).toBe(1234);
    expect(parseInput('')).toBeNaN();
  });
});
