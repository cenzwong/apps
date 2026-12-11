import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/fuel-economy-converter.html', import.meta.url), 'utf8');
const units = ['l100', 'kml', 'mpguk', 'mpgus'];

test('matches legacy conversions and precision for every input unit', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-economy-test', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const oldPage = await context.newPage();
  const newPage = await context.newPage();
  await oldPage.goto('http://127.0.0.1:4323/legacy-economy-test');
  await newPage.goto('http://127.0.0.1:4323/apps/fuel-economy-converter/');
  await expect(newPage.locator('#l100')).toBeVisible();
  for (const [unit, value, expected] of [['l100', '6.2', '6.2'], ['kml', '15', '6.667'], ['mpguk', '45', '6.277'], ['mpgus', '32', '7.35']]) {
    await oldPage.locator(`#${unit}`).fill(value);
    await newPage.locator(`#${unit}`).fill(value);
    await expect.poll(() => new URL(newPage.url()).searchParams.get('l100')).toBe(expected);
    await expect.poll(() => new URL(oldPage.url()).searchParams.get('l100')).toBe(expected);
    for (const id of units) await expect(newPage.locator(`#${id}`)).toHaveValue(await oldPage.locator(`#${id}`).inputValue());
    expect(new URL(newPage.url()).search).toBe(new URL(oldPage.url()).search);
  }
  for (const page of [oldPage, newPage]) await page.locator('#round3').click();
  for (const id of units) await expect(newPage.locator(`#${id}`)).toHaveValue(await oldPage.locator(`#${id}`).inputValue());
  for (const page of [oldPage, newPage]) await page.locator('#clear').click();
  for (const id of units) await expect(newPage.locator(`#${id}`)).toHaveValue('');
  expect(new URL(newPage.url()).search).toBe('');
  await context.close();
});

test('restores the existing shared link', async ({ page }) => {
  await page.goto('/apps/fuel-economy-converter/?l100=6.2#saved');
  await expect(page.locator('#l100')).toHaveValue('6.2');
  await expect(page.locator('#mpguk')).toHaveValue('45.6');
  await expect(page).toHaveURL(/#saved$/);
});

test('opens search and mobile navigation with keyboard focus restored', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/apps/fuel-economy-converter/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Quick launch' });
  await expect(dialog).toBeVisible();
  await page.locator('#console-search-input').fill('salary');
  await expect(dialog.getByRole('option', { name: /UK Tax Salary Visualiser/ })).toBeVisible();
  await expect(dialog.getByRole('option', { name: /Fuel Trip Cost Calculator/ })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('searches categories with keyboard navigation and opens saved library views', async ({ page }) => {
  await page.goto('/apps/fuel-economy-converter/');
  await page.getByRole('button', { name: /Search applications/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Quick launch' });
  await page.locator('#console-search-input').fill('transport');
  await expect(dialog.getByRole('option', { name: /Fuel Trip Cost Calculator/ })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(dialog.locator('a:focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.locator('.console-sidebar').getByRole('link', { name: 'Favourites' }).click();
  await expect(page).toHaveURL(/library=favourites/);
  await expect(page.locator('.console-sidebar [data-library="favourites"]')).toHaveAttribute('aria-current', 'page');
});

test('renders the component playground with theme switching', async ({ page }) => {
  await page.goto('/apps/ui-playground/');
  await expect(page.getByRole('heading', { name: 'UI Playground' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Semantic colours' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible();
  await page.getByLabel('Theme', { exact: true }).selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme-resolved', 'light');
});
