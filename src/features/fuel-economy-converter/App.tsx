import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { convert, parseInput, type Unit } from './domain/conversion';

type Fields = Record<Unit, string>;
const empty: Fields = { l100: '', kml: '', mpguk: '', mpgus: '' };
const fields: { id: Unit; label: string; suffix: string }[] = [
  { id: 'l100', label: 'Litres per 100 km', suffix: 'L/100km' },
  { id: 'kml', label: 'Kilometres per litre', suffix: 'km/L' },
  { id: 'mpguk', label: 'Miles per gallon (UK)', suffix: 'mpg (UK)' },
  { id: 'mpgus', label: 'Miles per gallon (US)', suffix: 'mpg (US)' }
];

export default function App() {
  const [values, setValues] = useState<Fields>(empty);
  const [dp, setDp] = useState(1);
  const [notice, setNotice] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const apply = useCallback((value: number, unit: Unit, decimals: number) => {
    const result = convert(value, unit);
    if (!result) { setValues(empty); return; }
    setValues({ l100: result.l100.toFixed(decimals), kml: result.kml.toFixed(decimals), mpguk: result.mpguk.toFixed(decimals), mpgus: result.mpgus.toFixed(decimals) });
    const url = new URL(location.href);
    url.searchParams.set('l100', String(Math.round(result.l100 * 1000) / 1000));
    history.replaceState(history.state, '', url);
  }, []);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const value = parseInput(query.get('l100'));
    if (Number.isFinite(value) && value > 0) apply(value, 'l100', 1);
    return () => { clearTimeout(timer.current); clearTimeout(noticeTimer.current); };
  }, [apply]);
  function change(id: Unit, value: string) {
    setValues(current => ({ ...current, [id]: value }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply(parseInput(value), id, dp), 80);
  }
  function precision(decimals: number) {
    clearTimeout(timer.current);
    setDp(decimals);
    const first = fields.find(field => parseInput(values[field.id]) > 0);
    if (first) apply(parseInput(values[first.id]), first.id, decimals); else setValues(empty);
  }
  function clear() {
    clearTimeout(timer.current);
    setValues(empty);
    history.replaceState(history.state, '', location.pathname);
  }
  async function share() {
    try { await navigator.clipboard.writeText(location.href); setNotice('Link copied!'); }
    catch { setNotice('Could not copy, select the address bar instead.'); }
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(''), 1400);
  }
  return <section className="console-panel economy-panel" aria-labelledby="converter-title">
    <div className="economy-heading"><div><h2 id="converter-title">Convert fuel economy</h2><p className="hint">Enter a value in any field to update the other units.</p></div><Button variant="outline" id="share" onClick={share}>Share</Button></div>
    <div className="economy-grid">{fields.map(field => <div key={field.id}><label htmlFor={field.id}>{field.label}</label><div className="economy-input"><input id={field.id} inputMode="decimal" placeholder={field.id === 'l100' ? 'e.g. 6.2' : 'auto'} value={values[field.id]} onChange={event => change(field.id, event.target.value)} aria-describedby={field.id === 'l100' ? 'l100hint' : undefined} /><span>{field.suffix}</span></div>{field.id === 'l100' && <p id="l100hint" className="hint">Lower is better. Primary input.</p>}</div>)}</div>
    <div className="economy-actions"><Button id="round2" variant={dp === 1 ? 'default' : 'outline'} aria-pressed={dp === 1} onClick={() => precision(1)}>Round to 1 dp</Button><Button id="round3" variant={dp === 2 ? 'default' : 'outline'} aria-pressed={dp === 2} onClick={() => precision(2)}>Round to 2 dp</Button><Button id="clear" variant="ghost" onClick={clear}>Clear</Button></div>
    <div className="formula-block"><h3>Formulas</h3><p>mpg (UK) = 282.481 ÷ L/100km<br />mpg (US) = 235.215 ÷ L/100km<br />km/L = 100 ÷ L/100km</p><p className="hint">UK gallon = 4.54609 L, US gallon = 3.78541 L. Only display rounding is applied.</p></div>
    <p role="status" className="hint">{notice}</p>
  </section>;
}
