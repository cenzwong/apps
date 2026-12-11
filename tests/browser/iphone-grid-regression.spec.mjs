import { expect, test } from '@playwright/test';

test('preserves the iPhone grid editor, keyboard controls, undo and JSON export', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/apps/iphone-grid-studio/');

  const widgets = page.locator('#stage .panel');
  await page.locator('#presets [data-preset="2"]').click();
  await expect(widgets).toHaveCount(4);
  const first = widgets.first();
  const initialColumn = await first.evaluate(element => getComputedStyle(element).gridColumnStart);
  await first.focus();
  await first.press('ArrowRight');
  await expect(first).not.toHaveCSS('grid-column-start', initialColumn);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(first).toHaveCSS('grid-column-start', initialColumn);

  await page.getByRole('button', { name: 'Add widget' }).click();
  await expect(widgets).toHaveCount(5);
  await page.getByLabel('Widget type').selectOption('clock');
  await expect(page.locator('#grid-widget-label')).toHaveValue('Time');
  await page.getByRole('button', { name: 'Duplicate tile' }).click();
  await expect(widgets).toHaveCount(6);
  await page.getByRole('button', { name: 'Remove tile' }).click();
  await expect(widgets).toHaveCount(5);

  await page.getByRole('button', { name: 'Export JSON' }).click();
  const parsed = JSON.parse(await page.locator('#exporttext').inputValue());
  expect(parsed.grid).toEqual({ columns: 12, rows: 6, unitSize: 0.5 });
  expect(parsed.widgets).toHaveLength(5);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#grid-preview-heading')).toBeVisible();
  await expect(page.locator('.grid-studio-stage')).toBeVisible();
  expect(await page.locator('body').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(390);
});
