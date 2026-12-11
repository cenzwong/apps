import { useMemo, useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { getDefaultInputs, getOptionStats, getPayoffSeries, getStrategy, strategies, strategyGroups, type OptionInputId, type OptionInputs, type OptionLanguage, type OptionStrategyId } from './domain/options';
import './styles.css';

type View = 'visualizer' | 'basics' | 'strategies' | 'greeks';
const copy = {
  en: { basics: 'Basics', strategies: 'Strategies', greeks: 'Greeks', config: 'Strategy configuration', select: 'Select strategy', spot: 'Market price (spot)', reward: 'Max reward', risk: 'Max risk', breakeven: 'Breakeven', probability: 'Probability of profit', cost: 'Cost / credit', chart: 'Payoff at expiration', stock: 'Stock price at expiration', profit: 'Profit / loss per share', back: 'Back to visualizer', modelNote: 'Theoretical expiration payoff only. Excludes fees, taxes, early exercise, assignment and volatility changes. Probability of profit is not estimated.', basicsTitle: 'Options fundamentals', basicsIntro: 'An option gives its buyer the right, but not the obligation, to buy or sell an asset at a specified strike price by expiration.', call: 'Call option', callBody: 'The right to buy. A long call can gain value as the stock rises above its strike and premium.', put: 'Put option', putBody: 'The right to sell. A long put can gain value as the stock falls below its strike minus premium.', terms: 'Key terms', strike: 'Strike price', strikeBody: 'The price at which the option contract may be exercised.', premium: 'Premium', premiumBody: 'The option price paid by the buyer and received by the seller.', expiry: 'Expiration', expiryBody: 'The date on which the option contract ends.', itm: 'In the money', itmBody: 'An option with intrinsic value at the current stock price.', strategyTitle: 'Strategy guide', strategyIntro: 'Strategy outcomes depend on market movement, position size and risk tolerance. This visualiser shows expiration payoffs, not future probabilities.', bullish: 'Bullish · market rises', bullishBody: 'Long Call, Bull Call Spread, Cash-Secured Put.', bearish: 'Bearish · market falls', bearishBody: 'Long Put, Bear Put Spread, Short Call.', neutral: 'Neutral · market stays in a range', neutralBody: 'Iron Condor, Covered Call, Short Put.', greekTitle: 'Understanding the Greeks', delta: 'Delta · price sensitivity', deltaBody: 'Estimates how much an option price may change for a one-unit move in the underlying asset.', theta: 'Theta · time decay', thetaBody: 'Estimates option value change as time passes, all else equal.', vega: 'Vega · volatility sensitivity', vegaBody: 'Estimates option value change for a change in implied volatility.', gamma: 'Gamma · delta change rate', gammaBody: 'Estimates how quickly delta changes as the underlying price moves.' },
  hk: { basics: '期權基礎', strategies: '策略庫', greeks: '希臘值', config: '策略設定', select: '選擇策略', spot: '現價 (Spot)', reward: '最大回報', risk: '最大風險', breakeven: '盈虧平衡點', probability: '獲利機率', cost: '交易成本 / 收入', chart: '到期回報分析圖', stock: '到期股價', profit: '每股盈虧', back: '返回計算器', modelNote: '只展示理論到期盈虧；未計手續費、稅項、提早行使、指派或波幅變化。本工具不估算獲利機率。', basicsTitle: '期權基礎知識', basicsIntro: '期權（Options）是一種衍生工具。買方支付期權金後，獲得在特定到期日前，以特定行使價買入或賣出相關資產的權利，而非義務。', call: '認購期權 (Call)', callBody: '買入的權利。股價高於行使價及期權金後，長倉認購期權可產生正回報。', put: '認沽期權 (Put)', putBody: '賣出的權利。股價跌至行使價減期權金以下，長倉認沽期權可產生正回報。', terms: '核心術語', strike: '行使價', strikeBody: '期權合約可行使買賣資產的約定價格。', premium: '期權金', premiumBody: '買方支付及賣方收取的期權價格。', expiry: '到期日', expiryBody: '期權合約完結的日期。', itm: '價內', itmBody: '期權具有內在價值的狀態。', strategyTitle: '策略應用指南', strategyIntro: '策略結果受市場走勢、持倉規模及風險承受能力影響。此工具展示到期盈虧，不會估算未來機率。', bullish: '看好市場 · 股價上升', bullishBody: '買入認購、牛市認購價差、現金擔保認沽。', bearish: '看淡市場 · 股價下跌', bearishBody: '買入認沽、熊市認沽價差、沽出認購。', neutral: '預期橫行 · 股價留在區間', neutralBody: '鐵鷹式、備兌認購、沽出認沽。', greekTitle: '認識期權希臘值', delta: 'Delta · 價格敏感度', deltaBody: '估算相關資產價格變動一個單位時，期權價格可能的變化。', theta: 'Theta · 時間損耗', thetaBody: '其他條件不變時，估算時間流逝對期權價值的影響。', vega: 'Vega · 波幅敏感度', vegaBody: '估算引伸波幅變動時，期權價格可能的變化。', gamma: 'Gamma · Delta 變化率', gammaBody: '估算相關資產價格變動時，Delta 改變的速度。' }
} as const;

const pageViews: Exclude<View, 'visualizer'>[] = ['basics', 'strategies', 'greeks'];

export default function OptionFlow() {
  const [language, setLanguage] = useState<OptionLanguage>('en');
  const [view, setView] = useState<View>('visualizer');
  const [strategyId, setStrategyId] = useState<OptionStrategyId>('long_call');
  const [spot, setSpot] = useState(100);
  const [inputs, setInputs] = useState<OptionInputs>(() => getDefaultInputs(getStrategy('long_call')));
  const t = copy[language];
  const strategy = getStrategy(strategyId);
  const series = useMemo(() => getPayoffSeries(strategy, Math.max(0, spot), inputs), [strategy, spot, inputs]);
  const stats = useMemo(() => getOptionStats(strategyId, inputs, language), [strategyId, inputs, language]);

  function changeStrategy(id: OptionStrategyId) { setStrategyId(id); setInputs(getDefaultInputs(getStrategy(id))); }
  function updateInput(id: OptionInputId, value: string) { setInputs(current => ({ ...current, [id]: Number.isFinite(Number(value)) && value !== '' ? Number(value) : 0 })); }

  return <div className="optionflow-app">
    <header className="optionflow-toolbar"><div className="optionflow-brand"><span aria-hidden="true">O</span><strong>OptionFlow</strong></div><nav className="optionflow-nav" aria-label="OptionFlow pages">{pageViews.map(id => <button key={id} type="button" aria-current={view === id ? 'page' : undefined} onClick={() => setView(id)}>{t[id]}</button>)}</nav><fieldset className="optionflow-language"><legend className="visually-hidden">{language === 'en' ? 'Language' : '語言'}</legend><Button variant={language === 'en' ? 'default' : 'outline'} size="small" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</Button><Button variant={language === 'hk' ? 'default' : 'outline'} size="small" aria-pressed={language === 'hk'} onClick={() => setLanguage('hk')}>中文</Button></fieldset></header>
    {view === 'visualizer' ? <div className="optionflow-grid">
        <div className="optionflow-controls">
          <Card><h3>{t.config}</h3><label className="optionflow-field"><span>{t.select}</span><select value={strategyId} onChange={event => changeStrategy(event.target.value as OptionStrategyId)}>{Object.keys(strategyGroups).map(group => <optgroup key={group} label={strategyGroups[group as keyof typeof strategyGroups][language]}>{strategies.filter(item => item.group === group).map(item => <option key={item.id} value={item.id}>{item.name[language]}</option>)}</optgroup>)}</select></label>
            <label className="optionflow-field optionflow-spot"><span>{t.spot}</span><input type="range" aria-label={t.spot} min="50" max="150" step="0.5" value={Math.min(150, Math.max(50, spot))} onChange={event => setSpot(Number(event.target.value))} /><input type="number" aria-label={`${t.spot} value`} min="0" step="0.5" value={spot} onChange={event => setSpot(Math.max(0, Number(event.target.value)))} /></label>
            <div className="optionflow-dynamic">{strategy.inputs.map(field => <label key={field.id} className="optionflow-field"><span>{field.label[language]}</span><input type="number" min="0" step="0.5" value={inputs[field.id] ?? field.value} onChange={event => updateInput(field.id, event.target.value)} /></label>)}</div>
          </Card>
          <Card className="optionflow-summary"><span className="optionflow-eyebrow">{strategy.sentiment[language]}</span><h3>{strategy.name[language]}</h3><p>{strategy.description[language]}</p><div className="optionflow-stats"><Metric label={t.reward} value={stats.reward} /><Metric label={t.risk} value={stats.risk} /><Metric label={t.breakeven} value={stats.breakeven} /><Metric label={t.cost} value={stats.cost} /><Metric label={t.probability} value="--" /></div></Card>
        </div>
        <div className="optionflow-chart-column"><Card className="optionflow-chart-card"><div className="optionflow-chart-heading"><div><span className="optionflow-eyebrow">{t.chart}</span><h3>{strategy.name[language]}</h3></div><span className="optionflow-sentiment">{strategy.sentiment[language]}</span></div><PayoffChart points={series} spot={spot} stockLabel={t.stock} profitLabel={t.profit} /></Card><p className="optionflow-disclaimer">{t.modelNote}</p></div>
      </div> : <Education view={view} language={language} copy={t} onBack={() => setView('visualizer')} />}
  </div>;
}

function Metric({ label, value }: { label: string; value: string }) { return <div className="optionflow-metric"><span>{label}</span><strong>{value}</strong></div>; }

function PayoffChart({ points, spot, stockLabel, profitLabel }: { points: { stock: number; profit: number }[]; spot: number; stockLabel: string; profitLabel: string }) {
  const width = 760; const height = 330; const padX = 48; const padY = 24;
  const minX = points[0]?.stock ?? 0; const maxX = points.at(-1)?.stock ?? 180;
  const minY = Math.min(0, ...points.map(point => point.profit)); const maxY = Math.max(0, ...points.map(point => point.profit));
  const yPad = Math.max(1, (maxY - minY) * .08); const low = minY - yPad; const high = maxY + yPad;
  const x = (value: number) => padX + ((value - minX) / (maxX - minX || 1)) * (width - padX * 2);
  const y = (value: number) => padY + ((high - value) / (high - low || 1)) * (height - padY * 2);
  const path = points.map((point, index) => `${index ? 'L' : 'M'} ${x(point.stock).toFixed(2)} ${y(point.profit).toFixed(2)}`).join(' ');
  const zeroY = y(0); const spotX = x(Math.min(maxX, Math.max(minX, spot)));
  const ticks = [0, .25, .5, .75, 1];
  return <div className="optionflow-plot"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${profitLabel} by ${stockLabel}`}><defs><linearGradient id="payoff-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--chart-2)" stopOpacity=".2" /><stop offset="50%" stopColor="var(--primary)" stopOpacity=".03" /><stop offset="100%" stopColor="var(--destructive)" stopOpacity=".17" /></linearGradient></defs>
      {ticks.map(tick => { const val = low + (high - low) * tick; const yy = y(val); return <g key={tick}><line x1={padX} x2={width - padX} y1={yy} y2={yy} className="optionflow-gridline" /><text x={padX - 8} y={yy + 4} textAnchor="end" className="optionflow-axis-label">{val.toFixed(0)}</text></g>; })}
      <line x1={padX} x2={width - padX} y1={zeroY} y2={zeroY} className="optionflow-zero" /><line x1={spotX} x2={spotX} y1={padY} y2={height - padY} className="optionflow-spotline" />
      <path d={`${path} L ${x(maxX)} ${zeroY} L ${x(minX)} ${zeroY} Z`} fill="url(#payoff-fill)" /><path d={path} fill="none" className="optionflow-payoff-line" />
      {[0, .25, .5, .75, 1].map(tick => { const value = minX + (maxX - minX) * tick; return <text key={tick} x={x(value)} y={height - 5} textAnchor="middle" className="optionflow-axis-label">{value.toFixed(0)}</text>; })}
      <text x={spotX} y={padY + 12} textAnchor="middle" className="optionflow-spot-label">${spot.toFixed(2)}</text>
      <text x={width / 2} y={height - 0} textAnchor="middle" className="visually-hidden">{stockLabel}</text>
    </svg><div className="optionflow-chart-legend"><span><i />{profitLabel}</span><span><i className="spot-key" />{stockLabel}: ${spot.toFixed(2)}</span></div>
      <details className="optionflow-data"><summary>View payoff data / 查看圖表數值</summary><div className="optionflow-data-table"><table><thead><tr><th>{stockLabel}</th><th>{profitLabel}</th></tr></thead><tbody>{points.filter((_, index) => index % 20 === 0 || index === points.length - 1).map(point => <tr key={point.stock}><td>{point.stock.toFixed(2)}</td><td>{point.profit.toFixed(2)}</td></tr>)}</tbody></table></div></details>
    </div>;
}

function Education({ view, language, copy: t, onBack }: { view: Exclude<View, 'visualizer'>; language: OptionLanguage; copy: typeof copy[OptionLanguage]; onBack: () => void }) {
  return <div className="optionflow-education"><Button variant="outline" onClick={onBack}>← {t.back}</Button><h2>{view === 'basics' ? t.basicsTitle : view === 'strategies' ? t.strategyTitle : t.greekTitle}</h2>
    {view === 'basics' ? <><p className="optionflow-intro">{t.basicsIntro}</p><div className="optionflow-edu-grid">{[['call', 'callBody'], ['put', 'putBody']].map(([title, body]) => <Card key={title}><h3>{t[title as 'call' | 'put']}</h3><p>{t[body as 'callBody' | 'putBody']}</p></Card>)}</div><Card><h3>{t.terms}</h3><dl className="optionflow-terms">{[['strike', 'strikeBody'], ['premium', 'premiumBody'], ['expiry', 'expiryBody'], ['itm', 'itmBody']].map(([term, description]) => <div key={term}><dt>{t[term as 'strike' | 'premium' | 'expiry' | 'itm']}</dt><dd>{t[description as 'strikeBody' | 'premiumBody' | 'expiryBody' | 'itmBody']}</dd></div>)}</dl></Card></> : null}
    {view === 'strategies' ? <><p className="optionflow-intro">{t.strategyIntro}</p><div className="optionflow-edu-grid">{[['bullish', 'bullishBody'], ['bearish', 'bearishBody'], ['neutral', 'neutralBody']].map(([title, body]) => <Card key={title}><h3>{t[title as 'bullish' | 'bearish' | 'neutral']}</h3><p>{t[body as 'bullishBody' | 'bearishBody' | 'neutralBody']}</p></Card>)}</div><Card><h3>{language === 'en' ? 'Included strategy models' : '包含的策略模型'}</h3><ul className="optionflow-strategy-list">{strategies.map(strategy => <li key={strategy.id}><strong>{strategy.name[language]}</strong><span>{strategy.description[language]}</span></li>)}</ul></Card></> : null}
    {view === 'greeks' ? <><p className="optionflow-intro">{language === 'en' ? 'The Greeks are theoretical measures used to describe how option prices respond to market inputs. They are not calculated by this expiration payoff view.' : '希臘值是用來描述期權價格如何回應市場因素的理論指標。此到期盈虧圖並不會計算希臘值。'}</p><div className="optionflow-edu-grid">{[['delta', 'deltaBody'], ['theta', 'thetaBody'], ['vega', 'vegaBody'], ['gamma', 'gammaBody']].map(([title, body]) => <Card key={title}><h3>{t[title as 'delta' | 'theta' | 'vega' | 'gamma']}</h3><p>{t[body as 'deltaBody' | 'thetaBody' | 'vegaBody' | 'gammaBody']}</p></Card>)}</div></> : null}
  </div>;
}
