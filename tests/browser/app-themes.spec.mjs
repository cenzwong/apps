import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('../../public/registry.json', import.meta.url), 'utf8'));

test('every application route uses the shared semantic theme without legacy stylesheets', async ({ page }) => {
  expect(registry.apps).toHaveLength(18);
  for (const app of registry.apps) {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(app.url, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `${app.id} direct route`).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('data-cenz-app', app.id);
    await expect(page.locator('#feature-root')).toHaveJSProperty('childElementCount', 1);
    await expect(page.locator('link[data-cenz-theme-stylesheet]')).toHaveCount(0);
    const dark = await page.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      text: getComputedStyle(document.body).color,
      width: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth
    }));
    expect(dark.background, `${app.id} dark background`).toBe('rgb(16, 20, 27)');
    expect(dark.text, `${app.id} dark text`).toBe('rgb(232, 237, 245)');
    expect(dark.content, `${app.id} desktop page overflow`).toBeLessThanOrEqual(dark.width);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileWidth = await page.evaluate(() => ({ width: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(mobileWidth.content, `${app.id} mobile page overflow`).toBeLessThanOrEqual(mobileWidth.width);
  }
});

test('theme selection persists and updates all application surfaces', async ({ page }) => {
  await page.goto('/apps/fuel-economy-converter/');
  await expect(page.locator('html')).toHaveAttribute('data-theme-resolved', 'dark');
  await page.getByLabel('Theme', { exact: true }).selectOption('light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-resolved', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(244, 246, 248)');
  await page.getByLabel('Theme', { exact: true }).selectOption('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
});
