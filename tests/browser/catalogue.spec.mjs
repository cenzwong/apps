import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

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
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.mobile-filter-row')).toBeHidden();
  await page.getByRole('searchbox', { name: 'Search applications' }).focus();
  await page.screenshot({ path: '/tmp/cenz-apps-catalogue-desktop.png' });
});

test('searches names, descriptions, categories and tags and clears empty results', async ({ page }) => {
  await page.goto('/apps/');
  const search = page.getByRole('searchbox', { name: 'Search applications' });
  await page.keyboard.press('ControlOrMeta+k');
  await expect(search).toBeFocused();
  await search.fill('tax');
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'UK Tax Salary Visualiser' })).toBeVisible();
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
  await page.getByRole('button', { name: 'Favourites', exact: true }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'Fuel Economy Converter' })).toBeVisible();

  await page.getByRole('button', { name: 'All Apps 17' }).click();
  await page.locator('.app-grid a[data-launch="fuel-trip-cost-calculator"]').click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/apps/fuel-trip-cost-calculator/');
  await page.goto('/apps/');
  await page.getByRole('button', { name: 'Recent' }).click();
  await expect(page.locator('[data-result-count]')).toHaveText('1 application');
  await expect(page.getByRole('heading', { name: 'Fuel Trip Cost Calculator' })).toBeVisible();
});

test('cycles and persists light, dark and system themes', async ({ page }) => {
  await page.goto('/apps/');
  const theme = page.getByRole('button', { name: 'Change theme' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cenz-apps:theme'))).toBe('system');
});

test('keeps mobile navigation keyboard-accessible without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/apps/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth, `${viewport.width}x${viewport.height} page width`).toBeLessThanOrEqual(dimensions.width);
  }
  await page.setViewportSize({ width: 512, height: 1536 });
  await page.goto('/apps/');
  await expect(page.locator('.mobile-filter-row')).toBeVisible();
  const mobileSectionOrder = await page.evaluate(() => ({
    filters: document.querySelector('.mobile-filter-row').getBoundingClientRect().top,
    featured: document.querySelector('.featured-section').getBoundingClientRect().top,
    applications: document.querySelector('.all-section').getBoundingClientRect().top
  }));
  expect(mobileSectionOrder.filters).toBeLessThan(mobileSectionOrder.featured);
  expect(mobileSectionOrder.featured).toBeLessThan(mobileSectionOrder.applications);
  await page.screenshot({ path: '/tmp/cenz-apps-catalogue-mobile.png' });

  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.click();
  const drawer = page.getByRole('complementary', { name: 'Application library' });
  await expect(drawer).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close navigation' })).toBeFocused();
  await expect.poll(async () => (await drawer.boundingBox())?.x ?? 99).toBe(0);
  await page.screenshot({ path: '/tmp/cenz-apps-catalogue-mobile-drawer.png' });
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: 'Cenz Apps home' }).last()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('navigation', { name: 'Browse by category' }).getByRole('button', { name: 'UK Living 1' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Cenz Apps home' }).last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  await menu.click();
  await page.getByRole('navigation', { name: 'Browse by category' }).getByRole('button', { name: 'Transport 6' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('[data-result-count]')).toHaveText('6 applications');
});

test('loads every migrated direct route in a browser', async ({ page }) => {
  await page.goto('/apps/');
  for (const app of registry.apps) {
    const response = await page.goto(app.url, { waitUntil: 'commit' });
    expect(response.status(), `${app.id} direct route`).toBe(200);
    expect(page.url()).toContain(app.url);
  }
});
