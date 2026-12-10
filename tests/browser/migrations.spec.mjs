import { expect, test } from '@playwright/test';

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

test('loads EuroStay data at its package-relative route and filters its brands', async ({ page }) => {
  await page.route(/^https:\/\/(cdn\.tailwindcss\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/, route => route.abort());
  await page.goto('/apps/eurostay/', { waitUntil: 'domcontentloaded' });
  const cards = page.locator('#brandGrid .hotel-card');
  await expect(cards).toHaveCount(12, { timeout: 15_000 });
  await page.getByRole('button', { name: 'High-Tech' }).click();
  await expect(cards).not.toHaveCount(12);
  await expect(cards).not.toHaveCount(0);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(cards).toHaveCount(12);
});

test('GPS Speedometer cache cleanup leaves other apps caches intact', async ({ page }) => {
  await page.goto('/apps/');
  await page.evaluate(async () => {
    await caches.open('unrelated-app-test-cache');
    await caches.open('cenz-apps-gps-speedometer-stale-test');
  });
  await page.goto('/apps/gps-speedometer/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => caches.keys())).toEqual(expect.arrayContaining([
    'unrelated-app-test-cache',
    'cenz-apps-gps-speedometer-v1'
  ]));
  expect(await page.evaluate(() => caches.keys())).not.toContain('cenz-apps-gps-speedometer-stale-test');
});
