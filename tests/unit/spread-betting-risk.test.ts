import { describe, expect, it } from 'vitest';
import {
  calculateAdvisorResults,
  calculateProfitStats,
  createPayoffSeries,
  estimateProbabilityOfRuin,
  parseRiskValue,
  profitAtPrice,
  type RiskInputs
} from '../../src/features/spread-betting-risk-advisor/domain/risk';

const base: RiskInputs = {
  currentPrice: 150,
  entryPrice: 150,
  strikePrice: 145,
  premium: 5,
  betSize: 10,
  strategy: 'none',
  gsloLevel: 130,
  longStrike: 130,
  longPremium: 2
};

describe('spread betting payoff calculations', () => {
  it('preserves naked short put outputs and pence-to-pound scale', () => {
    expect(calculateProfitStats(base)).toEqual({ liveProfit: 50, maxProfit: 50, maxLoss: 1400, breakeven: 140 });
    expect(profitAtPrice(90, base)).toBe(-500);
  });

  it('preserves GSLO stop cost and stop-floor behavior', () => {
    const gslo = { ...base, strategy: 'gslo' as const };
    expect(calculateProfitStats(gslo)).toEqual({ liveProfit: 45, maxProfit: 45, maxLoss: 155, breakeven: 140.5 });
    expect(profitAtPrice(90, gslo)).toBe(-105);
  });

  it('preserves vertical spread payoff and maximum risk formulas', () => {
    const spread = { ...base, strategy: 'spread' as const };
    expect(calculateProfitStats(spread)).toEqual({ liveProfit: 30, maxProfit: 30, maxLoss: 120, breakeven: 142 });
    expect(profitAtPrice(90, spread)).toBe(-120);
  });

  it('creates the same 61 payoff samples from 60% to 140% of entry', () => {
    const points = createPayoffSeries(base);
    expect(points).toHaveLength(61);
    expect(points[0]).toMatchObject({ price: 90, label: '90.0', profit: -500 });
    expect(points[30]).toMatchObject({ price: 150, label: '150.0', profit: 50 });
    expect(points.at(-1)).toMatchObject({ price: 210, label: '210.0', profit: 50 });
  });

  it('retains the six-uniform approximation and 500 simulated paths', () => {
    expect(estimateProbabilityOfRuin(150, 140, () => 0.5)).toBe(0);
    expect(estimateProbabilityOfRuin(150, 149, () => 0, 500)).toBe(100);
    expect(calculateAdvisorResults(base, () => 0.5).probabilityOfRuin).toBe(0);
  });

  it('retains the legacy zero fallback for empty or invalid input', () => {
    expect(parseRiskValue('')).toBe(0);
    expect(parseRiskValue('not-a-number')).toBe(0);
    expect(parseRiskValue('-4.5')).toBe(-4.5);
  });
});
