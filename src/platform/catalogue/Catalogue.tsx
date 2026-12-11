import { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, LayoutGrid, List, Search, Star } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { sortApplications, type CatalogueSort } from './sorting';
import { AppIcon } from './AppIcon';

type AppEntry = {
  id: string;
  name: string;
  description: string;
  url: string;
  categories: string[];
  tags?: string[];
  icon?: string;
  featured?: boolean;
  sourceUrl?: string;
  updatedAt?: string;
};

type Category = { id: string; name: string };
type Library = 'all' | 'favourites' | 'recent';
type Filters = { query: string; category: string; library: Library };

const emptyFilters: Filters = { query: '', category: 'all', library: 'all' };

function safeReadIds(key: 'favourites' | 'recent', allowedIds: Set<string>, limit: number): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(`cenz-apps:${key}`) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && allowedIds.has(id)))].slice(0, limit) : [];
  } catch { return []; }
}

function updateHistory(next: Filters, push: boolean) {
  const url = new URL(window.location.href);
  if (next.query.trim()) url.searchParams.set('q', next.query.trim()); else url.searchParams.delete('q');
  if (next.category !== 'all') url.searchParams.set('category', next.category); else url.searchParams.delete('category');
  if (next.library !== 'all') url.searchParams.set('library', next.library); else url.searchParams.delete('library');
  window.history[push ? 'pushState' : 'replaceState']({ catalogue: true }, '', `${url.pathname}${url.search}${url.hash}`);
  window.dispatchEvent(new CustomEvent('cenz-apps:navigation'));
}

function readFiltersFromLocation(categories: Category[]): Filters {
  const params = new URL(window.location.href).searchParams;
  const category = params.get('category') ?? 'all';
  const library = params.get('library');
  return {
    query: params.get('q') ?? '',
    category: category === 'all' || categories.some(item => item.id === category) ? category : 'all',
    library: library === 'favourites' || library === 'recent' ? library : 'all'
  };
}

function searchText(app: AppEntry, categoryNames: Record<string, string>) {
  return [app.name, app.description, ...(app.tags ?? []), ...app.categories.map(id => categoryNames[id] ?? id)].join(' ').toLocaleLowerCase('en-GB');
}

function categoryLabels(app: AppEntry, categoryNames: Record<string, string>) {
  return app.categories.map(id => categoryNames[id] ?? id).join(' · ');
}

