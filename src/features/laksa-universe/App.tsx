import { useMemo, useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { dishes, familyInfo, type LaksaDish, type LaksaFamily } from './domain/data';
import { matchesLaksaFilters, recommendLaksa, type TasteProfile } from './domain/explore';
import './styles.css';

const regions = [
  ['Malaysia', '馬來西亞'], ['Singapore', '新加坡'], ['Indonesia', '印尼'], ['Thailand', '泰國'], ['Laos', '老撾'], ['Cambodia', '柬埔寨'], ['Myanmar', '緬甸'], ['Vietnam', '越南'], ['Brunei', '汶萊']
];
const families = Object.entries(familyInfo) as [LaksaFamily, string][];
const initialTaste: TasteProfile = { sour: 2, coconut: 4, spice: 3, fish: 3, herb: 3 };
const tasteLabels = { sour: '酸', coconut: '椰香', spice: '辣', fish: '魚鮮', herb: '香草' } as const;

export default function LaksaUniverse() {
  const [filters, setFilters] = useState({ query: '', family: 'all' as 'all' | LaksaFamily, region: 'all' });
  const [selectedId, setSelectedId] = useState('curry-laksa');
  const [compared, setCompared] = useState<string[]>([]);
  const [taste, setTaste] = useState<TasteProfile>(initialTaste);
  const visible = useMemo(() => dishes.filter(dish => matchesLaksaFilters(dish, filters)), [filters]);
  const selected = dishes.find(dish => dish.id === selectedId) ?? dishes[0];
  const recommendations = useMemo(() => recommendLaksa(taste), [taste]);
  const comparison = compared.map(id => dishes.find(dish => dish.id === id)).filter((dish): dish is LaksaDish => Boolean(dish));

  function toggleCompare(id: string) {
    setCompared(current => current.includes(id) ? current.filter(item => item !== id) : current.length < 3 ? [...current, id] : current);
  }

  function updateTaste(key: keyof TasteProfile, value: number) { setTaste(current => ({ ...current, [key]: value })); }

  return <div className="laksa-app">
    <header className="laksa-hero">
      <div className="laksa-kicker">Southeast Asia · Flavour atlas</div>
      <h2>喇沙味覺宇宙</h2>
      <p>「喇沙」唔係一碗固定嘅麵，而係一整個東南亞味覺宇宙。由檳城酸辣魚湯，到新加坡椰香娘惹湯底，再去柔佛嘅魚肉意粉、砂拉越香料米粉，以及一班唔叫 Laksa、但 DNA 非常接近嘅親戚。</p>
      <div className="laksa-legend">{families.map(([family, label]) => <span key={family}><i className={`laksa-dot family-${family}`} />{label}</span>)}</div>
    </header>

    <Card className="laksa-controls">
      <label className="laksa-search">搜尋菜式<input type="search" value={filters.query} placeholder="Penang、Johor、椰奶、魚湯…" onChange={event => setFilters({ ...filters, query: event.target.value })} /></label>
      <label>味道家族<select value={filters.family} onChange={event => setFilters({ ...filters, family: event.target.value as 'all' | LaksaFamily })}><option value="all">所有家族</option>{families.map(([family, label]) => <option key={family} value={family}>{label}</option>)}</select></label>
      <label>地區<select value={filters.region} onChange={event => setFilters({ ...filters, region: event.target.value })}><option value="all">所有地區</option>{regions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <Button variant="outline" onClick={() => setFilters({ query: '', family: 'all', region: 'all' })}>重設</Button>
    </Card>

    <section className="laksa-section">
      <div className="laksa-section-heading"><div><span>01 · Flavour universe</span><h3>味覺座標</h3></div><p>左邊愈酸，右邊愈椰香；上面偏香料咖喱，下面偏魚鮮。座標代表味道位置，唔係地理位置。</p></div>
      <div className="laksa-explorer">
        <fieldset className="laksa-matrix"><legend className="visually-hidden">Laksa 味覺矩陣</legend><span className="matrix-axis matrix-top">香料／咖喱 ↑</span><span className="matrix-axis matrix-bottom">魚鮮湯 ↓</span><span className="matrix-axis matrix-left">← 酸爽</span><span className="matrix-axis matrix-right">椰香濃厚 →</span>
          {dishes.map(dish => <button key={dish.id} type="button" aria-label={`${dish.name}，${dish.origin}`} aria-pressed={dish.id === selectedId} title={dish.name} className={`laksa-node family-${dish.family}${matchesLaksaFilters(dish, filters) ? '' : ' is-muted'}`} style={{ left: `${dish.x}%`, top: `${dish.y}%` }} onClick={() => setSelectedId(dish.id)} />)}
        </fieldset>
        <Card className="laksa-detail" aria-live="polite"><span className={`laksa-family-label family-${selected.family}`}>{familyInfo[selected.family]}</span><h4>{selected.name}</h4><p className="laksa-origin">{selected.origin}</p><p>{selected.desc}</p>
          <div className="laksa-facts"><div><strong>湯底核心</strong><span>{selected.broth}</span></div><div><strong>麵</strong><span>{selected.noodle}</span></div><div><strong>典型配料</strong><span>{selected.toppings}</span></div></div>
          <div className="laksa-tastes"><h5>味道指紋 · 0–5</h5>{Object.entries(tasteLabels).map(([key, label]) => <div className="laksa-taste" key={key}><span>{label}</span><progress max="5" value={selected.taste[key as keyof TasteProfile]} aria-label={`${label} ${selected.taste[key as keyof TasteProfile]} / 5`} /><b>{selected.taste[key as keyof TasteProfile]}</b></div>)}</div>
          <p className="laksa-similarity"><strong>似香港常見喇沙程度</strong><span>{selected.hk}</span></p>
          <Button variant="secondary" onClick={() => toggleCompare(selected.id)}>{compared.includes(selected.id) ? '✓ 已加入比較' : '＋ 加入比較'}</Button>
        </Card>
      </div>
    </section>

    <section className="laksa-section">
      <div className="laksa-section-heading"><div><span>02 · The bowls</span><h3>逐碗探索</h3></div><p aria-live="polite">顯示 {visible.length} / {dishes.length} 款麵</p></div>
      {visible.length ? <div className="laksa-cards">{visible.map(dish => <LaksaCard key={dish.id} dish={dish} selected={dish.id === selectedId} compared={compared.includes(dish.id)} onSelect={() => setSelectedId(dish.id)} onCompare={() => toggleCompare(dish.id)} />)}</div> : <Card className="laksa-empty">搵唔到符合條件嘅 Laksa 🌶️</Card>}
      {comparison.length > 0 && <Card className="laksa-comparison"><div className="laksa-comparison-heading"><div><h4>味道比較</h4><p>最多可以比較三款。</p></div><Button variant="outline" onClick={() => setCompared([])}>清除比較</Button></div><div className="laksa-table-wrap"><table><thead><tr><th scope="col">項目</th>{comparison.map(dish => <th scope="col" key={dish.id}>{dish.name}</th>)}</tr></thead><tbody>{[
        ['地方', (dish: LaksaDish) => dish.origin], ['家族', (dish: LaksaDish) => familyInfo[dish.family]], ['湯底', (dish: LaksaDish) => dish.broth], ['麵', (dish: LaksaDish) => dish.noodle], ['酸', (dish: LaksaDish) => `${dish.taste.sour}/5`], ['椰香', (dish: LaksaDish) => `${dish.taste.coconut}/5`], ['辣', (dish: LaksaDish) => `${dish.taste.spice}/5`], ['魚鮮', (dish: LaksaDish) => `${dish.taste.fish}/5`], ['香草', (dish: LaksaDish) => `${dish.taste.herb}/5`], ['似香港喇沙', (dish: LaksaDish) => dish.hk]
      ].map(([label, getValue]) => <tr key={label as string}><th scope="row">{label as string}</th>{comparison.map(dish => <td key={dish.id}>{(getValue as (item: LaksaDish) => string)(dish)}</td>)}</tr>)}</tbody></table></div></Card>}
    </section>

    <section className="laksa-section laksa-lab-section"><div className="laksa-section-heading"><div><span>03 · Find your bowl</span><h3>你會鍾意邊碗？</h3></div><p>調校你想要嘅酸、椰香、辣度、魚鮮同香草感，搵出最接近你口味嘅三款。</p></div>
      <div className="laksa-lab"><Card><h4>你嘅味道設定</h4>{(Object.keys(tasteLabels) as (keyof TasteProfile)[]).map(key => <label className="laksa-range" key={key}><span>{tasteLabels[key]}</span><input type="range" min="0" max="5" value={taste[key]} onChange={event => updateTaste(key, Number(event.target.value))} /><output>{taste[key]}</output></label>)}<Button variant="outline" onClick={() => setTaste({ sour: 1, coconut: 5, spice: 4, fish: 3, herb: 3 })}>🇭🇰 香港常見喇沙口味</Button></Card>
        <Card><h4>最接近你口味</h4><div className="laksa-matches">{recommendations.map(({ dish, score }, index) => <button className="laksa-match" key={dish.id} type="button" onClick={() => { setSelectedId(dish.id); document.querySelector('.laksa-explorer')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}><span className="laksa-score">{score}%</span><strong>{index + 1}. {dish.name}</strong><small>{dish.origin}</small><span>{dish.desc}</span></button>)}</div></Card>
      </div>
    </section>
  </div>;
}

function LaksaCard({ dish, selected, compared, onSelect, onCompare }: { dish: LaksaDish; selected: boolean; compared: boolean; onSelect: () => void; onCompare: () => void }) {
  return <Card className={`laksa-dish${selected ? ' is-selected' : ''}`}><div className="laksa-dish-top"><div><h4>{dish.name}</h4><span>{dish.origin}</span></div><i className={`laksa-dot family-${dish.family}`} role="img" aria-label={familyInfo[dish.family]} title={familyInfo[dish.family]} /></div><p>{dish.desc}</p><div className="laksa-card-actions"><Button variant="ghost" onClick={onSelect}>睇配方</Button><Button variant="outline" onClick={onCompare}>{compared ? '✓ 比較中' : '＋ 比較'}</Button></div></Card>;
}
