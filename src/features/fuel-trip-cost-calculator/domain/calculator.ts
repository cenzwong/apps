export type DistanceUnit = 'km' | 'mi';
export type EconomyUnit = 'L100' | 'MPG_UK' | 'MPG_US';
export type PriceUnit = 'perL' | 'perGalUK' | 'perGalUS';

export const LITRES_PER_UK_GALLON = 4.54609;
export const LITRES_PER_US_GALLON = 3.78541;
const KM_PER_MILE = 1.609344;

export function litresUsed(distance: number, distanceUnit: DistanceUnit, economy: number, economyUnit: EconomyUnit): number {
  if (!Number.isFinite(distance) || !Number.isFinite(economy) || distance <= 0 || economy <= 0) return NaN;
  const km = distanceUnit === 'mi' ? distance * KM_PER_MILE : distance;
  const litresPerKm = economyUnit === 'L100' ? economy / 100 :
    (1 / economy * (economyUnit === 'MPG_UK' ? LITRES_PER_UK_GALLON : LITRES_PER_US_GALLON)) / KM_PER_MILE;
  return km * litresPerKm;
}

export function pricePerLitre(price: number, unit: PriceUnit): number {
  if (!Number.isFinite(price) || price < 0) return NaN;
  if (unit === 'perL') return price;
  if (unit === 'perGalUK') return price / LITRES_PER_UK_GALLON;
  if (unit === 'perGalUS') return price / LITRES_PER_US_GALLON;
  return NaN;
}

export function formatFuel(value: number): string {
  return Number.isFinite(value) ? (Math.round(value * 1000) / 1000).toFixed(3) : '–';
}

export function formatMoney(value: number, currency: string, decimals: number): string {
  if (!Number.isFinite(value)) return '–';
  const code = currency.trim() || 'GBP';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: code, maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(value);
  } catch {
    return `${code} ${value.toFixed(decimals)}`;
  }
}
