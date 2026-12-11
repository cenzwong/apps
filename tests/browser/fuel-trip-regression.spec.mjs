import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/fuel-trip-cost-calculator.html', import.meta.url), 'utf8');
const outputs = ['fuelLitres', 'fuelGallonsUK', 'fuelGallonsUS', 'totalCost'];
const cases = [
  { distance: '500', distanceUnit: 'km', economyValue: '7', economyUnit: 'L100', priceValue: '1.75', priceUnit: 'perL', currency: 'GBP', roundTo: '2' },
  { distance: '150', distanceUnit: 'mi', economyValue: '45', economyUnit: 'MPG_UK', priceValue: '6.35', priceUnit: 'perGalUK', currency: 'EUR', roundTo: '3' },
  { distance: '200', distanceUnit: 'km', economyValue: '30', economyUnit: 'MPG_US', priceValue: '4.2', priceUnit: 'perGalUS', currency: 'USD', roundTo: '0' },
  { distance: '0', distanceUnit: 'mi', economyValue: '20', economyUnit: 'MPG_US', priceValue: '0', priceUnit: 'perL', currency: 'BAD123', roundTo: '1' }
];

test('matches the original calculator for representative units and shared links', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' });
  await context.route('**/legacy-fuel-test', route => route.fulfill({ status: 200, contentType: 'text/html', body: legacy }));
  const oldPage = await context.newPage();
  const newPage = await context.newPage();
  await oldPage.goto('http://127.0.0.1:4323/legacy-fuel-test');
  await newPage.goto('http://127.0.0.1:4323/apps/fuel-trip-cost-calculator/');
  await expect(newPage.locator('#distance')).toBeVisible();
  for (const input of cases) {
    for (const page of [oldPage, newPage]) {
      for (const [id, value] of Object.entries(input)) {
        if (['distanceUnit', 'economyUnit', 'priceUnit', 'roundTo'].includes(id)) await page.locator(`#${id}`).selectOption(value);
        else await page.locator(`#${id}`).fill(value);
      }
    }
    for (const id of outputs) await expect(newPage.locator(`#${id}`)).toHaveText(await oldPage.locator(`#${id}`).innerText());
    expect(new URL(newPage.url()).hash).toBe(new URL(oldPage.url()).hash);
  }
  const hash = '#d=123&du=mi&ev=36&eu=MPG_UK&pv=1.8&pu=perL&c=GBP&dp=2';
  await oldPage.goto(`http://127.0.0.1:4323/legacy-fuel-test${hash}`);
  await oldPage.reload();
  await newPage.goto(`http://127.0.0.1:4323/apps/fuel-trip-cost-calculator/${hash}`);
  await expect(newPage.locator('#distance')).toHaveValue('123');
  for (const id of outputs) await expect(newPage.locator(`#${id}`)).toHaveText(await oldPage.locator(`#${id}`).innerText());
  await context.close();
});

test('preserves theme preferences and fits the mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/apps/fuel-trip-cost-calculator/');
  await expect(page.locator('#distance')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme-resolved', 'dark');
  await page.getByLabel('Theme', { exact: true }).selectOption('light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-resolved', 'light');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
