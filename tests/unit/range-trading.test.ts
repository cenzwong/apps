import { describe, expect, it } from 'vitest';
import { pivots, expectedMove, positionSize } from '../../src/features/range-trading-hub/domain/calculator';
describe('range trading calculations', () => {
  it('preserves pivot levels, volatility and position sizing formulas', () => {
    expect(pivots(105, 95, 100)).toEqual({ r2: 110, r1: 105, pp: 100, s1: 95, s2: 90 });
    expect(expectedMove(100, 20, 365)).toEqual({ move: 20, upper: 120, lower: 80 });
    expect(positionSize(10000, 1, 100, 95)).toEqual({ risk: 100, units: 20 });
    expect(positionSize(10000, 1, 100, 100).units).toBe(0);
  });
});
