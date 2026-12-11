import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { calculate } from './domain/calculator';

type Fields = { pa: string; pb: string; mpg: string; d: string; s: string };
const defaults: Fields = { pa: '139.9', pb: '134.9', mpg: '60', d: '4', s: '50' };
const money = (value: number) => `£${value.toFixed(2)}`;
function readHash(): Fields { const params = new URLSearchParams(location.hash.slice(1)); const result = { ...defaults }; for (const key of Object.keys(result) as (keyof Fields)[]) { const value = params.get(key); if (value !== null) result[key] = value; } return result; }
function scenario(fields: Fields) { return { priceA: parseFloat(fields.pa), priceB: parseFloat(fields.pb), mpg: parseFloat(fields.mpg), distance: parseFloat(fields.d), spend: parseFloat(fields.s) }; }

export default function App() {
  const [fields, setFields] = useState(defaults), [ready, setReady] = useState(false), [notice, setNotice] = useState('');
  const parsed = scenario(fields), result = calculate(parsed);
  const lastValid = useRef<{ fields: Fields; result: NonNullable<ReturnType<typeof calculate>> } | null>(null);
  if (!lastValid.current) {
    const initialResult = calculate(scenario(defaults));
    if (!initialResult) throw new Error('The default petrol station scenario should be valid.');
    lastValid.current = { fields: defaults, result: initialResult };
  }
  if (result) lastValid.current = { fields, result };
  const shown = lastValid.current, value = scenario(shown.fields), data = shown.result;
  useEffect(() => { const restore = () => setFields(readHash()); restore(); setReady(true); window.addEventListener('hashchange', restore); return () => window.removeEventListener('hashchange', restore); }, []);
  const hasValidResult = result !== null;
  useEffect(() => { if (ready && hasValidResult) history.replaceState(history.state, '', `${location.pathname}${location.search}#${new URLSearchParams(fields)}`); }, [fields, hasValidResult, ready]);
  const update = (key: keyof Fields, next: string) => setFields(current => ({ ...current, [key]: next }));
  const maxX = Math.min(500, Math.ceil(Math.max(10, value.distance * 1.5, data.maxDistance ? data.maxDistance * 1.2 : 10) / 5) * 5);
  const maxY = Math.min(2000, Math.ceil(Math.max(60, value.spend * 1.5, data.breakEvenSpend ? data.breakEvenSpend * 1.3 : 60) / 20) * 20);
  const sx = (x: number) => 72 + x / maxX * 602, sy = (y: number) => 332 - y / maxY * 304;
  const slope = data.priceDifference > 0 ? data.costPerMile * value.priceB / data.priceDifference : 0;
  const lineX = slope > 0 ? Math.min(maxX, maxY / slope) : 0;
  function move(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect(), x = (event.clientX - rect.left) / rect.width * 700, y = (event.clientY - rect.top) / rect.height * 390;
    const distance = Math.max(0, Math.round(Math.min(1, Math.max(0, (x - 72) / 602)) * maxX));
    const spend = Math.max(1, Math.round(Math.min(1, Math.max(0, (332 - y) / 304)) * maxY));
    setFields(current => ({ ...current, d: String(distance), s: String(spend) }));
  }
  async function share() { try { await navigator.clipboard.writeText(location.href); setNotice('Link copied to clipboard!'); } catch { window.prompt('Copy this link:', location.href); } }
  const title = data.priceDifference <= 0 ? 'Station A wins' : data.netSaving > 0.005 ? `Station B saves ${money(data.netSaving)}` : data.netSaving < -0.005 ? `Station A saves ${money(Math.abs(data.netSaving))}` : 'Approximately break-even';
  const explanation = data.priceDifference < 0 ? 'Station B is more expensive per litre and farther away.' : data.priceDifference === 0 ? 'Both stations charge the same price, so any extra journey costs more.' : data.netSaving > 0.005 ? 'The cheaper pump price more than pays for the extra fuel.' : data.netSaving < -0.005 ? 'The fill is not large enough to pay for the detour.' : 'The pump-price saving is approximately equal to the detour cost.';
  const inputs: { key: keyof Fields; id: string; label: string; unit: string; min: string; step: string }[] = [
    { key: 'pa', id: 'priceA', label: 'Station A price', unit: 'p/L', min: '1', step: '0.1' }, { key: 'pb', id: 'priceB', label: 'Station B price', unit: 'p/L', min: '1', step: '0.1' },
    { key: 'mpg', id: 'mpg', label: 'Vehicle efficiency', unit: 'UK mpg', min: '1', step: '0.1' }, { key: 'd', id: 'distance', label: 'Extra distance to B', unit: 'miles', min: '0', step: '1' }, { key: 's', id: 'spend', label: 'Amount to spend at B', unit: '£', min: '1', step: '1' }
  ];
  return <div className="station-layout">
    <section className="console-panel"><h2>Compare stations</h2><div className="economy-grid">{inputs.map(field => <div key={field.key}><label htmlFor={field.id}>{field.label}</label><div className="economy-input"><input id={field.id} type="number" min={field.min} step={field.step} value={fields[field.key]} onChange={event => update(field.key, event.target.value)} /><span>{field.unit}</span></div></div>)}</div><p id="error" className="maps-error" role="alert">{result ? '' : 'Please enter valid positive values.'}</p><Button id="shareBtn" variant="outline" onClick={share}>Copy sharable link</Button><p role="status" className="hint">{notice}</p><h3>Model</h3><p className="hint">Detour fuel = extra miles ÷ MPG × 4.54609. Price saving = litres bought × (A price − B price). This considers fuel only, excluding wear, maintenance and time.</p></section>
    <section className="console-panel station-results"><h2>Best choice</h2><p id="verdictTitle" className="station-title">{title}</p><p id="verdictText">{explanation}</p><dl className="spark-metrics"><div><dt>Price difference</dt><dd id="priceDifference">{data.priceDifference > 0 ? `${data.priceDifference.toFixed(1)}p/L cheaper at B` : data.priceDifference < 0 ? `${Math.abs(data.priceDifference).toFixed(1)}p/L dearer at B` : 'Same price'}</dd></div><div><dt>Detour fuel cost</dt><dd id="detourCost">{money(data.detourCost)}</dd></div><div><dt>Break-even spend</dt><dd id="breakEvenSpend">{data.breakEvenSpend === null ? 'Never' : money(data.breakEvenSpend)}</dd></div><div><dt>Max extra distance</dt><dd id="maxDistance">{data.maxDistance === null ? '0 miles' : `${data.maxDistance.toFixed(1)} miles`}</dd></div></dl></section>
    <section className="console-panel station-wide"><h2>Break-even frontier</h2><p className="hint">X-axis: extra distance. Y-axis: spend at B. Click or drag to change the scenario; values snap to whole numbers. The form provides a keyboard-accessible alternative.</p><svg id="chart" className="station-chart" viewBox="0 0 700 390" role="img" aria-label={`Break-even chart: ${value.distance} extra miles and ${money(value.spend)} spend`} onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); move(event); }} onPointerMove={event => { if (event.buttons) move(event); }}>
      {[0, 1, 2, 3, 4, 5].map(i => <g key={`x${i}`}><line x1={sx(maxX * i / 5)} x2={sx(maxX * i / 5)} y1="28" y2="332" stroke="var(--border)" /><text x={sx(maxX * i / 5)} y="355" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12">{(maxX * i / 5).toFixed(0)}</text></g>)}
      {[0, 1, 2, 3, 4].map(i => <g key={`y${i}`}><line x1="72" x2="674" y1={sy(maxY * i / 4)} y2={sy(maxY * i / 4)} stroke="var(--border)" /><text x="64" y={sy(maxY * i / 4) + 4} textAnchor="end" fill="var(--muted-foreground)" fontSize="12">£{(maxY * i / 4).toFixed(0)}</text></g>)}
      {lineX > 0 && <><line x1={sx(0)} y1={sy(0)} x2={sx(lineX)} y2={sy(slope * lineX)} stroke="var(--foreground)" strokeWidth="2" strokeDasharray="7 5" /><text x="84" y="47" fill="var(--primary)" fontSize="12">Station B cheaper above the break-even line</text></>}
      <circle id="pointGroup" cx={sx(Math.min(value.distance, maxX))} cy={sy(Math.min(value.spend, maxY))} r="7" fill="var(--primary)" /><text x="350" y="380" fill="var(--muted-foreground)" textAnchor="middle" fontSize="12">Extra distance (miles)</text>
    </svg></section>
    <section className="console-panel station-wide" id="details"><h2>Details</h2>{data.priceDifference <= 0 ? <p>There is no break-even point: Station B is not cheaper and requires extra driving.</p> : data.breakEvenSpend === null || data.maxDistance === null ? <p>A finite break-even estimate is not available for this scenario.</p> : <p>Spending {money(value.spend)} at Station B buys {data.litres.toFixed(1)} litres, saving {money(data.grossSaving)} before the detour. The extra journey uses {data.detourLitres.toFixed(2)} litres and costs {money(data.detourCost)}. Break-even spend is {money(data.breakEvenSpend)}; the maximum extra distance is {data.maxDistance.toFixed(1)} miles.</p>}</section>
  </div>;
}
