import { describe, expect, it } from 'vitest';
import { calculate } from '../../src/features/petrol-station-optimizer/domain/calculator';
describe('petrol station comparison', () => {
  it('retains the original break-even model', () => {
    const value = calculate({ priceA: 139.9, priceB: 134.9, mpg: 60, distance: 4, spend: 50 });
    if (!value) throw new Error('Expected the valid petrol station scenario to calculate.');
    expect(value.detourCost).toBeCloseTo(4 / 60 * 4.54609 * 1.349, 10);
    expect(value.netSaving).toBeCloseTo(value.grossSaving - value.detourCost, 10);
    expect(value?.breakEvenSpend).not.toBeNull();
    expect(calculate({ priceA: 130, priceB: 140, mpg: 60, distance: 4, spend: 50 })?.breakEvenSpend).toBeNull();
    expect(calculate({ priceA: 0, priceB: 140, mpg: 60, distance: 4, spend: 50 })).toBeNull();
  });
});
