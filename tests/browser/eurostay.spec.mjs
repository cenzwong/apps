import { expect, test } from '@playwright/test';

test('preserves the EuroStay guide, experience filters, comparison and regional advice', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/apps/eurostay/');
  await expect(page.getByRole('heading', { name: 'EuroStay', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Travel Europe without the high price tag.' })).toBeVisible();
  await expect(page.getByText('12 of 12 brands')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/technical-console/eurostay-desktop.png', fullPage: true });

  await page.getByRole('button', { name: 'High-Tech' }).click();
  await expect(page.getByText('3 of 12 brands')).toBeVisible();
  await expect(page.locator('.eurostay-brand')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Yotel' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'B&B Hotels' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'At-a-glance comparison' })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.eurostay-brand')).toHaveCount(12);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: 'docs/screenshots/technical-console/eurostay-mobile.png', fullPage: true });
});
