export type OptionLanguage = 'en' | 'hk';
export type OptionStrategyId = 'long_call' | 'long_put' | 'short_call' | 'short_put' | 'covered_call' | 'cash_secured_put' | 'bull_call_spread' | 'bear_put_spread' | 'straddle' | 'iron_condor';
export type OptionInputId = 'k1' | 'k2' | 'k3' | 'k4' | 'p1' | 's0';
export type OptionInputs = Partial<Record<OptionInputId, number>>;
export type Copy = Record<OptionLanguage, string>;
export type OptionStrategy = { id: OptionStrategyId; name: Copy; sentiment: Copy; description: Copy; group: 'single' | 'income' | 'spreads' | 'advanced'; inputs: { id: OptionInputId; label: Copy; value: number }[]; payoff: (stock: number, input: OptionInputs) => number };

const v = (input: OptionInputs, key: OptionInputId) => input[key] ?? 0;
const max = Math.max;

export const strategies: OptionStrategy[] = [
  { id: 'long_call', name: { en: 'Long Call', hk: '買入認購期權' }, sentiment: { en: 'Bullish', hk: '看好' }, description: { en: 'Buy a call for unlimited upside. Profit = Max(0, Stock − Strike) − Premium.', hk: '買入認購期權。當股價大幅上升超過「行使價 + 期權金」時獲利，回報理論上無限。' }, group: 'single', inputs: [{ id: 'k1', label: { en: 'Strike', hk: '行使價' }, value: 100 }, { id: 'p1', label: { en: 'Premium', hk: '期權金' }, value: 5 }], payoff: (s, i) => max(0, s - v(i, 'k1')) - v(i, 'p1') },
  { id: 'long_put', name: { en: 'Long Put', hk: '買入認沽期權' }, sentiment: { en: 'Bearish', hk: '看淡' }, description: { en: 'Buy a put for downside protection. Profit = Max(0, Strike − Stock) − Premium.', hk: '買入認沽期權。當股價下跌低於「行使價 - 期權金」時獲利，適合對沖或看淡。' }, group: 'single', inputs: [{ id: 'k1', label: { en: 'Strike', hk: '行使價' }, value: 100 }, { id: 'p1', label: { en: 'Premium', hk: '期權金' }, value: 5 }], payoff: (s, i) => max(0, v(i, 'k1') - s) - v(i, 'p1') },
  { id: 'short_call', name: { en: 'Short Call (Naked)', hk: '沽出認購 (裸售)' }, sentiment: { en: 'Bearish / Neutral', hk: '看淡 / 牛皮' }, description: { en: 'Sell a call to collect premium. Losses can grow without limit if the stock rises.', hk: '沽出認購期權以賺取期權金；若股價大幅上升，損失理論上無限。' }, group: 'single', inputs: [{ id: 'k1', label: { en: 'Strike', hk: '行使價' }, value: 100 }, { id: 'p1', label: { en: 'Premium', hk: '期權金' }, value: 5 }], payoff: (s, i) => v(i, 'p1') - max(0, s - v(i, 'k1')) },
  { id: 'short_put', name: { en: 'Short Put (Naked)', hk: '沽出認沽 (裸售)' }, sentiment: { en: 'Bullish / Neutral', hk: '看好 / 牛皮' }, description: { en: 'Sell a put to collect premium. The largest loss occurs if the stock falls to zero.', hk: '沽出認沽期權以賺取期權金；最大風險發生在股價跌至零時。' }, group: 'single', inputs: [{ id: 'k1', label: { en: 'Strike', hk: '行使價' }, value: 100 }, { id: 'p1', label: { en: 'Premium', hk: '期權金' }, value: 5 }], payoff: (s, i) => v(i, 'p1') - max(0, v(i, 'k1') - s) },
  { id: 'covered_call', name: { en: 'Covered Call', hk: '備兌認購期權' }, sentiment: { en: 'Slightly Bullish', hk: '微看好' }, description: { en: 'Hold stock and sell a call. Premium lowers the holding cost, while upside is capped at the strike.', hk: '持有股票並沽出 Call。期權金可降低持倉成本，但利潤受限於行使價。' }, group: 'income', inputs: [{ id: 's0', label: { en: 'Stock Cost', hk: '股票成本' }, value: 100 }, { id: 'k1', label: { en: 'Short Strike', hk: '沽出價' }, value: 110 }, { id: 'p1', label: { en: 'Premium', hk: '期權金' }, value: 3 }], payoff: (s, i) => (s - v(i, 's0')) + (v(i, 'p1') - max(0, s - v(i, 'k1'))) },
  { id: 'cash_secured_put', name: { en: 'Cash-Secured Put', hk: '現金擔保認沽期權' }, sentiment: { en: 'Bullish / Neutral', hk: '看好 / 牛皮' }, description: { en: 'Sell a put and reserve cash to buy the stock. Often used for income or a planned entry price.', hk: '預留現金並沽出 Put，目標是賺取期權金或以更低價格「接貨」。' }, group: 'income', inputs: [{ id: 'k1', label: { en: 'Short Strike', hk: '沽出價' }, value: 95 }, { id: 'p1', label: { en: 'Premium', hk: '期權金' }, value: 3 }], payoff: (s, i) => v(i, 'p1') - max(0, v(i, 'k1') - s) },
  { id: 'bull_call_spread', name: { en: 'Bull Call Spread', hk: '牛市認購價差' }, sentiment: { en: 'Moderate Bullish', hk: '溫和看好' }, description: { en: 'Buy a lower-strike call and sell a higher-strike call. Risk and reward are both limited.', hk: '買入低 K Call 並沽出高 K Call，風險與回報皆有上限。' }, group: 'spreads', inputs: [{ id: 'k1', label: { en: 'Long Strike', hk: '買入價' }, value: 95 }, { id: 'k2', label: { en: 'Short Strike', hk: '沽出價' }, value: 105 }, { id: 'p1', label: { en: 'Net Cost', hk: '淨支出' }, value: 4 }], payoff: (s, i) => (max(0, s - v(i, 'k1')) - max(0, s - v(i, 'k2'))) - v(i, 'p1') },
  { id: 'bear_put_spread', name: { en: 'Bear Put Spread', hk: '熊市認沽價差' }, sentiment: { en: 'Moderate Bearish', hk: '溫和看淡' }, description: { en: 'Buy a higher-strike put and sell a lower-strike put. Risk and reward are both limited.', hk: '買入高 K Put 並沽出低 K Put，預期股價溫和下跌。' }, group: 'spreads', inputs: [{ id: 'k1', label: { en: 'Long Strike', hk: '買入價' }, value: 105 }, { id: 'k2', label: { en: 'Short Strike', hk: '沽出價' }, value: 95 }, { id: 'p1', label: { en: 'Net Cost', hk: '淨支出' }, value: 4 }], payoff: (s, i) => (max(0, v(i, 'k1') - s) - max(0, v(i, 'k2') - s)) - v(i, 'p1') },
  { id: 'straddle', name: { en: 'Long Straddle', hk: '長跨式期權' }, sentiment: { en: 'High Volatility', hk: '波動率看好' }, description: { en: 'Buy a call and put at the same strike. The strategy can profit from a large move in either direction.', hk: '同時買入相同行使價的 Call 和 Put，只要股價大升或大跌即可獲利。' }, group: 'advanced', inputs: [{ id: 'k1', label: { en: 'Strike', hk: '行使價' }, value: 100 }, { id: 'p1', label: { en: 'Total Cost', hk: '總支出' }, value: 10 }], payoff: (s, i) => max(0, s - v(i, 'k1')) + max(0, v(i, 'k1') - s) - v(i, 'p1') },
  { id: 'iron_condor', name: { en: 'Iron Condor', hk: '鐵鷹式期權' }, sentiment: { en: 'Neutral', hk: '預期橫行' }, description: { en: 'Combine four legs. Maximum profit is the net credit if the stock stays between the short strikes.', hk: '預期股價到期時維持在中間範圍內，賺取時間價值損耗。' }, group: 'advanced', inputs: [{ id: 'k1', label: { en: 'Put Sell Strike', hk: '沽出認沽' }, value: 90 }, { id: 'k2', label: { en: 'Put Buy Strike', hk: '買入認沽' }, value: 85 }, { id: 'k3', label: { en: 'Call Sell Strike', hk: '沽出認購' }, value: 110 }, { id: 'k4', label: { en: 'Call Buy Strike', hk: '買入認購' }, value: 115 }, { id: 'p1', label: { en: 'Net Credit', hk: '淨收入' }, value: 2 }], payoff: (s, i) => v(i, 'p1') - (max(0, v(i, 'k1') - s) - max(0, v(i, 'k2') - s)) - (max(0, s - v(i, 'k3')) - max(0, s - v(i, 'k4'))) }
];

