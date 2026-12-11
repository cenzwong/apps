import { useMemo, useState } from 'react';
import { Button } from '../../components/ui/button';
import { calculateTax, type Region } from './domain/calculator';

const currency = (value: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(value);
type ChartProps = { region: Region; salary: number; kind: 'rate' | 'monthly'; onSelect: (salary: number) => void };

function SalaryChart({ region, salary, kind, onSelect }: ChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const data = useMemo(() => Array.from({ length: 101 }, (_, i) => {
    const value = i * 2500, result = calculateTax(value, region);
    return { salary: value, value: kind === 'rate' ? result.effectiveRate : result.takeHome / 12 };
  }), [region, kind]);
  const maxY = kind === 'rate' ? 50 : 15000;
  const path = data.map((point, i) => `${i ? 'L' : 'M'} ${40 + point.salary / 250000 * 420} ${160 - point.value / maxY * 120}`).join(' ');
  const current = calculateTax(salary, region);
  const currentValue = kind === 'rate' ? current.effectiveRate : current.takeHome / 12;
  function position(event: React.MouseEvent<HTMLDivElement>) { const rect = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width * 500; return Math.min(250000, Math.max(0, Math.round((x - 40) / 420 * 100) * 2500)); }
  const hoveredResult = hovered === null ? null : calculateTax(hovered, region);
  return <><div className="salary-chart" role="slider" tabIndex={0} aria-label={kind === 'rate' ? 'Select salary on effective tax ratio chart' : 'Select salary on monthly take-home chart'} aria-valuemin={0} aria-valuemax={250000} aria-valuenow={Math.min(250000, Math.max(0, salary))} aria-valuetext={currency(salary)} onMouseMove={event => setHovered(position(event))} onMouseLeave={() => setHovered(null)} onClick={event => onSelect(position(event))} onKeyDown={event => { if (['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown'].includes(event.key)) { event.preventDefault(); onSelect(Math.min(250000, Math.max(0, salary + (event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 2500 : -2500)))); } }}>
    <svg aria-hidden="true" viewBox="0 0 500 200">
    {[0, 0.25, 0.5, 0.75, 1].map(fraction => <line key={fraction} x1="40" x2="460" y1={160 - fraction * 120} y2={160 - fraction * 120} stroke="var(--border)" />)}
    <path d={path} fill="none" stroke="var(--primary)" strokeWidth="3" /><circle cx={40 + Math.min(250000, Math.max(0, salary)) / 250000 * 420} cy={160 - currentValue / maxY * 120} r="5" fill="var(--primary)" />
    <text x="2" y="44" fill="var(--muted-foreground)" fontSize="11">{kind === 'rate' ? '50%' : '£15k'}</text><text x="2" y="164" fill="var(--muted-foreground)" fontSize="11">{kind === 'rate' ? '0%' : '£0'}</text>
    <text x="40" y="187" fill="var(--muted-foreground)" fontSize="12">£0</text><text x="410" y="187" fill="var(--muted-foreground)" fontSize="12">£250k</text>
    </svg>
  </div>{hoveredResult && <p className="hint">At {currency(hoveredResult.salary)}: {kind === 'rate' ? `${hoveredResult.effectiveRate.toFixed(1)}% deductions` : `${currency(hoveredResult.takeHome / 12)} monthly take-home`}</p>}</>;
}

export default function App() {
  const [salary, setSalary] = useState(35000);
  const [region, setRegion] = useState<Region>('UK');
  const [period, setPeriod] = useState<'annual' | 'monthly'>('annual');
  const result = calculateTax(salary, region);
  const factor = period === 'monthly' ? 1 / 12 : 1;
  const marginal = 100 - (calculateTax(salary + 100, region).takeHome - result.takeHome);
  return <div id="root" className="salary-layout">
    <section className="console-panel salary-controls"><div className="salary-header"><div><h2>Salary details</h2><p className="hint">2026/27 tax year assumptions</p></div><fieldset className="spark-actions"><legend className="visually-hidden">Tax region</legend><Button variant={region === 'UK' ? 'default' : 'outline'} aria-pressed={region === 'UK'} onClick={() => setRegion('UK')}>UK (Standard)</Button><Button variant={region === 'SCOTLAND' ? 'default' : 'outline'} aria-pressed={region === 'SCOTLAND'} onClick={() => setRegion('SCOTLAND')}>Scotland</Button></fieldset></div>
      <label htmlFor="salary">Gross annual salary (£)</label><input id="salary" type="number" min="0" value={salary} onChange={event => setSalary(Number(event.target.value))} /><label htmlFor="salary-range">Adjust annual salary</label><input id="salary-range" type="range" min="0" max="250000" step="500" value={salary} onChange={event => setSalary(Number(event.target.value))} />
      <div className="salary-total"><h3>Take-home pay</h3><fieldset className="spark-actions"><legend className="visually-hidden">Pay period</legend><Button variant={period === 'annual' ? 'default' : 'outline'} aria-pressed={period === 'annual'} onClick={() => setPeriod('annual')}>annual</Button><Button variant={period === 'monthly' ? 'default' : 'outline'} aria-pressed={period === 'monthly'} onClick={() => setPeriod('monthly')}>monthly</Button></fieldset><output className="text-5xl font-black metric-value" aria-live="polite">{currency(result.takeHome * factor)}</output><p className="hint">{result.effectiveRate.toFixed(1)}% total deductions</p></div>
      <p>Marginal rate: <strong>{marginal.toFixed(1)}%</strong><br /><span className="hint">Keep £{(1 - marginal / 100).toFixed(2)} of every £1 extra.</span></p>
    </section>
    <section className="console-panel salary-breakdown"><h2>Breakdown</h2><div className="salary-bar" role="img" aria-label="Take-home, income tax and National Insurance proportions">{salary > 0 && <><span style={{ width: `${result.takeHome / salary * 100}%`, background: 'var(--primary)' }} /><span style={{ width: `${result.totalTax / salary * 100}%`, background: 'var(--information)' }} /><span style={{ width: `${result.totalNI / salary * 100}%`, background: 'var(--warning)' }} /></>}</div><dl className="spark-metrics"><div><dt>Take-home pay</dt><dd>{currency(result.takeHome * factor)}</dd></div>{result.taxBreakdown.map(band => <div key={band.label}><dt>Income tax ({band.rate}%)</dt><dd>{currency(band.amount * factor)}</dd></div>)}<div><dt>National Insurance</dt><dd>{currency(result.totalNI * factor)}</dd></div></dl><p className="hint">Based on standard 1257L tax code and Class 1 National Insurance. Personal allowance is withdrawn above £100,000.</p></section>
    <section className="console-panel"><h2>Effective tax ratio</h2><SalaryChart region={region} salary={salary} kind="rate" onSelect={setSalary} /><p className="hint">Annual salary (£); click the chart or use its arrow keys to select.</p></section>
    <section className="console-panel"><h2>Take-home (monthly)</h2><SalaryChart region={region} salary={salary} kind="monthly" onSelect={setSalary} /><p className="hint">Annual salary (£); current monthly take-home is {currency(result.takeHome / 12)}.</p></section>
  </div>;
}
