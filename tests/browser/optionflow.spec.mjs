import { test, expect } from '@playwright/test';

test('OptionFlow visualises strategies and retains bilingual learning content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/apps/optionflow/');
  await expect(page.getByRole('heading', { name: 'Long Call', exact: true }).first()).toBeVisible();
  await expect(page.getByText('$500.00').first()).toBeVisible();
  await expect(page.getByText('$105.00').first()).toBeVisible();
  await expect(page.getByRole('img', { name: /Profit \/ loss per share/ })).toBeVisible();
  await page.getByLabel('Select strategy').selectOption('iron_condor');
  await expect(page.getByRole('heading', { name: 'Iron Condor' }).first()).toBeVisible();
  await expect(page.getByLabel('Put Sell Strike')).toHaveValue('90');
  await page.getByRole('button', { name: 'Greeks' }).click();
  await expect(page.getByText('Delta · price sensitivity')).toBeVisible();
  await page.getByRole('button', { name: 'Back to visualizer' }).click();
  await page.getByRole('button', { name: '中文' }).click();
  await expect(page.getByRole('heading', { name: '鐵鷹式期權' }).first()).toBeVisible();
  await expect(page.getByText(/只展示理論到期盈虧/)).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/technical-console/optionflow-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
  await page.screenshot({ path: 'docs/screenshots/technical-console/optionflow-mobile.png', fullPage: true });
});
