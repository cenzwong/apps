import { test, expect } from '@playwright/test';
test('scenario changes persist and update the money workspace', async ({ page }) => {
  await page.goto('/apps/house-buying/');
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Money', exact: true }).click();
  await page.getByLabel('Price (£)', { exact: true }).fill('400000');
  await expect(page.getByText('£350,000.00', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Price (£)', { exact: true })).toHaveValue('400000');
  await page.getByRole('link', { name: 'Homes', exact: true }).click();
  await page.getByRole('button', { name: 'Add property' }).click();
  await expect(page.getByLabel('Property / plot')).toHaveValue('New property');
});
