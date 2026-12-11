import { expect, test } from '@playwright/test';

test('preserves the Cantonese evergrate guide, local illustrations, recipes and demo interactions', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/apps/evergrate/');
  await expect(page.getByRole('heading', { name: 'evergrate', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: '轉個手就整到新鮮餸。' })).toBeVisible();
  await expect(page.locator('.evergrate-recipe')).toHaveCount(5);
  const illustrations = page.locator('.evergrate-illustration');
  await expect(illustrations).toHaveCount(14);
  await expect(page.locator('.evergrate-illustration').first()).toHaveAttribute('src', /^data:image\/svg\+xml/);
  await expect(page.getByText(/現已過期/)).toBeVisible();
  for (let index = 0; index < await illustrations.count(); index++) await illustrations.nth(index).scrollIntoViewIfNeeded();
  await expect.poll(() => illustrations.evaluateAll(images => images.filter(image => !image.complete || image.naturalWidth === 0).map(image => image.alt))).toEqual([]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'docs/screenshots/technical-console/evergrate-desktop.png', fullPage: true });

  await page.locator('#evergrate-email').fill('reader@example.com');
  await page.getByRole('button', { name: '訂閱' }).click();
  await expect(page.getByRole('status').filter({ hasText: '目前係示範 UI' })).toBeVisible();
  await page.getByRole('button', { name: '複製 code' }).first().click();
  await expect(page.getByRole('status').filter({ hasText: '已複製優惠碼 5off' })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: 'docs/screenshots/technical-console/evergrate-mobile.png', fullPage: true });
});