function AppCard({ app, categoryNames, favourite, onFavourite, onLaunch }: {
  app: AppEntry;
  categoryNames: Record<string, string>;
  favourite?: boolean;
  onFavourite?: (id: string) => void;
  onLaunch: (id: string) => void;
}) {
  const titleId = `app-title-${app.id}`;
  return <article className="app-card" data-app-card data-id={app.id} data-name={app.name} data-updated-at={app.updatedAt ?? ''} data-category-list={app.categories.join(' ')} data-search-text={searchText(app, categoryNames)} aria-labelledby={titleId}>
    <a className="app-icon" href={app.url} aria-label={`Launch ${app.name}`} data-launch={app.id} onClick={() => onLaunch(app.id)}><AppIcon name={app.icon} /></a>
    <div className="card-copy">
      <h3 id={titleId}><a href={app.url} data-launch={app.id} onClick={() => onLaunch(app.id)}>{app.name}</a></h3>
      <p>{app.description}</p>
      <div className="category-label">{categoryLabels(app, categoryNames)}</div>
    </div>
    <div className="card-actions">
      {onFavourite && <button className="favourite-button" type="button" aria-label={`${favourite ? 'Remove' : 'Add'} ${app.name} ${favourite ? 'from' : 'to'} favourites`} aria-pressed={Boolean(favourite)} data-favourite={app.id} onClick={() => onFavourite(app.id)}><Star aria-hidden="true" /></button>}
      <a className="launch-button compact-launch" href={app.url} data-launch={app.id} onClick={() => onLaunch(app.id)} aria-label={`Launch ${app.name}`}>Launch <ExternalLink aria-hidden="true" /></a>
      {app.sourceUrl && <a className="source-link" href={app.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${app.name}`}>Source <ExternalLink aria-hidden="true" /></a>}
    </div>
  </article>;
}

export default function Catalogue({ apps, categories }: { apps: AppEntry[]; categories: Category[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [sort, setSort] = useState<CatalogueSort>('catalogue');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const searchStarted = useRef(false);
  const allowedIds = useMemo(() => new Set(apps.map(app => app.id)), [apps]);
  const categoryNames = useMemo(() => Object.fromEntries(categories.map(category => [category.id, category.name])), [categories]);
  const availableSorts = useMemo(() => apps.some(app => Number.isFinite(Date.parse(app.updatedAt ?? ''))), [apps]);
  const sortedApps = useMemo(() => sortApplications(apps, sort), [apps, sort]);
  const visibleApps = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase('en-GB');
    return sortedApps.filter(app => {
      const matchesCategory = filters.category === 'all' || app.categories.includes(filters.category);
      const matchesQuery = !query || searchText(app, categoryNames).includes(query);
      const matchesLibrary = filters.library === 'all' || (filters.library === 'favourites' ? favourites.includes(app.id) : recent.includes(app.id));
      return matchesCategory && matchesQuery && matchesLibrary;
    });
  }, [categoryNames, favourites, filters, recent, sortedApps]);
  const featuredApps = useMemo(() => apps.filter(app => app.featured), [apps]);
  const hasFilters = filters.category !== 'all' || filters.library !== 'all' || Boolean(filters.query.trim());
  const showFeatured = featuredApps.length > 0 && !hasFilters;

  useEffect(() => {
    const syncFromUrl = () => {
      searchStarted.current = false;
      setFilters(readFiltersFromLocation(categories));
    };
    let savedSort: string | null = null;
    let savedView: string | null = null;
    try {
      savedSort = window.localStorage.getItem('cenz-apps:sort');
      savedView = window.localStorage.getItem('cenz-apps:view');
    } catch { /* Preferences remain at their defaults if storage is blocked. */ }
    setSort(savedSort === 'name' || (savedSort === 'updated' && availableSorts) ? savedSort : 'catalogue');
    setView(savedView === 'list' ? 'list' : 'grid');
    setFavourites(safeReadIds('favourites', allowedIds, allowedIds.size));
    setRecent(safeReadIds('recent', allowedIds, 20));
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'cenz-apps:favourites') setFavourites(safeReadIds('favourites', allowedIds, allowedIds.size));
      if (event.key === 'cenz-apps:recent') setRecent(safeReadIds('recent', allowedIds, 20));
      if (event.key === 'cenz-apps:sort') setSort(event.newValue === 'name' || (event.newValue === 'updated' && availableSorts) ? event.newValue : 'catalogue');
      if (event.key === 'cenz-apps:view') setView(event.newValue === 'list' ? 'list' : 'grid');
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('storage', onStorage);
    };
  }, [allowedIds, availableSorts, categories]);

  function commitFilters(next: Filters, push = false) {
    updateHistory(next, push);
    setFilters(next);
  }

  function changeQuery(query: string) {
    if (!searchStarted.current) {
      window.history.pushState({ catalogue: true }, '', window.location.href);
      searchStarted.current = true;
    }
    commitFilters({ ...filters, query });
  }

  function selectCategory(category: string) {
    searchStarted.current = false;
    commitFilters({ ...filters, category, library: 'all' }, true);
  }

  function saveValue(key: string, value: string) {
    try { window.localStorage.setItem(`cenz-apps:${key}`, value); } catch { /* Keep the current view usable when storage is blocked. */ }
  }

  function toggleFavourite(id: string) {
    const next = favourites.includes(id) ? favourites.filter(item => item !== id) : [...favourites, id];
    setFavourites(next);
    saveValue('favourites', JSON.stringify(next));
  }

  function recordLaunch(id: string) {
    const next = [id, ...recent.filter(item => item !== id)].slice(0, 20);
    setRecent(next);
    saveValue('recent', JSON.stringify(next));
  }

  function clearFilters() {
    searchStarted.current = false;
    commitFilters(emptyFilters, true);
  }

  return <div className="console-catalogue">
    <search className="catalogue-search-box">
      <Search aria-hidden="true" />
      <label className="visually-hidden" htmlFor="catalogue-search">Search applications</label>
      <input id="catalogue-search" type="search" placeholder="Search applications…" autoComplete="off" value={filters.query} onChange={event => changeQuery(event.currentTarget.value)} onBlur={() => { searchStarted.current = false; }} onKeyDown={event => { if (event.key === 'Enter') searchStarted.current = false; }} />
      <button className="catalogue-search-hint" type="button" aria-haspopup="dialog" onClick={() => document.querySelector<HTMLButtonElement>('[data-open-search]')?.click()}><span>Quick launch</span><kbd>⌘ K</kbd></button>
    </search>

    <fieldset className="filter-row mobile-filter-row">
      <legend className="visually-hidden">Filter applications by category</legend>
      <CategoryFilters categories={categories} active={filters.category} onSelect={selectCategory} />
    </fieldset>

    {showFeatured && <section className="featured-section" data-featured-section aria-labelledby="featured-title">
      <div className="section-heading"><h2 id="featured-title">Featured</h2></div>
      <div className="featured-grid">{featuredApps.map(app => <article className="featured-card" key={app.id} data-app-card data-id={app.id} data-category-list={app.categories.join(' ')} data-search-text={searchText(app, categoryNames)}>
        <a className="app-icon featured-icon" href={app.url} aria-label={`Launch ${app.name}`} data-launch={app.id} onClick={() => recordLaunch(app.id)}><AppIcon name={app.icon} /></a>
        <div className="card-copy"><h3><a href={app.url} data-launch={app.id} onClick={() => recordLaunch(app.id)}>{app.name}</a></h3><p>{app.description}</p><span className="category-label">{categoryLabels(app, categoryNames)}</span></div>
        <a className="launch-button" href={app.url} data-launch={app.id} onClick={() => recordLaunch(app.id)} aria-label={`Launch ${app.name}`}>Launch <ExternalLink aria-hidden="true" /></a>
      </article>)}</div>
    </section>}

    <section className="all-section" aria-labelledby="all-title">
      <div className="section-heading all-heading"><h2 id="all-title">All Applications</h2><span className="result-count" data-result-count aria-live="polite" aria-atomic="true">{new Intl.NumberFormat('en-GB').format(visibleApps.length)} {visibleApps.length === 1 ? 'application' : 'applications'}</span></div>
      <fieldset className="catalogue-controls">
        <legend className="visually-hidden">Catalogue display options</legend>
        <label className="sort-control"><span>Sort by</span><select value={sort} onChange={event => { const next = event.currentTarget.value as CatalogueSort; setSort(next); saveValue('sort', next); }} aria-describedby={!availableSorts ? 'update-sort-note' : undefined}>
          <option value="catalogue">Catalogue order</option><option value="name">Name (A–Z)</option><option value="updated" disabled={!availableSorts} title={!availableSorts ? 'Update dates are not available yet' : undefined}>{availableSorts ? 'Recently updated' : 'Recently updated (unavailable)'}</option>
        </select></label>
        {!availableSorts && <span id="update-sort-note" className="visually-hidden">Recently updated sorting is unavailable because no application update dates are published yet.</span>}
        <fieldset className="view-toggle"><legend className="visually-hidden">Application view</legend><button className="view-button" type="button" data-view="grid" aria-pressed={view === 'grid'} onClick={() => { setView('grid'); saveValue('view', 'grid'); }}><LayoutGrid aria-hidden="true" />Grid</button><button className="view-button" type="button" data-view="list" aria-pressed={view === 'list'} onClick={() => { setView('list'); saveValue('view', 'list'); }}><List aria-hidden="true" />List</button></fieldset>
      </fieldset>
      <fieldset className="filter-row"><legend className="visually-hidden">Filter applications by category</legend><CategoryFilters categories={categories} active={filters.category} onSelect={selectCategory} /></fieldset>
      <div className={`app-grid${view === 'list' ? ' is-list' : ''}`} data-app-grid>
        {visibleApps.map(app => <AppCard key={app.id} app={app} categoryNames={categoryNames} favourite={favourites.includes(app.id)} onFavourite={toggleFavourite} onLaunch={recordLaunch} />)}
      </div>
      {visibleApps.length === 0 && <div className="catalogue-empty-state" data-empty-state><h3>No applications found</h3><p>Try a different search or category.</p><Button variant="link" onClick={clearFilters}>Clear filters</Button></div>}
    </section>
  </div>;
}

function CategoryFilters({ categories, active, onSelect }: { categories: Category[]; active: string; onSelect: (id: string) => void }) {
  return <>
    <button className={`filter-chip${active === 'all' ? ' is-selected' : ''}`} type="button" data-category="all" aria-pressed={active === 'all'} onClick={() => onSelect('all')}>All</button>
    {categories.map(category => <button className={`filter-chip${active === category.id ? ' is-selected' : ''}`} key={category.id} type="button" data-category={category.id} aria-pressed={active === category.id} onClick={() => onSelect(category.id)}>{category.name}</button>)}
  </>;
}
