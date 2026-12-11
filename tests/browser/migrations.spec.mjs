import { expect, test } from '@playwright/test';
import { waitForGpsServiceWorker } from './service-worker-helpers.mjs';

test('preserves salary outputs recorded from the original 2026/27 visualiser', async ({ page }) => {
  await page.goto('/apps/uk-tax-salary-visualiser/');
  const salary = page.locator('#root input[type="number"]').first();
  const takeHome = page.locator('#root .text-5xl.font-black').first();
  await salary.fill('50000');
  await expect(takeHome).toHaveText('£39,520');

  await page.getByRole('button', { name: 'Scotland' }).click();
  await expect(takeHome).toHaveText('£37,992');

  await page.getByRole('button', { name: 'monthly', exact: true }).click();
  await expect(takeHome).toHaveText('£3,166');
});

test('loads the registry-backed EuroStay guide and filters its migrated brand data', async ({ page }) => {
  await page.goto('/apps/eurostay/');
  const cards = page.locator('.eurostay-brand');
  await expect(cards).toHaveCount(12);
  await page.getByRole('button', { name: 'High-Tech' }).click();
  await expect(cards).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Yotel' })).toBeVisible();
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(cards).toHaveCount(12);
});

test('GPS Speedometer cache cleanup leaves other apps caches intact', async ({ page }) => {
  const registrationWarnings = [];
  page.on('console', message => { if (message.type() === 'warning' && message.text().includes('Offline support')) registrationWarnings.push(message.text()); });
  await page.goto('/apps/');
  await page.evaluate(async () => {
    await caches.open('unrelated-app-test-cache');
    await caches.open('cenz-apps-gps-speedometer-stale-test');
  });
  await page.goto('/apps/gps-speedometer/');
  await waitForGpsServiceWorker(page, registrationWarnings);
  await expect.poll(() => page.evaluate(() => caches.keys())).toEqual(expect.arrayContaining([
    'unrelated-app-test-cache',
    'cenz-apps-gps-speedometer-v2'
  ]));
  expect(await page.evaluate(() => caches.keys())).not.toContain('cenz-apps-gps-speedometer-stale-test');
});
