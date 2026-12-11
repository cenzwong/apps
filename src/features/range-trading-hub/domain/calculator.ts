export function pivots(high: number, low: number, close: number) {
  const pp = (high + low + close) / 3;
  return { r2: pp + (high - low), r1: 2 * pp - low, pp, s1: 2 * pp - high, s2: pp - (high - low) };
}
export function expectedMove(price: number, ivPercent: number, days: number) {
  const move = price * ivPercent / 100 * Math.sqrt(days / 365);
  return { move, upper: price + move, lower: price - move };
}
export function positionSize(balance: number, riskPercent: number, entry: number, stop: number) {
  const risk = balance * riskPercent / 100, distance = Math.abs(entry - stop);
  return { risk, units: distance === 0 ? 0 : risk / distance };
}
