export interface Scenario { priceA: number; priceB: number; mpg: number; distance: number; spend: number }
export function calculate(input: Scenario) {
  const { priceA, priceB, mpg, distance, spend } = input;
  if (![priceA, priceB, mpg, distance, spend].every(Number.isFinite) || priceA <= 0 || priceB <= 0 || mpg <= 0 || distance < 0 || spend <= 0) return null;
  const priceDifference = priceA - priceB, litres = spend / (priceB / 100), grossSaving = litres * (priceDifference / 100);
  const detourLitres = distance / mpg * 4.54609, detourCost = detourLitres * priceB / 100;
  const costPerMile = 4.54609 / mpg * priceB / 100;
  return { priceDifference, litres, grossSaving, detourLitres, detourCost, netSaving: grossSaving - detourCost,
    breakEvenSpend: priceDifference > 0 ? detourCost * priceB / priceDifference : null,
    maxDistance: priceDifference > 0 ? grossSaving / costPerMile : null, costPerMile };
}