export const strategyGroups = {
  single: { en: 'Single Leg', hk: '單邊策略' }, income: { en: 'Income Strategy', hk: '收入策略' }, spreads: { en: 'Vertical Spreads', hk: '價差策略' }, advanced: { en: 'Advanced', hk: '進階策略' }
} as const;

export function getStrategy(id: OptionStrategyId) { return strategies.find(strategy => strategy.id === id) ?? strategies[0]; }
export function getDefaultInputs(strategy: OptionStrategy): OptionInputs { return Object.fromEntries(strategy.inputs.map(input => [input.id, input.value])) as OptionInputs; }
export function getPayoffSeries(strategy: OptionStrategy, spot: number, input: OptionInputs) {
  const min = Math.min(spot * .5, 20);
  const maxX = Math.max(spot * 1.5, 180);
  const points = Math.round((maxX - min) * 2);
  return Array.from({ length: points + 1 }, (_, index) => {
    const stock = min + index * .5;
    return { stock, profit: strategy.payoff(stock, input) };
  });
}

export type OptionStats = { cost: string; reward: string; risk: string; breakeven: string };
const money = (value: number) => `$${value.toFixed(2)}`;
export function getOptionStats(type: OptionStrategyId, i: OptionInputs, language: OptionLanguage): OptionStats {
  const premium = v(i, 'p1');
  const multiplier = 100;
  const credit = language === 'en' ? ' (Credit)' : '（收入）';
  const unlimited = language === 'en' ? 'Unlimited' : '無限';
  const riskZero = language === 'en' ? 'Downside exposure' : '股價跌至 0 之風險';
  const creditValue = `+${money(premium * multiplier)}${credit}`;
  switch (type) {
    case 'long_call': return { cost: money(premium * multiplier), reward: unlimited, risk: money(premium * multiplier), breakeven: money(v(i, 'k1') + premium) };
    case 'long_put': return { cost: money(premium * multiplier), reward: money((v(i, 'k1') - premium) * multiplier), risk: money(premium * multiplier), breakeven: money(v(i, 'k1') - premium) };
    case 'short_call': return { cost: creditValue, reward: money(premium * multiplier), risk: unlimited, breakeven: money(v(i, 'k1') + premium) };
    case 'short_put': case 'cash_secured_put': return { cost: creditValue, reward: money(premium * multiplier), risk: money((v(i, 'k1') - premium) * multiplier), breakeven: money(v(i, 'k1') - premium) };
    case 'covered_call': return { cost: money((v(i, 's0') - premium) * multiplier), reward: money((v(i, 'k1') - v(i, 's0') + premium) * multiplier), risk: riskZero, breakeven: money(v(i, 's0') - premium) };
    case 'bull_call_spread': return { cost: money(premium * multiplier), reward: money((v(i, 'k2') - v(i, 'k1') - premium) * multiplier), risk: money(premium * multiplier), breakeven: money(v(i, 'k1') + premium) };
    case 'bear_put_spread': return { cost: money(premium * multiplier), reward: money((v(i, 'k1') - v(i, 'k2') - premium) * multiplier), risk: money(premium * multiplier), breakeven: money(v(i, 'k1') - premium) };
    case 'straddle': return { cost: money(premium * multiplier), reward: unlimited, risk: money(premium * multiplier), breakeven: `${money(v(i, 'k1') - premium)} / ${money(v(i, 'k1') + premium)}` };
    case 'iron_condor': return { cost: creditValue, reward: money(premium * multiplier), risk: money((Math.max(v(i, 'k1') - v(i, 'k2'), v(i, 'k4') - v(i, 'k3')) - premium) * multiplier), breakeven: `${money(v(i, 'k1') - premium)} / ${money(v(i, 'k3') + premium)}` };
  }
}
