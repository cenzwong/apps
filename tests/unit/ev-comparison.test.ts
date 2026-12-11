import { describe, expect, it } from 'vitest';
import { calculate, defaults, pairedValue } from '../../src/features/ev-petrol-price-converter/domain/calculator';

describe('EV and petrol cost comparison', () => {
  it('retains the original UK and US gallon calculations', () => {
    expect(calculate(defaults).ev).toBeCloseTo(10000 / 3.5 * 0.27, 8);
    expect(calculate(defaults).petrol).toBeCloseTo(10000 / 45 * 4.54609 * 1.45, 8);
    expect(calculate({ ...defaults, gallonType: 'US' }).petrol).toBeCloseTo(10000 / 45 * 3.78541 * 1.45, 8);
  });
  it('retains original conversion rounding and zero defaults', () => {
    expect(pairedValue(defaults, 'fuelMpg').fuelL100).toBe('6.3');
    expect(pairedValue({ ...defaults, evEffKwh: '20' }, 'evEffKwh').evEffMi).toBe('3.11');
    expect(calculate({ ...defaults, distance: '0' }).ev).toBe(0);
  });
});
