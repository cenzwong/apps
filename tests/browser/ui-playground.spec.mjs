import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

test('demonstrates shared components and synchronizes theme and density preferences', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/apps/ui-playground/');
  await expect(page.getByRole('heading', { name: 'UI Playground' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tabs and accordion' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Metric cards, charts and tables' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Weekly energy use' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Loading' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Loading' })).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('link', { name: 'Link' })).toHaveAttribute('href', '#type-heading');
  await page.screenshot({ path: fileURLToPath(new URL('../../docs/screenshots/technical-console/ui-playground-desktop.png', import.meta.url)) });

  await page.locator('#playground-email').fill('not-an-email');
  await expect(page.locator('#playground-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#playground-email-help')).toContainText('Enter a valid email address');
  await page.locator('#playground-email').fill('');

  await page.locator('#playground-theme').selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme-resolved', 'light');
  await expect(page.locator('[data-theme-select]').first()).toHaveValue('light');
  expect(await page.evaluate(() => localStorage.getItem('cenz-apps:theme'))).toBe('light');

  await page.locator('#playground-density').selectOption('comfortable');
  await expect(page.locator('html')).toHaveAttribute('data-density', 'comfortable');
  await expect(page.locator('[data-density-select]').first()).toHaveValue('comfortable');
  expect(await page.evaluate(() => localStorage.getItem('cenz-apps:density'))).toBe('comfortable');

  await page.getByRole('tab', { name: 'Details' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Keep each tab panel labeled');
  await page.getByRole('button', { name: 'Open dialog' }).click();
  const dialog = page.getByRole('dialog', { name: 'Example dialog' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Show toast' }).click();
  await expect(page.locator('.ui-toast').filter({ hasText: 'Saved' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.locator('body').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('#playground-theme').selectOption('dark');
  await page.locator('#playground-density').selectOption('comfortable');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: fileURLToPath(new URL('../../docs/screenshots/technical-console/ui-playground-mobile.png', import.meta.url)) });
});
