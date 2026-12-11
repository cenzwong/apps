import { describe, expect, it } from 'vitest';
import { getDefaultInputs, getOptionStats, getPayoffSeries, getStrategy, strategies } from '../../src/features/optionflow/domain/options';

describe('OptionFlow payoff models', () => {
  it('retains all ten strategies and their legacy payoff values', () => {
    expect(strategies).toHaveLength(10);
    expect(getStrategy('long_call').payoff(120, { k1: 100, p1: 5 })).toBe(15);
    expect(getStrategy('long_put').payoff(80, { k1: 100, p1: 5 })).toBe(15);
    expect(getStrategy('short_call').payoff(120, { k1: 100, p1: 5 })).toBe(-15);
    expect(getStrategy('covered_call').payoff(120, { s0: 100, k1: 110, p1: 3 })).toBe(13);
    expect(getStrategy('iron_condor').payoff(100, { k1: 90, k2: 85, k3: 110, k4: 115, p1: 2 })).toBe(2);
  });

  it('matches default long-call metrics and maintains the legacy half-dollar graph spacing', () => {
    const strategy = getStrategy('long_call');
    const input = getDefaultInputs(strategy);
    expect(getOptionStats('long_call', input, 'en')).toEqual({ cost: '$500.00', reward: 'Unlimited', risk: '$500.00', breakeven: '$105.00' });
    const points = getPayoffSeries(strategy, 100, input);
    expect(points[0]).toEqual({ stock: 20, profit: -5 });
    expect(points.at(-1)).toEqual({ stock: 180, profit: 75 });
    expect(points[1].stock - points[0].stock).toBe(0.5);
  });

  it('preserves two breakeven points and bilingual metrics', () => {
    expect(getOptionStats('straddle', { k1: 100, p1: 10 }, 'hk').breakeven).toBe('$90.00 / $110.00');
    expect(getOptionStats('short_call', { k1: 100, p1: 5 }, 'hk')).toEqual({ cost: '+$500.00（收入）', reward: '$500.00', risk: '無限', breakeven: '$105.00' });
  });
});
