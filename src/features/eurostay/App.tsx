import { useMemo, useState } from 'react';
import {
  BadgeCheck, BedDouble, BriefcaseBusiness, CheckCircle, Coffee, Cpu, GlassWater,
  House, LayoutGrid, MapPin, PartyPopper, Smartphone, Users, Wallet
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { filterBrands, brandFilters, comparisonRows, hotelBrands, type BrandCategory, type BrandFilter, type HotelBrand } from './domain/brands';
import './styles.css';

const iconByName = {
  users: Users,
  'check-circle': CheckCircle,
  smartphone: Smartphone,
  wallet: Wallet,
  coffee: Coffee,
  'glass-water': GlassWater,
  'party-popper': PartyPopper,
  briefcase: BriefcaseBusiness,
  'shield-check': BadgeCheck,
  home: House,
  cpu: Cpu,
  'layout-grid': LayoutGrid
} as const;

const categoryNames: Record<BrandCategory, string> = {
  tech: 'High-Tech',
  classic: 'Classic Value',
  social: 'Social / Fun'
};

function HotelIcon({ brand }: { brand: HotelBrand }) {
  const Icon = iconByName[brand.icon as keyof typeof iconByName] ?? BedDouble;
  return <Icon aria-hidden="true" />;
}

export default function EuroStay() {
  const [filter, setFilter] = useState<BrandFilter>('all');
  const visibleBrands = useMemo(() => filterBrands(hotelBrands, filter), [filter]);

  return <article className="content-layout eurostay-app">
    <section className="eurostay-hero" aria-labelledby="eurostay-intro">
      <div className="eurostay-hero-copy">
        <p className="eurostay-eyebrow">The 2026 guide · {hotelBrands.length} hotel brands</p>
        <h2 id="eurostay-intro">Travel Europe without the high price tag.</h2>
        <p>From high-tech cabins to reliable roadside stays, compare popular budget hotel brands by atmosphere, price and the kind of trip they suit.</p>
        <div className="eurostay-actions">
          <Button href="#brands">Browse brands</Button>
          <Button href="#comparison" variant="outline">Compare at a glance</Button>
        </div>
      </div>
      <div className="eurostay-guide-note"><BedDouble aria-hidden="true" /><span>Choose a stay that fits the trip, then check the brand directly for current room details and prices.</span></div>
    </section>

    <section id="brands" className="eurostay-section" aria-labelledby="brands-title">
      <div className="eurostay-section-heading"><div><p className="eurostay-kicker">Browse</p><h2 id="brands-title">Popular brands</h2><p>Filter by the type of experience you need.</p></div><p className="eurostay-count" role="status" aria-live="polite">{visibleBrands.length} of {hotelBrands.length} brands</p></div>
      <fieldset className="eurostay-filter-row">
        <legend className="visually-hidden">Filter hotel brands by experience</legend>
        {brandFilters.map(item => <Button key={item.id} variant={filter === item.id ? 'default' : 'outline'} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</Button>)}
      </fieldset>
      <div className="eurostay-brand-grid">
        {visibleBrands.map(brand => <article className="eurostay-brand console-panel" key={brand.name}>
          <div className="eurostay-brand-meta"><span className="eurostay-brand-icon"><HotelIcon brand={brand} /></span><span className="eurostay-price">{brand.price}</span></div>
          <h3>{brand.name}</h3>
          <p className="eurostay-vibe">{brand.vibe}</p>
          <p className="eurostay-description">{brand.desc}</p>
          <p className="eurostay-category">{categoryNames[brand.category]}</p>
          <a className="eurostay-more" href="#regions">View regional tips <span aria-hidden="true">→</span></a>
        </article>)}
      </div>
    </section>

    <section id="comparison" className="eurostay-section" aria-labelledby="comparison-title">
      <div className="eurostay-section-heading"><div><p className="eurostay-kicker">Quick reference</p><h2 id="comparison-title">At-a-glance comparison</h2><p>A short guide to five familiar chains. Price symbols are broad guidance, not live rates.</p></div></div>
      <div className="table-scroll eurostay-table-wrap"><table className="eurostay-table"><caption className="visually-hidden">Comparison of selected European hotel brands</caption><thead><tr><th scope="col">Brand</th><th scope="col">Style</th><th scope="col">Guide price</th><th scope="col">Known for</th><th scope="col">Often suits</th></tr></thead><tbody>{comparisonRows.map(row => <tr key={row.brand}><th scope="row">{row.brand}</th><td>{row.vibe}</td><td>{row.price}</td><td>{row.amenity}</td><td>{row.bestFor}</td></tr>)}</tbody></table></div>
    </section>

    <section id="regions" className="eurostay-section eurostay-regions" aria-labelledby="regions-title">
      <div><p className="eurostay-kicker">Where to look</p><h2 id="regions-title">Regional favourites</h2>
        <div className="eurostay-region-list">
          <article><MapPin aria-hidden="true" /><div><h3>United Kingdom</h3><p>Premier Inn and Travelodge have broad coverage and family-friendly options.</p></div></article>
          <article><MapPin aria-hidden="true" /><div><h3>Nordic countries</h3><p>Scandic is a major regional chain, often chosen for its practical rooms and breakfast offering.</p></div></article>
          <article><MapPin aria-hidden="true" /><div><h3>Spain and Italy</h3><p>NH Hotels and H10 offer city-centre locations across many destinations.</p></div></article>
        </div>
      </div>
      <aside className="eurostay-tip"><p className="eurostay-kicker">Booking note</p><h3>Check the brand directly</h3><p>Some chains offer room types or flexible rates through their own websites that may not appear on every booking service.</p><p className="eurostay-tip-callout"><strong>Room type matters.</strong> Compact or windowless rooms can cost less; check the description before booking.</p></aside>
    </section>
    <p className="eurostay-footer">A general travel guide. Brand details and prices can change; confirm current information with the hotel before booking.</p>
  </article>;
}
