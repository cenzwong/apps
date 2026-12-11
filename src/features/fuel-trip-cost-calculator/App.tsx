import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/button';
import { formatFuel, formatMoney, litresUsed, pricePerLitre, LITRES_PER_UK_GALLON, LITRES_PER_US_GALLON, type DistanceUnit, type EconomyUnit, type PriceUnit } from './domain/calculator';

type Inputs = { d: string; du: DistanceUnit; ev: string; eu: EconomyUnit; pv: string; pu: PriceUnit; c: string; dp: string };
const initial: Inputs = { d: '', du: 'km', ev: '', eu: 'L100', pv: '', pu: 'perL', c: '', dp: '2' };
const choices = { du: ['km', 'mi'], eu: ['L100', 'MPG_UK', 'MPG_US'], pu: ['perL', 'perGalUK', 'perGalUS'], dp: ['0', '1', '2', '3'] };

function fromHash(): Inputs {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const result = { ...initial };
  for (const key of ['d', 'ev', 'pv', 'c'] as const) {
    const value = params.get(key);
    if (value !== null) result[key] = key === 'c' ? value.slice(0, 6) : value;
  }
  for (const key of ['du', 'eu', 'pu', 'dp'] as const) {
    const value = params.get(key);
    if (value !== null && choices[key].includes(value)) Object.assign(result, { [key]: value });
  }
  return result;
}

export default function App() {
  const [values, setValues] = useState(initial);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const restore = () => setValues(fromHash());
    restore();
    setReady(true);
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams({ ...values, c: values.c.trim() || 'GBP' });
    history.replaceState(history.state, '', `${location.pathname}${location.search}#${params}`);
  }, [values, ready]);
  const set = <K extends keyof Inputs>(key: K, value: Inputs[K]) => setValues(current => ({ ...current, [key]: value }));
  const litres = litresUsed(parseFloat(values.d), values.du, parseFloat(values.ev), values.eu);
  const cost = litres * pricePerLitre(parseFloat(values.pv), values.pu);

  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch { window.prompt('Copy this link:', location.href); }
  }

  return <div className="calculator-layout">
    <section className="console-panel result-panel" aria-labelledby="result-title">
      <h2 id="result-title">Trip estimate</h2>
      <p className="metric-label">Total cost</p>
      <output id="totalCost" className="metric-value" aria-live="polite">{formatMoney(cost, values.c, Number(values.dp))}</output>
      <dl className="result-breakdown">
        <div><dt>Total fuel needed</dt><dd><strong id="fuelLitres">{formatFuel(litres)}</strong> L</dd></div>
        <div><dt>UK gallons</dt><dd id="fuelGallonsUK">{formatFuel(litres / LITRES_PER_UK_GALLON)}</dd></div>
        <div><dt>US gallons</dt><dd id="fuelGallonsUS">{formatFuel(litres / LITRES_PER_US_GALLON)}</dd></div>
      </dl>
      <Button variant="outline" onClick={share} id="share">{copied ? 'Link copied!' : 'Copy sharable link'}</Button>
      <p className="hint">Calculations are done locally in your browser.</p>
    </section>
    <div className="input-panels">
      <section className="console-panel" aria-labelledby="trip-title">
        <h2 id="trip-title">Trip &amp; vehicle</h2>
        <label htmlFor="distance">Distance</label>
        <div className="input-pair"><input id="distance" type="number" min="0" step="0.1" placeholder="e.g. 150" value={values.d} onChange={event => set('d', event.target.value)} /><select id="distanceUnit" aria-label="Distance unit" value={values.du} onChange={event => set('du', event.target.value as DistanceUnit)}><option value="km">km</option><option value="mi">miles</option></select></div>
        <label htmlFor="economyValue">Fuel economy</label>
        <div className="input-pair"><input id="economyValue" type="number" min="0" step="0.1" placeholder="e.g. 6.5 or 45" value={values.ev} onChange={event => set('ev', event.target.value)} /><select id="economyUnit" aria-label="Fuel economy unit" value={values.eu} onChange={event => set('eu', event.target.value as EconomyUnit)}><option value="L100">L/100km</option><option value="MPG_UK">MPG (UK)</option><option value="MPG_US">MPG (US)</option></select></div>
        <p className="hint">Lower is better for L/100km; higher is better for MPG.</p>
      </section>
      <section className="console-panel" aria-labelledby="price-title">
        <h2 id="price-title">Fuel price</h2>
        <label htmlFor="priceValue">Price</label>
        <div className="input-pair"><input id="priceValue" type="number" min="0" step="0.001" placeholder="e.g. 1.75" value={values.pv} onChange={event => set('pv', event.target.value)} /><select id="priceUnit" aria-label="Price unit" value={values.pu} onChange={event => set('pu', event.target.value as PriceUnit)}><option value="perL">per litre</option><option value="perGalUK">per UK gallon</option><option value="perGalUS">per US gallon</option></select></div>
        <label htmlFor="currency">Currency</label><input id="currency" type="text" maxLength={6} placeholder="e.g. GBP, EUR, USD" value={values.c} onChange={event => set('c', event.target.value)} />
        <label htmlFor="roundTo">Round to</label><select id="roundTo" value={values.dp} onChange={event => set('dp', event.target.value)}><option value="0">No rounding</option><option value="2">2 decimals</option><option value="1">1 decimal</option><option value="3">3 decimals</option></select>
      </section>
    </div>
  </div>;
}
