import { describe, expect, it } from 'vitest';
import { formatFuel, formatMoney, litresUsed, pricePerLitre } from '../../src/features/fuel-trip-cost-calculator/domain/calculator';

describe('fuel trip calculations', () => {
  it('converts distances, economy and prices using the original constants', () => {
    expect(litresUsed(500, 'km', 7, 'L100')).toBeCloseTo(35, 10);
    expect(litresUsed(150, 'mi', 45, 'MPG_UK')).toBeCloseTo(150 / 45 * 4.54609, 10);
    expect(litresUsed(150, 'mi', 30, 'MPG_US')).toBeCloseTo(150 / 30 * 3.78541, 10);
    expect(pricePerLitre(4.54609, 'perGalUK')).toBeCloseTo(1, 10);
    expect(pricePerLitre(3.78541, 'perGalUS')).toBeCloseTo(1, 10);
  });
  it('handles invalid and zero inputs consistently with the original', () => {
    expect(litresUsed(0, 'km', 7, 'L100')).toBeNaN();
    expect(litresUsed(1, 'km', 0, 'L100')).toBeNaN();
    expect(pricePerLitre(-1, 'perL')).toBeNaN();
    expect(pricePerLitre(0, 'perL')).toBe(0);
    expect(formatFuel(NaN)).toBe('–');
    expect(formatMoney(NaN, 'GBP', 2)).toBe('–');
    expect(formatMoney(12.5, 'BAD123', 2)).toBe('BAD123 12.50');
  });
});
