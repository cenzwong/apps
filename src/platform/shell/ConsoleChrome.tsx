import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  ChevronLeft, ChevronRight, Clock3, Command, FolderOpen, Home, Palette, Search,
  Settings2, Star, X
} from 'lucide-react';
import { AppIcon } from '../catalogue/AppIcon';

type Theme = 'dark' | 'light' | 'system';
type Density = 'compact' | 'comfortable';
type AppEntry = {
  id: string;
  name: string;
  description: string;
  url: string;
  categories: string[];
  tags?: string[];
  icon?: string;
};
type Category = { id: string; name: string };

const themeChoices: Theme[] = ['dark', 'light', 'system'];
const densityChoices: Density[] = ['compact', 'comfortable'];

function readIds(key: string, allowed: Set<string>, limit: number): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    return Array.isArray(value)
      ? [...new Set(value.filter((id): id is string => typeof id === 'string' && allowed.has(id)))].slice(0, limit)
      : [];
  } catch { return []; }
}

function readPreference<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return allowed.includes(value as T) ? value as T : fallback;
  } catch { return fallback; }
}

function setThemeOnDocument(theme: Theme, systemIsDark: boolean) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.themeResolved = theme === 'system' ? (systemIsDark ? 'dark' : 'light') : theme;
  root.style.colorScheme = root.dataset.themeResolved;
}

function setDensityOnDocument(density: Density) {
  document.documentElement.dataset.density = density;
}

function appSearchText(app: AppEntry, categoryNames: Record<string, string>) {
  return [app.name, app.description, ...(app.tags ?? []), ...app.categories.map(id => categoryNames[id] ?? id)]
    .join(' ').toLocaleLowerCase('en-GB');
}

