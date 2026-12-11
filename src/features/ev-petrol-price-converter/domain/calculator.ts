export type Inputs = { currency: string; distance: string; elecPrice: string; evEffMi: string; evEffKwh: string; fuelPrice: string; fuelMpg: string; fuelL100: string; gallonType: string };
export const defaults: Inputs = { currency: '£', distance: '10000', elecPrice: '0.27', evEffMi: '3.5', evEffKwh: '17.7', fuelPrice: '1.45', fuelMpg: '45', fuelL100: '6.3', gallonType: 'UK' };
export function pairedValue(input: Inputs, key: keyof Inputs): Inputs {
  const next = { ...input }, factor = input.gallonType === 'UK' ? 282.481 : 235.215;
  if (key === 'fuelMpg' || key === 'gallonType') { const n = parseFloat(input.fuelMpg); if (n > 0) next.fuelL100 = (factor / n).toFixed(1); }
  if (key === 'fuelL100') { const n = parseFloat(input.fuelL100); if (n > 0) next.fuelMpg = (factor / n).toFixed(1); }
  if (key === 'evEffMi') { const n = parseFloat(input.evEffMi); if (n > 0) next.evEffKwh = (100 / (n * 1.60934)).toFixed(1); }
  if (key === 'evEffKwh') { const n = parseFloat(input.evEffKwh); if (n > 0) next.evEffMi = (100 / (n * 1.60934)).toFixed(2); }
  return next;
}
export function calculate(input: Inputs) {
  const distance = parseFloat(input.distance) || 0, evEfficiency = parseFloat(input.evEffMi) || 1, mpg = parseFloat(input.fuelMpg) || 1;
  const gallon = input.gallonType === 'UK' ? 4.54609 : 3.78541;
  const ev = distance / evEfficiency * (parseFloat(input.elecPrice) || 0);
  const petrol = distance / mpg * gallon * (parseFloat(input.fuelPrice) || 0);
  return { ev, petrol, difference: petrol - ev, fuelEquivalent: ev / (distance / mpg * gallon), electricityEquivalent: petrol / (distance / evEfficiency) };
}
