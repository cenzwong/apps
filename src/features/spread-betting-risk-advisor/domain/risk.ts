export type Strategy = 'none' | 'gslo' | 'spread';

export interface RiskInputs {
  currentPrice: number;
  entryPrice: number;
  strikePrice: number;
  premium: number;
  betSize: number;
  strategy: Strategy;
  gsloLevel: number;
  longStrike: number;
  longPremium: number;
}

export interface PayoffPoint {
  price: number;
  label: string;
  profit: number;
}

export interface AdvisorResults {
  liveProfit: number;
  maxProfit: number;
  maxLoss: number;
  breakeven: number;
  sliderMin: number;
  sliderMax: number;
  payoff: PayoffPoint[];
  probabilityOfRuin: number;
}

/** Mirrors the original page's `parseFloat(value) || 0` input behavior. */
export function parseRiskValue(value: string): number {
  return Number.parseFloat(value) || 0;
}

export function profitAtPrice(price: number, input: RiskInputs): number {
  if (input.strategy === 'gslo') {
    const actualPrice = Math.max(price, input.gsloLevel);
    return (input.premium - 0.5 - Math.max(0, input.strikePrice - actualPrice)) * input.betSize;
  }
  if (input.strategy === 'spread') {
    const netPremium = input.premium - input.longPremium;
    const lossOnShort = Math.max(0, input.strikePrice - price);
    const gainOnLong = Math.max(0, input.longStrike - price);
    return (netPremium - lossOnShort + gainOnLong) * input.betSize;
  }
  return (input.premium - Math.max(0, input.strikePrice - price)) * input.betSize;
}

export function calculateProfitStats(input: RiskInputs): Pick<AdvisorResults, 'liveProfit' | 'maxProfit' | 'maxLoss' | 'breakeven'> {
  let maxProfit: number;
  let maxLoss: number;
  let breakeven: number;

  if (input.strategy === 'gslo') {
    const stopCost = 0.5;
    maxProfit = (input.premium - stopCost) * input.betSize;
    maxLoss = (input.strikePrice - input.gsloLevel) * input.betSize + (stopCost * input.betSize);
    breakeven = input.strikePrice - (input.premium - stopCost);
  } else if (input.strategy === 'spread') {
    const netPremium = input.premium - input.longPremium;
    maxProfit = netPremium * input.betSize;
    maxLoss = (input.strikePrice - input.longStrike - netPremium) * input.betSize;
    breakeven = input.strikePrice - netPremium;
  } else {
    maxProfit = input.premium * input.betSize;
    maxLoss = (input.strikePrice - input.premium) * input.betSize;
    breakeven = input.strikePrice - input.premium;
  }

  return {
    liveProfit: profitAtPrice(input.currentPrice, input),
    maxProfit,
    maxLoss,
    breakeven
  };
}

export function createPayoffSeries(input: RiskInputs, points = 60): PayoffPoint[] {
  const minimum = input.entryPrice * 0.6;
  const maximum = input.entryPrice * 1.4;
  const step = (maximum - minimum) / points;
  return Array.from({ length: points + 1 }, (_, index) => {
    const price = minimum + step * index;
    return { price, label: price.toFixed(1), profit: profitAtPrice(price, input) };
  });
}

export function estimateProbabilityOfRuin(
  startPrice: number,
  breakeven: number,
  random: () => number = Math.random,
  simulations = 500
): number {
  const volatility = 0.3;
  const days = 30;
  const dailyStep = 1 / 365;
  let pathsThatHitBreakeven = 0;

  for (let path = 0; path < simulations; path += 1) {
    let price = startPrice;
    let hitBreakeven = false;
    for (let day = 0; day < days; day += 1) {
      const normalApproximation = (
        random() + random() + random() + random() + random() + random() - 3
      ) / 1.5;
      price *= Math.exp((-0.5 * volatility * volatility) * dailyStep + volatility * Math.sqrt(dailyStep) * normalApproximation);
      if (price <= breakeven) {
        hitBreakeven = true;
        break;
      }
    }
    if (hitBreakeven) pathsThatHitBreakeven += 1;
  }

  return (pathsThatHitBreakeven / simulations) * 100;
}

export function calculateAdvisorResults(input: RiskInputs, random: () => number = Math.random): AdvisorResults {
  const stats = calculateProfitStats(input);
  const payoff = createPayoffSeries(input);
  return {
    ...stats,
    sliderMin: Math.floor(input.entryPrice * 0.5),
    sliderMax: Math.ceil(input.entryPrice * 1.5),
    payoff,
    probabilityOfRuin: estimateProbabilityOfRuin(input.entryPrice, stats.breakeven, random)
  };
}
