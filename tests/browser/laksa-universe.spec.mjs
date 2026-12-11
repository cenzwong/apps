import { test, expect } from '@playwright/test';

test('Laksa Universe preserves filtering, comparison and taste recommendations', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/apps/laksa-universe/');
  await expect(page.getByRole('heading', { name: '喇沙味覺宇宙' })).toBeVisible();
  await expect(page.getByText('顯示 27 / 27 款麵')).toBeVisible();
  await page.getByLabel('地區').selectOption('Singapore');
  await expect(page.getByText('顯示 1 / 27 款麵')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Katong Laksa' })).toBeVisible();
  await page.getByRole('button', { name: '重設' }).click();
  await page.getByRole('button', { name: 'Katong Laksa，新加坡・Katong' }).click();
  await expect(page.getByRole('heading', { name: 'Katong Laksa' }).first()).toBeVisible();
  await page.getByRole('button', { name: '＋ 加入比較' }).click();
  await expect(page.getByRole('button', { name: '✓ 已加入比較' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '味道比較' })).toBeVisible();
  await page.getByRole('button', { name: '🇭🇰 香港常見喇沙口味' }).click();
  await expect(page.getByRole('button', { name: /100%.*Curry Laksa/s })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/technical-console/laksa-universe-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
  await page.screenshot({ path: 'docs/screenshots/technical-console/laksa-universe-mobile.png', fullPage: true });
});
