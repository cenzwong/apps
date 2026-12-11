import { useEffect, useState } from 'react';
import { Select } from '../../components/ui/select';
import type { Density } from './density';
import { parseDensity, readDensity } from './density';
import type { Theme } from './theme';
import { parseTheme, resolvedTheme } from './theme';

export default function PreferenceControls() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [density, setDensity] = useState<Density>('compact');
  const [effectiveTheme, setEffectiveTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const root = document.documentElement;
    const themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const densityMedia = window.matchMedia('(max-width: 639px)');
    let currentTheme = parseTheme(root.dataset.theme ?? null);
    const applyTheme = (value: Theme) => {
      currentTheme = value;
      const resolved = resolvedTheme(value, themeMedia.matches);
      root.dataset.theme = value;
      root.dataset.themeResolved = resolved;
      setTheme(value);
      setEffectiveTheme(resolved);
    };
    const applyDensity = (value: Density) => {
      root.dataset.density = value;
      setDensity(value);
    };
    applyTheme(currentTheme);
    let initialDensity: Density;
    try { initialDensity = readDensity(window.localStorage, densityMedia.matches); }
    catch { initialDensity = readDensity(null, densityMedia.matches); }
    applyDensity(initialDensity);
    const onThemeChange = () => { if (currentTheme === 'system') applyTheme('system'); };
    const onViewportChange = () => {
      try { if (!parseDensity(window.localStorage.getItem('cenz-apps:density'))) applyDensity(densityMedia.matches ? 'comfortable' : 'compact'); }
      catch { applyDensity(densityMedia.matches ? 'comfortable' : 'compact'); }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'cenz-apps:theme') applyTheme(parseTheme(event.newValue));
      if (event.key === 'cenz-apps:density') applyDensity(readDensity({ getItem: () => event.newValue }, densityMedia.matches));
    };
    const onThemePreference = (event: Event) => applyTheme(parseTheme((event as CustomEvent<string>).detail));
    const onDensityPreference = (event: Event) => applyDensity(parseDensity((event as CustomEvent<string>).detail) ?? (densityMedia.matches ? 'comfortable' : 'compact'));
    themeMedia.addEventListener('change', onThemeChange);
    densityMedia.addEventListener('change', onViewportChange);
    window.addEventListener('cenz-apps:theme-change', onThemePreference);
    window.addEventListener('cenz-apps:density-change', onDensityPreference);
    window.addEventListener('storage', onStorage);
    return () => {
      themeMedia.removeEventListener('change', onThemeChange);
      densityMedia.removeEventListener('change', onViewportChange);
      window.removeEventListener('cenz-apps:theme-change', onThemePreference);
      window.removeEventListener('cenz-apps:density-change', onDensityPreference);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const changeTheme = (value: Theme) => {
    const resolved = resolvedTheme(value, window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = value;
    document.documentElement.dataset.themeResolved = resolved;
    setTheme(value);
    setEffectiveTheme(resolved);
    window.dispatchEvent(new CustomEvent('cenz-apps:theme-change', { detail: value }));
    try { window.localStorage.setItem('cenz-apps:theme', value); } catch { /* Preference remains active for this page. */ }
  };
  const changeDensity = (value: Density) => {
    document.documentElement.dataset.density = value;
    setDensity(value);
    window.dispatchEvent(new CustomEvent('cenz-apps:density-change', { detail: value }));
    try { window.localStorage.setItem('cenz-apps:density', value); } catch { /* Preference remains active for this page. */ }
  };

  return <section className="console-panel playground-preferences" aria-labelledby="playground-preferences-heading">
    <div><h2 id="playground-preferences-heading">Theme and density</h2><p className="hint">Try both themes and the compact or comfortable spacing used across the app suite.</p></div>
    <div className="playground-row">
      <label htmlFor="playground-theme">Playground theme <Select id="playground-theme" data-theme-select aria-label="Playground theme" value={theme} onChange={event => changeTheme(event.currentTarget.value as Theme)}>
        <option value="dark">Dark</option><option value="light">Light</option><option value="system">System</option>
      </Select></label>
      <label htmlFor="playground-density">Density <Select id="playground-density" data-density-select aria-label="Density" value={density} onChange={event => changeDensity(event.currentTarget.value as Density)}>
        <option value="compact">Compact</option><option value="comfortable">Comfortable</option>
      </Select></label>
    </div>
    <p className="hint" role="status">Current appearance: {effectiveTheme} theme, {density} density.</p>
  </section>;
}
