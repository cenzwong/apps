import { useMemo, useState } from 'react';
import { Button } from '../../components/ui/button';
import { calculateAdvisorResults, parseRiskValue, type PayoffPoint, type RiskInputs, type Strategy } from './domain/risk';

interface RiskFields {
  currentPrice: string;
  entryPrice: string;
  strikePrice: string;
  premium: string;
  betSize: string;
  strategy: Strategy;
  gsloLevel: string;
  longStrike: string;
  longPremium: string;
}

const INITIAL_FIELDS: RiskFields = {
  currentPrice: '150', entryPrice: '150', strikePrice: '145', premium: '5', betSize: '10',
  strategy: 'none', gsloLevel: '130', longStrike: '130', longPremium: '2'
};

function toInputs(fields: RiskFields): RiskInputs {
  return {
    currentPrice: parseRiskValue(fields.currentPrice),
    entryPrice: parseRiskValue(fields.entryPrice),
    strikePrice: parseRiskValue(fields.strikePrice),
    premium: parseRiskValue(fields.premium),
    betSize: parseRiskValue(fields.betSize),
    strategy: fields.strategy,
    gsloLevel: parseRiskValue(fields.gsloLevel),
    longStrike: parseRiskValue(fields.longStrike),
    longPremium: parseRiskValue(fields.longPremium)
  };
}

