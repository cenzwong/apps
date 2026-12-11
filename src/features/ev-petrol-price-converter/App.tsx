import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/button';
import { calculate, defaults, pairedValue, type Inputs } from './domain/calculator';

const benchmarks = [
  ['Tesla Model 3 (LR RWD)', '132 MPGe', '158 MPGe', '–', '5.4 mi/kWh'], ['Hyundai Ioniq 6 (EV)', '140 MPGe', '168 MPGe', '–', '5.1 mi/kWh'],
  ['Tesla Model Y (LR RWD)', '122 MPGe', '146 MPGe', '–', '4.0 mi/kWh'], ['Toyota Yaris Hybrid', '60 MPG', '72 MPG', '3.3 L', '–'],
  ['Toyota Prius (HEV)', '57 MPG', '68 MPG', '4.1 L', '–'], ['Kia Niro Hybrid', '53 MPG', '64 MPG', '4.4 L', '–'],
  ['Toyota C-HR Hybrid (1.8)', '49 MPG', '59 MPG', '4.0 L', '–'], ['Toyota C-HR PHEV', '73 MPG*', '88 MPG*', '3.2 L*', '4.1 mi/kWh']
];
const currencies = ['£', '$', '€', 'A$', 'C$', '¥', '₹'];
const keys = Object.keys(defaults) as (keyof Inputs)[];
function readParameters(): Inputs {
  const next = { ...defaults }, params = new URLSearchParams(location.search);
  for (const key of keys) { const value = params.get(key); if (value !== null) next[key] = value; }
  const old = params.get('s');
  if (old) try { const state: unknown = JSON.parse(atob(old)); if (state && typeof state === 'object') for (const key of keys) { const value = (state as Record<string, unknown>)[key]; if (typeof value === 'string' || typeof value === 'number') next[key] = String(value); } } catch {}
  if (!currencies.includes(next.currency)) next.currency = '£';
  if (!['UK', 'US'].includes(next.gallonType)) next.gallonType = 'UK';
  return next;
}
export default function App() {
  const [input, setInput] = useState(defaults), [notice, setNotice] = useState('');
  useEffect(() => { setInput(readParameters()); }, []);
  const result = calculate(input);
  const fmt = (value: number) => input.currency + value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const change = (key: keyof Inputs, value: string) => setInput(previous => pairedValue({ ...previous, [key]: value }, key));
  const field = (key: keyof Inputs, id: string, label: string, unit: string, step: string, min: string) => <div><label htmlFor={id}>{label}</label><div className="economy-input"><input id={id} type="number" step={step} min={min} value={input[key]} onChange={event => change(key, event.target.value)} /><span>{unit}</span></div></div>;
  async function share() {
    const params = new URLSearchParams(input), url = `${location.origin}${location.pathname}?${params}`;
    try { await navigator.clipboard.writeText(url); setNotice('Link copied.'); }
    catch { const fallback = document.createElement('input'); fallback.value = url; document.body.appendChild(fallback); fallback.select(); let copied = false; try { copied = document.execCommand('copy'); } catch {} fallback.remove(); setNotice(copied ? 'Link copied.' : 'Could not copy the link.'); }
  }
  return <div className="ev-layout">
    <section className="console-panel ev-settings"><h2>Comparison settings</h2><div className="economy-grid"><div><label htmlFor="currency">Currency</label><select id="currency" value={input.currency} onChange={event => change('currency', event.target.value)}>{[['£', 'GBP (£)'], ['$', 'USD ($)'], ['€', 'EUR (€)'], ['A$', 'AUD (A$)'], ['C$', 'CAD (C$)'], ['¥', 'JPY (¥)'], ['₹', 'INR (₹)']].map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></div>{field('distance', 'distance', 'Annual distance', 'miles', '500', '1')}</div>
      <div className="economy-grid"><div><h3>Electric vehicle</h3>{field('elecPrice', 'elecPrice', 'Electricity price', `${input.currency}/kWh`, '0.01', '0')}{field('evEffMi', 'evEfficiencyMi', 'Efficiency (distance-based)', 'mi/kWh', '0.1', '0.1')}{field('evEffKwh', 'evEfficiencyKwh', 'Efficiency (energy-based)', 'kWh/100km', '0.1', '1')}</div><div><h3>Petrol / ICE</h3>{field('fuelPrice', 'fuelPrice', 'Fuel price', `${input.currency}/L`, '0.01', '0')}<label htmlFor="gallonType">Gallon standard</label><select id="gallonType" value={input.gallonType} onChange={event => change('gallonType', event.target.value)}><option value="UK">UK gallon</option><option value="US">US gallon</option></select>{field('fuelMpg', 'fuelMpg', 'Fuel economy', `MPG (${input.gallonType})`, '0.5', '1')}{field('fuelL100', 'fuelL100', 'Fuel economy', 'L/100km', '0.1', '0.1')}</div></div>
      <div className="spark-actions ev-actions"><Button id="copyBtn" variant="outline" onClick={share}>Copy shareable link</Button><span className="hint" role="status">{notice}</span></div>
    </section>
    <section className="console-panel"><h2>Annual comparison</h2><dl className="spark-metrics"><div><dt>Annual savings</dt><dd id="resSaving">{result.difference < 0 ? '-' : ''}{fmt(Math.abs(result.difference))}</dd></div><div><dt>Annual EV cost</dt><dd id="resEvYear">{fmt(result.ev)}</dd></div><div><dt>Annual petrol cost</dt><dd id="resIceYear">{fmt(result.petrol)}</dd></div></dl><p id="savingsSubtext">{result.difference > 0 ? `EV is ${(Math.abs(result.difference) / result.petrol * 100).toFixed(0)}% cheaper than Petrol` : result.difference < 0 ? `Petrol is ${(Math.abs(result.difference) / result.ev * 100).toFixed(0)}% cheaper than EV` : 'Costs are identical'}</p><p className="hint" id="equivFuel">Break-even Fuel: {input.currency}{result.fuelEquivalent.toFixed(2)}/L</p><p className="hint" id="equivElec">Break-even Elec: {input.currency}{result.electricityEquivalent.toFixed(2)}/kWh</p></section>
    <section className="console-panel ev-wide"><h2>Common vehicle benchmarks</h2><div className="table-scroll"><table><thead><tr>{['Vehicle model', 'US MPG (Comb)', 'British MPG (Comb)', 'Metric (L/100km)', 'EV efficiency (mi/kWh)'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{benchmarks.map(row => <tr key={row[0]}>{row.slice(1).map((value, index) => <td key={['US MPG (Comb)', 'British MPG (Comb)', 'Metric (L/100km)', 'EV efficiency (mi/kWh)'][index]}>{value}</td>)}</tr>)}</tbody></table></div><p className="hint">*PHEV figures assume starting with a full battery. British MPG is approximately 20% higher than US MPG because of the larger gallon.</p></section>
    <section className="console-panel ev-wide"><h2>How it works</h2><p><strong>Equivalency:</strong> The break-even electricity price makes an EV cost the same as the petrol car.</p><p><strong>Gallon standards:</strong> US gallons are smaller (3.785 L) than UK imperial gallons (4.546 L).</p><p><strong>Calculations:</strong> MPG to L/100km is converted using the selected gallon standard.</p></section>
  </div>;
}
