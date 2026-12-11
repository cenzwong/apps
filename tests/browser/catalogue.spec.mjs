import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const registry = JSON.parse(await readFile(new URL('../../public/registry.json', import.meta.url), 'utf8'));

test('renders the registry and captures the desktop reference viewport', async ({ page }) => {
  const externalRequests = [];
  page.on('request', request => {
    const requestURL = new URL(request.url());
    if (requestURL.origin !== 'http://127.0.0.1:4323') externalRequests.push(request.url());
  });
  await page.setViewportSize({ width: 1536, height: 1024 });
  await page.goto('/apps/');
  await expect(page.getByRole('heading', { name: 'Discover' })).toBeVisible();
  await expect(page.locator('.app-grid .app-card')).toHaveCount(17);
  await expect(page.getByRole('heading', { name: 'Featured' })).toBeVisible();
  await expect(page.locator('[data-result-count]')).toHaveText('17 applications');
  expect(externalRequests).toEqual([]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.mobile-filter-row')).toBeHidden();
  await page.getByRole('searchbox', { name: 'Search applications' }).focus();
  await page.screenshot({ path: fileURLToPath(new URL('../../docs/screenshots/technical-console/catalogue-desktop.png', import.meta.url)) });
});

test('searches names, descriptions, categories and tags and clears empty results', async ({ page }) => {
  await page.goto('/apps/');
  const search = page.getByRole('searchbox', { name: 'Search applications' });
  await page.getByRole('button', { name: 'Search applications' }).click();
  await expect(page.getByRole('dialog', { name: 'Quick launch' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Quick launch' })).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('dialog', { name: 'Quick launch' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Quick launch' }).getByRole('combobox', { name: 'Search applications' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Quick launch' })).toBeHidden();
  await search.fill('tax');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'UK Tax Salary Visualiser' })).toBeVisible();
  await search.fill('miles per gallon');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'Fuel Economy Converter' })).toBeVisible();
  await search.fill('utilities');
  await expect(page.locator('[data-result-count]')).toHaveText('3 applications');
  await search.fill('nothing-matches-this');
  await expect(page.getByText('No applications found')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('17 applications');
});

test('filters on categories including the multi-category UK tax app', async ({ page }) => {
  await page.goto('/apps/');
  const filters = page.getByRole('group', { name: 'Filter applications by category' });
  await filters.getByRole('button', { name: 'Finance' }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('4 applications');
  await filters.getByRole('button', { name: 'UK Living' }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'UK Tax Salary Visualiser' })).toBeVisible();
});

test('saves favourites and recent launches locally', async ({ page }) => {
  await page.goto('/apps/');
  await page.getByRole('button', { name: 'Add Fuel Economy Converter to favourites' }).click();
  await page.getByRole('link', { name: 'Favourites', exact: true }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'Fuel Economy Converter' })).toBeVisible();

  await page.getByRole('link', { name: 'All applications', exact: true }).click();
  await page.locator('.app-grid .app-card[data-id="fuel-trip-cost-calculator"] .card-copy h3 a').click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/apps/fuel-trip-cost-calculator/');
  await page.goto('/apps/');
  await page.getByRole('link', { name: 'Recently used', exact: true }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'Fuel Trip Cost Calculator' })).toBeVisible();
});

test('sorts applications by name and persists the selected list view', async ({ page }) => {
  await page.goto('/apps/');
  const sort = page.getByLabel('Sort by');
  await expect(sort).toHaveValue('catalogue');
  await sort.selectOption('name');
  await expect(page.locator('.app-grid .app-card h3').first()).toHaveText('EuroStay');
  await expect(page.locator('.app-grid .app-card h3').last()).toHaveText('Wheel of Names');

  const listView = page.getByRole('button', { name: 'List' });
  await listView.focus();
  await expect(listView).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(listView).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-app-grid]')).toHaveClass(/is-list/);
  await expect.poll(() => page.evaluate(() => ({ sort: localStorage.getItem('cenz-apps:sort'), view: localStorage.getItem('cenz-apps:view') })))
    .toEqual({ sort: 'name', view: 'list' });

  await page.reload();
  await expect(page.getByLabel('Sort by')).toHaveValue('name');
  await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-app-grid]')).toHaveClass(/is-list/);
  await expect(page.locator('.app-grid .app-card h3').first()).toHaveText('EuroStay');
});

test('explains that update-date sorting is unavailable until dates are published', async ({ page }) => {
  await page.goto('/apps/');
  const sort = page.getByLabel('Sort by');
  await expect(page.getByRole('option', { name: 'Recently updated (unavailable)' })).toBeDisabled();
  await expect(sort).toHaveAccessibleDescription('Recently updated sorting is unavailable because no application update dates are published yet.');
});