export default function ConsoleChrome({
  apps,
  categories,
  currentAppId,
  base
}: {
  apps: AppEntry[];
  categories: Category[];
  currentAppId?: string;
  base: string;
}) {
  const validIds = useMemo(() => new Set(apps.map(app => app.id)), [apps]);
  const categoryNames = useMemo(() => Object.fromEntries(categories.map(category => [category.id, category.name])), [categories]);
  const [theme, setTheme] = useState<Theme>('dark');
  const [density, setDensity] = useState<Density>('compact');
  const [collapsed, setCollapsed] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResult, setActiveResult] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [locationVersion, setLocationVersion] = useState(0);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const navigationDialog = useRef<HTMLDialogElement>(null);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const searchReturnFocus = useRef<HTMLElement | null>(null);
  const navigationTrigger = useRef<HTMLButtonElement>(null);
  const resultRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const openSearch = useCallback(() => {
    if (searchDialog.current?.open) return;
    searchReturnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : searchTrigger.current;
    setSearchQuery('');
    setActiveResult(0);
    setSearchOpen(true);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const viewport = window.matchMedia('(max-width: 639px)');
    const syncActiveNavigation = () => {
      const url = new URL(window.location.href);
      const homePath = new URL(base, window.location.origin).pathname;
      const onCatalogue = url.pathname === homePath || url.pathname === `${homePath}index.html`;
      const library = url.searchParams.get('library');
      const category = url.searchParams.get('category');
      document.querySelectorAll<HTMLAnchorElement>('[data-all-apps]').forEach(link => {
        if (onCatalogue && !library && !category) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      document.querySelectorAll<HTMLAnchorElement>('[data-library]').forEach(link => {
        if (onCatalogue && link.dataset.library === library) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      document.querySelectorAll<HTMLAnchorElement>('[data-category]').forEach(link => {
        if (onCatalogue && link.dataset.category === category) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    };
    const initialTheme = readPreference('cenz-apps:theme', themeChoices, document.documentElement.dataset.theme as Theme || 'dark');
    const initialDensity = readPreference('cenz-apps:density', densityChoices, document.documentElement.dataset.density as Density || (viewport.matches ? 'comfortable' : 'compact'));
    let nextRecent = readIds('cenz-apps:recent', validIds, 20);
    if (currentAppId && currentAppId !== 'ui-playground' && validIds.has(currentAppId)) {
      nextRecent = [currentAppId, ...nextRecent.filter(id => id !== currentAppId)].slice(0, 20);
      try { window.localStorage.setItem('cenz-apps:recent', JSON.stringify(nextRecent)); } catch { /* Recent history is optional. */ }
    }
    setTheme(initialTheme);
    setDensity(initialDensity);
    setRecent(nextRecent);
    const sidebarMode = readPreference('cenz-apps:sidebar', ['collapsed', 'expanded'] as const, 'expanded');
    setCollapsed(sidebarMode === 'collapsed');
    document.body.dataset.sidebar = sidebarMode;
    document.documentElement.dataset.sidebar = sidebarMode;
    setThemeOnDocument(initialTheme, media.matches);
    setDensityOnDocument(initialDensity);
    syncActiveNavigation();
    setLocationVersion(value => value + 1);

    const onSystemTheme = () => setThemeOnDocument(document.documentElement.dataset.theme as Theme || 'dark', media.matches);
    const onThemeEvent = (event: Event) => {
      const selected = (event as CustomEvent<Theme>).detail;
      if (!themeChoices.includes(selected)) return;
      setTheme(selected);
      setThemeOnDocument(selected, media.matches);
    };
    const onDensityEvent = (event: Event) => {
      const selected = (event as CustomEvent<Density>).detail;
      if (!densityChoices.includes(selected)) return;
      setDensity(selected);
      setDensityOnDocument(selected);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'cenz-apps:theme') {
        const selected = themeChoices.includes(event.newValue as Theme) ? event.newValue as Theme : 'dark';
        setTheme(selected);
        setThemeOnDocument(selected, media.matches);
      }
      if (event.key === 'cenz-apps:density') {
        const selected = densityChoices.includes(event.newValue as Density) ? event.newValue as Density : viewport.matches ? 'comfortable' : 'compact';
        setDensity(selected);
        setDensityOnDocument(selected);
      }
      if (event.key === 'cenz-apps:recent') setRecent(readIds('cenz-apps:recent', validIds, 20));
    };
    const onNavigation = () => {
      syncActiveNavigation();
      setLocationVersion(value => value + 1);
    };
    const onViewport = () => {
      try {
        if (!window.localStorage.getItem('cenz-apps:density')) {
          const selected = viewport.matches ? 'comfortable' : 'compact';
          setDensity(selected);
          setDensityOnDocument(selected);
        }
      } catch {
        const selected = viewport.matches ? 'comfortable' : 'compact';
        setDensity(selected);
        setDensityOnDocument(selected);
      }
    };
    media.addEventListener('change', onSystemTheme);
    viewport.addEventListener('change', onViewport);
    window.addEventListener('cenz-apps:theme-change', onThemeEvent);
    window.addEventListener('cenz-apps:density-change', onDensityEvent);
    window.addEventListener('cenz-apps:navigation', onNavigation);
    window.addEventListener('popstate', onNavigation);
    window.addEventListener('storage', onStorage);
    return () => {
      media.removeEventListener('change', onSystemTheme);
      viewport.removeEventListener('change', onViewport);
      window.removeEventListener('cenz-apps:theme-change', onThemeEvent);
      window.removeEventListener('cenz-apps:density-change', onDensityEvent);
      window.removeEventListener('cenz-apps:navigation', onNavigation);
      window.removeEventListener('popstate', onNavigation);
      window.removeEventListener('storage', onStorage);
    };
  }, [base, currentAppId, validIds]);

  useEffect(() => {
    const dialog = searchDialog.current;
    if (!dialog) return;
    if (searchOpen && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => searchInput.current?.focus());
    } else if (!searchOpen && dialog.open) dialog.close();
  }, [searchOpen]);

  useEffect(() => {
    const dialog = navigationDialog.current;
    if (!dialog) return;
    if (navigationOpen && !dialog.open) dialog.showModal();
    else if (!navigationOpen && dialog.open) dialog.close();
  }, [navigationOpen]);

  useEffect(() => {
    const dialog = settingsDialog.current;
    if (!dialog) return;
    if (settingsOpen && !dialog.open) dialog.showModal();
    else if (!settingsOpen && dialog.open) dialog.close();
  }, [settingsOpen]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    };
    document.addEventListener('keydown', onShortcut);
    return () => document.removeEventListener('keydown', onShortcut);
  }, [openSearch]);

  const currentUrl = typeof window === 'undefined' ? null : new URL(window.location.href);
  const params = currentUrl?.searchParams;
  const activeLibrary = params?.get('library');
  const activeCategory = params?.get('category');
  const pathname = currentUrl?.pathname ?? base;
  const isCatalogue = pathname === base || pathname === `${base}index.html`;
  const filteredApps = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('en-GB');
    const ordered = [...apps].sort((left, right) => {
      const leftIndex = recent.indexOf(left.id);
      const rightIndex = recent.indexOf(right.id);
      return (leftIndex < 0 ? Infinity : leftIndex) - (rightIndex < 0 ? Infinity : rightIndex) || left.name.localeCompare(right.name, 'en-GB');
    });
    return ordered.filter(app => !query || appSearchText(app, categoryNames).includes(query));
  }, [apps, categoryNames, recent, searchQuery]);

  function saveTheme(selected: Theme) {
    setTheme(selected);
    setThemeOnDocument(selected, window.matchMedia('(prefers-color-scheme: dark)').matches);
    try { window.localStorage.setItem('cenz-apps:theme', selected); } catch { /* The choice still applies for this visit. */ }
    window.dispatchEvent(new CustomEvent('cenz-apps:theme-change', { detail: selected }));
  }

  function saveDensity(selected: Density) {
    setDensity(selected);
    setDensityOnDocument(selected);
    try { window.localStorage.setItem('cenz-apps:density', selected); } catch { /* The choice still applies for this visit. */ }
    window.dispatchEvent(new CustomEvent('cenz-apps:density-change', { detail: selected }));
  }

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    document.body.dataset.sidebar = next ? 'collapsed' : 'expanded';
    document.documentElement.dataset.sidebar = next ? 'collapsed' : 'expanded';
    try { window.localStorage.setItem('cenz-apps:sidebar', next ? 'collapsed' : 'expanded'); } catch { /* Sidebar preference is optional. */ }
  }

  function recordLaunch(id: string) {
    const next = [id, ...recent.filter(item => item !== id)].slice(0, 20);
    setRecent(next);
    try { window.localStorage.setItem('cenz-apps:recent', JSON.stringify(next)); } catch { /* Recent history is optional. */ }
  }

  function onSearchKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && filteredApps.length) {
      event.preventDefault();
      event.stopPropagation();
      const next = document.activeElement === searchInput.current ? activeResult % filteredApps.length : (activeResult + 1) % filteredApps.length;
      setActiveResult(next);
      resultRefs.current[next]?.focus();
    } else if (event.key === 'ArrowUp' && filteredApps.length) {
      event.preventDefault();
      event.stopPropagation();
      const next = (activeResult - 1 + filteredApps.length) % filteredApps.length;
      setActiveResult(next);
      resultRefs.current[next]?.focus();
    } else if (event.key === 'Enter' && filteredApps[activeResult]) {
      event.preventDefault();
      event.stopPropagation();
      window.location.assign(filteredApps[activeResult].url);
    }
  }

  function selectTheme(event: ChangeEvent<HTMLSelectElement>) {
    if (themeChoices.includes(event.currentTarget.value as Theme)) saveTheme(event.currentTarget.value as Theme);
  }

  function selectDensity(event: ChangeEvent<HTMLSelectElement>) {
    if (densityChoices.includes(event.currentTarget.value as Density)) saveDensity(event.currentTarget.value as Density);
  }

  const searchResults = filteredApps.slice(0, 20);

  return <div className="console-chrome" data-location-version={locationVersion}>
    <header className="console-topbar">
      <a className="console-brand" href={base} aria-label="Cenz Apps home">Cenz <span>/ Apps</span></a>
      <button ref={navigationTrigger} className="mobile-nav-button" type="button" onClick={() => setNavigationOpen(true)} aria-haspopup="dialog" aria-label="Menu">Menu</button>
      <button ref={searchTrigger} className="console-search" type="button" onClick={openSearch} aria-haspopup="dialog" aria-label="Search applications"><Search aria-hidden="true" /><span>Search applications</span><kbd>⌘ K</kbd></button>
      <label className="theme-control"><span>Theme</span><select value={theme} onChange={selectTheme} aria-label="Theme">{themeChoices.map(choice => <option value={choice} key={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}</select></label>
      <label className="density-control topbar-density"><span>Density</span><select value={density} onChange={selectDensity} aria-label="Density">{densityChoices.map(choice => <option value={choice} key={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}</select></label>
      <button className="settings-trigger" type="button" onClick={() => setSettingsOpen(true)} aria-label="Open settings"><Settings2 aria-hidden="true" /></button>
    </header>

    <aside className="console-sidebar" aria-label="Application navigation">
      <button className="sidebar-collapse" type="button" onClick={toggleSidebar} aria-expanded={!collapsed} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} title={collapsed ? 'Expand navigation' : 'Collapse navigation'}>{collapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}<span className="sidebar-label">Collapse navigation</span></button>
      <nav>
        <a href={base} data-all-apps aria-current={isCatalogue && !activeLibrary && !activeCategory ? 'page' : undefined} title="All applications"><Home aria-hidden="true" /><span className="sidebar-label">All applications</span></a>
        <a href={`${base}?library=favourites`} data-library="favourites" aria-current={isCatalogue && activeLibrary === 'favourites' ? 'page' : undefined} title="Favourites"><Star aria-hidden="true" /><span className="sidebar-label">Favourites</span></a>
        <a href={`${base}?library=recent`} data-library="recent" aria-current={isCatalogue && activeLibrary === 'recent' ? 'page' : undefined} title="Recently used"><Clock3 aria-hidden="true" /><span className="sidebar-label">Recently used</span></a>
        <p className="sidebar-section-title">Categories</p>
        {categories.map(category => <a key={category.id} href={`${base}?category=${encodeURIComponent(category.id)}`} data-category={category.id} aria-current={isCatalogue && activeCategory === category.id ? 'page' : undefined} title={category.name}><FolderOpen aria-hidden="true" /><span className="sidebar-label">{category.name}</span></a>)}
        <p className="sidebar-section-title">Workspace</p>
        <button type="button" data-open-settings onClick={() => setSettingsOpen(true)} title="Settings"><Settings2 aria-hidden="true" /><span className="sidebar-label">Settings</span></button>
        <a href={`${base}ui-playground/`} title="UI Playground"><Palette aria-hidden="true" /><span className="sidebar-label">UI Playground</span></a>
      </nav>
    </aside>

    <dialog ref={navigationDialog} className="console-dialog navigation-dialog" aria-labelledby="navigation-title" onClose={() => { setNavigationOpen(false); navigationTrigger.current?.focus(); }} onCancel={event => { event.preventDefault(); setNavigationOpen(false); }}>
      <div className="dialog-header"><h2 id="navigation-title">Navigation</h2><button type="button" onClick={() => setNavigationOpen(false)} aria-label="Close navigation"><X aria-hidden="true" /></button></div>
      <nav aria-label="Mobile application navigation">
        <a href={base} data-all-apps aria-current={isCatalogue && !activeLibrary && !activeCategory ? 'page' : undefined}><Home aria-hidden="true" />All applications</a>
        <a href={`${base}?library=favourites`} data-library="favourites" aria-current={isCatalogue && activeLibrary === 'favourites' ? 'page' : undefined}><Star aria-hidden="true" />Favourites</a>
        <a href={`${base}?library=recent`} data-library="recent" aria-current={isCatalogue && activeLibrary === 'recent' ? 'page' : undefined}><Clock3 aria-hidden="true" />Recently used</a>
        <p>Categories</p>
        {categories.map(category => <a key={category.id} href={`${base}?category=${encodeURIComponent(category.id)}`} data-category={category.id} aria-current={isCatalogue && activeCategory === category.id ? 'page' : undefined}><FolderOpen aria-hidden="true" />{category.name}</a>)}
        <p>Workspace</p>
        <label className="navigation-setting">Theme<select value={theme} onChange={selectTheme} aria-label="Mobile theme">{themeChoices.map(choice => <option value={choice} key={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}</select></label>
        <label className="navigation-setting">Density<select value={density} onChange={selectDensity} aria-label="Mobile density">{densityChoices.map(choice => <option value={choice} key={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}</select></label>
        <button type="button" data-open-settings onClick={() => { setNavigationOpen(false); setSettingsOpen(true); }}><Settings2 aria-hidden="true" />Settings</button>
        <a href={`${base}ui-playground/`}><Palette aria-hidden="true" />UI Playground</a>
      </nav>
    </dialog>

    <dialog ref={searchDialog} className="console-dialog search-dialog" aria-labelledby="search-title" onClose={() => { setSearchOpen(false); searchReturnFocus.current?.focus(); }} onCancel={event => { event.preventDefault(); setSearchOpen(false); }} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); setSearchOpen(false); }
      if (event.key === 'ArrowDown' && document.activeElement !== searchInput.current) {
        event.preventDefault();
        const next = (activeResult + 1) % Math.max(searchResults.length, 1);
        setActiveResult(next);
        resultRefs.current[next]?.focus();
      }
      if (event.key === 'ArrowUp' && document.activeElement !== searchInput.current) {
        event.preventDefault();
        const next = (activeResult - 1 + Math.max(searchResults.length, 1)) % Math.max(searchResults.length, 1);
        setActiveResult(next);
        resultRefs.current[next]?.focus();
      }
    }}>
      <div className="dialog-header"><div><h2 id="search-title">Quick launch</h2><p>Search applications, categories and tags.</p></div><button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search"><X aria-hidden="true" /></button></div>
      <label className="search-label" htmlFor="console-search-input">Search applications</label>
      <div className="search-input-wrap"><Search aria-hidden="true" /><input ref={searchInput} id="console-search-input" type="search" placeholder="Search apps and tags…" autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="console-search-results" value={searchQuery} onChange={event => { setSearchQuery(event.currentTarget.value); setActiveResult(0); }} onKeyDown={onSearchKeyDown} /></div>
      <div className="console-search-results" id="console-search-results" role="listbox" aria-label="Matching applications">
        {searchResults.map((app, index) => <a key={app.id} ref={node => { resultRefs.current[index] = node; }} href={app.url} role="option" aria-selected={activeResult === index} data-search-id={app.id} onFocus={() => setActiveResult(index)} onClick={() => recordLaunch(app.id)}><span className="search-result-icon"><AppIcon name={app.icon} /></span><span className="search-result-copy"><strong>{app.name}</strong><span>{app.description}</span></span><kbd>{index === activeResult ? '↵' : '↗'}</kbd></a>)}
      </div>
      {!searchResults.length && <p className="search-empty" role="status">No applications match that search.</p>}
      <p className="search-hint"><Command aria-hidden="true" /> Use ↑ and ↓ to navigate · Enter to open · Esc to close</p>
    </dialog>

    <dialog ref={settingsDialog} className="console-dialog settings-dialog" aria-labelledby="settings-title" onClose={() => setSettingsOpen(false)} onCancel={event => { event.preventDefault(); setSettingsOpen(false); }}>
      <div className="dialog-header"><div><h2 id="settings-title">Settings</h2><p>Choose how the console looks on this device.</p></div><button type="button" onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X aria-hidden="true" /></button></div>
      <div className="settings-fields"><label>Theme<select value={theme} onChange={selectTheme}>{themeChoices.map(choice => <option value={choice} key={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}</select><span>System follows your device appearance.</span></label><label>Density<select value={density} onChange={selectDensity}>{densityChoices.map(choice => <option value={choice} key={choice}>{choice[0].toUpperCase() + choice.slice(1)}</option>)}</select><span>Comfortable uses larger spacing and controls.</span></label><button className="sidebar-setting-row" type="button" onClick={toggleSidebar}>{collapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}{collapsed ? 'Expand navigation' : 'Collapse navigation'}</button></div>
    </dialog>
  </div>;
}
