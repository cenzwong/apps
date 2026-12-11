import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('../../public/registry.json', import.meta.url), 'utf8'));

test('mounts every migrated application inside the shared console', async ({ page }) => {
  for (const app of registry.apps) {
    const response = await page.goto(app.url);
    expect(response?.status(), `${app.id} route`).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('data-cenz-app', app.id);
    await expect(page.getByRole('link', { name: 'Apps', exact: true })).toHaveAttribute('href', '/apps/');
    await expect(page.locator('#feature-root')).not.toContainText('Loading application');
    await expect(page.locator('#feature-root')).not.toBeEmpty();
  }
});