test('keeps catalogue controls usable when browser storage is unavailable', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage is unavailable', 'SecurityError'); } });
  });
  await page.goto('/apps/');
  await expect(page.getByLabel('Sort by')).toHaveValue('catalogue');
  await page.getByLabel('Sort by').selectOption('name');
  await page.getByRole('button', { name: 'List' }).click();
  await page.getByRole('button', { name: 'Add Fuel Economy Converter to favourites' }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('17 applications');
  expect(pageErrors).toEqual([]);
});

test('cycles and persists light, dark and system themes', async ({ page }) => {
  await page.goto('/apps/');
  const theme = page.getByLabel('Theme', { exact: true });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await theme.selectOption('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cenz-apps:theme'))).toBe('system');
  await theme.selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('shares theme changes between catalogue and migrated applications', async ({ context }) => {
  const catalogue = await context.newPage(); const app = await context.newPage();
  await catalogue.goto('/apps/'); await app.goto('/apps/fuel-economy-converter/');
  await app.getByLabel('Theme', { exact: true }).selectOption('light');
  await expect(catalogue.locator('html')).toHaveAttribute('data-theme-resolved', 'light');
  await catalogue.getByLabel('Theme', { exact: true }).selectOption('dark');
  await expect(app.locator('html')).toHaveAttribute('data-theme-resolved', 'dark');
});

test('keeps mobile navigation keyboard-accessible without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/apps/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth, `${viewport.width}x${viewport.height} page width`).toBeLessThanOrEqual(dimensions.width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/apps/');
  await expect(page.locator('.mobile-filter-row')).toBeVisible();
  const mobileSectionOrder = await page.evaluate(() => ({
    filters: document.querySelector('.mobile-filter-row').getBoundingClientRect().top,
    featured: document.querySelector('.featured-section').getBoundingClientRect().top,
    applications: document.querySelector('.all-section').getBoundingClientRect().top
  }));
  expect(mobileSectionOrder.filters).toBeLessThan(mobileSectionOrder.featured);
  expect(mobileSectionOrder.featured).toBeLessThan(mobileSectionOrder.applications);
  await page.screenshot({ path: fileURLToPath(new URL('../../docs/screenshots/technical-console/catalogue-mobile.png', import.meta.url)) });

  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  const drawer = page.getByRole('dialog', { name: 'Navigation' });
  await expect(drawer).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close navigation' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();

  await menu.click();
  await drawer.getByRole('link', { name: 'Transport', exact: true }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('6 applications');
});

test('opens a keyboard-accessible palette that searches tags and launches apps', async ({ page }) => {
  await page.goto('/apps/');
  await page.getByRole('button', { name: 'Search applications' }).click();
  await expect(page.getByRole('dialog', { name: 'Quick launch' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Quick launch' })).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  const palette = page.getByRole('dialog', { name: 'Quick launch' });
  const paletteSearch = palette.getByRole('combobox', { name: 'Search applications' });
  await expect(palette).toBeVisible();
  await expect(paletteSearch).toBeFocused();
  await paletteSearch.fill('miles per gallon');
  const fuelConverter = palette.getByRole('option', { name: /Fuel Economy Converter/ });
  await expect(fuelConverter).toBeVisible();
  await expect(palette.locator('.console-search-results [role="option"]:not([hidden])')).toHaveCount(1);
  await paletteSearch.fill('no-such-tag');
  await expect(palette.getByText('No applications match that search.')).toBeVisible();
  await paletteSearch.fill('miles per gallon');
  await page.keyboard.press('ArrowDown');
  await expect(fuelConverter).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => new URL(page.url()).pathname).toBe('/apps/fuel-economy-converter/');
});

test('shares search and category state and restores it with browser back and forward', async ({ page }) => {
  await page.goto('/apps/');
  const search = page.getByRole('searchbox', { name: 'Search applications' });
  await search.fill('tax');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('tax');
  const filters = page.getByRole('group', { name: 'Filter applications by category' });
  await filters.getByRole('button', { name: 'Finance' }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get('category')).toBe('finance');
  await expect(new URL(page.url()).pathname).toBe('/apps/');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');

  await page.goBack();
  await expect.poll(() => new URL(page.url()).searchParams.get('category')).toBeNull();
  await expect(search).toHaveValue('tax');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await page.goForward();
  await expect.poll(() => new URL(page.url()).searchParams.get('category')).toBe('finance');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await page.reload();
  await expect(search).toHaveValue('tax');
  await expect(page.getByRole('group', { name: 'Filter applications by category' }).getByRole('button', { name: 'Finance' })).toHaveAttribute('aria-pressed', 'true');
});

test('loads every migrated direct route in a browser', async ({ page }) => {
  await page.goto('/apps/');
  for (const app of registry.apps) {
    const response = await page.goto(app.url, { waitUntil: 'commit' });
    expect(response.status(), `${app.id} direct route`).toBe(200);
    expect(page.url()).toContain(app.url);
  }
});