function PayoffChart({ points }: { points: PayoffPoint[] }) {
  const width = 800;
  const height = 360;
  const left = 64;
  const right = 784;
  const top = 18;
  const bottom = 310;
  const minimum = Math.min(0, ...points.map(point => point.profit));
  const maximum = Math.max(0, ...points.map(point => point.profit));
  const padding = (maximum - minimum) * 0.1 || 1;
  const minY = minimum - padding;
  const maxY = maximum + padding;
  const xFor = (index: number) => left + (index / Math.max(points.length - 1, 1)) * (right - left);
  const yFor = (value: number) => bottom - ((value - minY) / (maxY - minY)) * (bottom - top);
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(index).toFixed(2)} ${yFor(point.profit).toFixed(2)}`).join(' ');
  const zeroY = yFor(Math.min(maxY, Math.max(minY, 0)));
  const area = `${line} L ${right} ${zeroY.toFixed(2)} L ${left} ${zeroY.toFixed(2)} Z`;
  const yTicks = Array.from({ length: 5 }, (_, index) => minY + ((maxY - minY) * index) / 4);
  const xTicks = [0, 15, 30, 45, points.length - 1].filter(index => index < points.length);

  return <div className="risk-chart-wrap">
    <svg id="payoffChart" className="risk-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby="payoffChartTitle payoffChartDescription">
      <title id="payoffChartTitle">Payoff diagram</title>
      <desc id="payoffChartDescription">Profit or loss at expiry across prices from {points[0]?.label} to {points.at(-1)?.label} pence.</desc>
      {yTicks.map(tick => <g key={tick}>
        <line x1={left} x2={right} y1={yFor(tick)} y2={yFor(tick)} className="risk-chart-grid" />
        <text x={left - 8} y={yFor(tick) + 4} textAnchor="end" className="risk-chart-label">{Math.round(tick).toLocaleString()}</text>
      </g>)}
      <path d={area} className="risk-chart-area" />
      <line x1={left} x2={right} y1={zeroY} y2={zeroY} className="risk-chart-zero" />
      <path d={line} className="risk-chart-line" />
      {xTicks.map(index => <text key={points[index]?.price} x={xFor(index)} y={bottom + 22} textAnchor="middle" className="risk-chart-label">{points[index]?.label}</text>)}
      <text x={(left + right) / 2} y={height - 8} textAnchor="middle" className="risk-chart-axis-title">Price (p)</text>
      <text x={14} y={(top + bottom) / 2} textAnchor="middle" transform={`rotate(-90 14 ${(top + bottom) / 2})`} className="risk-chart-axis-title">P/L (£)</text>
    </svg>
    <div className="visually-hidden">
      <table id="payoffDataTable">
        <caption>Payoff data points at expiry</caption>
        <thead><tr><th scope="col">Price (p)</th><th scope="col">Profit or loss (£)</th></tr></thead>
         <tbody>{points.map(point => <tr key={point.price} data-price={point.price} data-pl={point.profit}><td>{point.label}</td><td>{point.profit}</td></tr>)}</tbody>
      </table>
    </div>
  </div>;
}

export default function App() {
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const inputs = useMemo(() => toInputs(fields), [fields]);
  const results = useMemo(() => calculateAdvisorResults(inputs), [inputs]);
  const liveClass = results.liveProfit >= 0 ? 'risk-positive' : 'risk-negative';

  function updateField<Key extends keyof RiskFields>(key: Key, value: RiskFields[Key]) {
    setFields(previous => ({ ...previous, [key]: value }));
  }

  function numberField(id: keyof Pick<RiskFields, 'entryPrice' | 'strikePrice' | 'premium' | 'betSize' | 'gsloLevel' | 'longStrike' | 'longPremium'>, label: string, help?: string) {
    return <div className="risk-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="number" value={fields[id]} onChange={event => updateField(id, event.currentTarget.value)} />
      {help && <p className="hint">{help}</p>}
    </div>;
  }

  const probabilityColor = results.probabilityOfRuin > 20 ? 'risk-probability-bar risk-probability-high' : 'risk-probability-bar';

  return <div className="spread-risk-layout">
    <section className="console-panel risk-parameters" aria-labelledby="risk-parameters-heading">
      <div className="risk-section-heading risk-parameters-heading"><div><h2 id="risk-parameters-heading">Parameters</h2><p className="hint">Adjust the scenario to review its payoff and modeled threshold risk.</p></div><Button variant="outline" size="small" onClick={() => setFields(INITIAL_FIELDS)}>Reset scenario</Button></div>

      <section className="risk-price-panel" aria-labelledby="simulation-price-heading">
        <label id="simulation-price-heading" htmlFor="currentPriceSlider">Live price simulation (X)</label>
        <div className="risk-price-controls">
          <input id="currentPriceSlider" type="range" min={results.sliderMin} max={results.sliderMax}
            value={Math.min(results.sliderMax, Math.max(results.sliderMin, inputs.currentPrice))}
            onChange={event => updateField('currentPrice', event.currentTarget.value)} aria-describedby="price-simulation-help" />
          <input id="currentPrice" type="number" value={fields.currentPrice} aria-label="Live price simulation value"
            onChange={event => updateField('currentPrice', event.currentTarget.value)} />
        </div>
        <p className="hint" id="price-simulation-help">Slide to see P/L if the stock reaches this price.</p>
      </section>

      <div className="risk-input-grid">
        {numberField('entryPrice', 'Entry price (p)')}
        {numberField('strikePrice', 'Strike price (short put)')}
        {numberField('premium', 'Premium received (p)')}
        {numberField('betSize', 'Bet size (£ per point)')}
      </div>

      <div className="risk-strategy-field">
        <label htmlFor="strategyType">Strategy selection</label>
        <select id="strategyType" value={fields.strategy} onChange={event => updateField('strategy', event.currentTarget.value as Strategy)}>
          <option value="none">No protection (naked)</option>
          <option value="gslo">GSLO protected</option>
          <option value="spread">Short put spread</option>
        </select>
      </div>

      {fields.strategy === 'gslo' && <section id="gsloInput" className="risk-subpanel" aria-label="Guaranteed stop loss settings">
        {numberField('gsloLevel', 'GSLO level (p)')}
      </section>}
      {fields.strategy === 'spread' && <section id="spreadInput" className="risk-subpanel" aria-label="Short put spread settings">
        {numberField('longStrike', 'Long put strike (lower)')}
        {numberField('longPremium', 'Long put premium paid (p)')}
      </section>}
      {fields.strategy === 'none' && <aside id="nakedNote" className="risk-warning" role="note">
        <strong>Naked position</strong>
        <p>Unlimited downside liability.</p>
      </aside>}
    </section>

    <div className="spread-risk-dashboard">
      <section className="risk-stat-grid" aria-label="Risk summary">
        <article className="console-panel risk-stat-card"><p>Estimated P/L at price X</p><strong id="statLivePL" className={liveClass}>£{results.liveProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></article>
        <article className="console-panel risk-stat-card"><p>Max potential profit</p><strong id="statMaxProfit" className="risk-positive">£{results.maxProfit.toLocaleString()}</strong></article>
        <article className="console-panel risk-stat-card"><p>Max potential loss</p><strong id="statMaxLoss" className="risk-negative">£{results.maxLoss.toLocaleString()}</strong></article>
        <article className="console-panel risk-stat-card"><p>Breakeven price</p><strong id="statBreakeven">{results.breakeven.toFixed(2)}p</strong></article>
      </section>

      <section className="console-panel risk-chart-panel" aria-labelledby="payoff-heading">
        <div className="risk-section-heading"><h2 id="payoff-heading">Payoff diagram</h2><p className="hint">Profit or loss relative to entry price at expiry.</p></div>
        <PayoffChart points={results.payoff} />
      </section>

      <section className="console-panel risk-probability-panel" aria-labelledby="probability-heading">
        <div className="risk-section-heading"><h2 id="probability-heading">Probability of ruin</h2><p className="hint">30-day Monte Carlo simulation at 30% volatility, using 500 paths that test for a breakeven hit.</p></div>
        <div className="risk-probability-row">
          <meter id="probBar" className={`risk-probability-track ${probabilityColor}`} min={0} max={100} value={results.probabilityOfRuin} aria-label="Simulated probability of hitting breakeven">{results.probabilityOfRuin.toFixed(1)}%</meter>
          <strong id="probText" className={results.probabilityOfRuin > 20 ? 'risk-negative' : 'risk-positive'}>{results.probabilityOfRuin.toFixed(1)}%</strong>
        </div>
      </section>
    </div>

    <footer className="risk-disclosure">Educational tool — not financial advice. Calculations assume cash settlement at expiry.</footer>
  </div>;
}
