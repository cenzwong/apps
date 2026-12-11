import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/google-to-apple-maps.html', import.meta.url), 'utf8');
const inputs = [
  'https://www.google.com/maps/place/Central+London/data=!3d51.501!4d-0.141',
  'https://www.google.com/maps/@51.5,-0.1,12z',
  'https://www.google.com/maps?q=Central+London',
  'https://www.google.com/maps/place/Tokyo%20Station'
];

test('matches original links for the supported location formats', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-maps-test*', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const original = await context.newPage();
  const migrated = await context.newPage();
  await original.goto('http://127.0.0.1:4323/legacy-maps-test');
  await migrated.goto('http://127.0.0.1:4323/apps/google-to-apple-maps/');
  for (const input of inputs) {
    for (const page of [original, migrated]) {
      await page.locator('#googleLink').fill(input);
      await page.getByRole('button', { name: 'Convert', exact: true }).click();
    }
    await expect(migrated.locator('#result a')).toHaveAttribute('href', await original.locator('#result a').getAttribute('href'));
  }
  await migrated.locator('#googleLink').fill('not a URL');
  await migrated.getByRole('button', { name: 'Convert', exact: true }).click();
  await expect(migrated.locator('#result')).not.toBeEmpty();
  await context.close();
});

test('preserves UI, plain-output, redirect and help modes', async ({ page }) => {
  const query = encodeURIComponent('https://www.google.com/maps?q=Central+London');
  const expected = 'https://maps.apple.com/?q=Central%20London';
  await page.goto(`/apps/google-to-apple-maps/?q=${query}&mode=ui`);
  await expect(page.locator('#result a')).toHaveAttribute('href', expected);
  await page.goto(`/apps/google-to-apple-maps/?q=${query}&mode=api`);
  await expect(page.locator('body')).toHaveText(expected);
  await page.route('https://maps.apple.com/**', route => route.fulfill({ contentType: 'text/html', body: 'Apple Maps destination' }));
  await page.goto(`/apps/google-to-apple-maps/?q=${query}&mode=redirect`);
  await expect(page).toHaveURL(expected);
  await page.goto('/apps/google-to-apple-maps/?help');
  await expect(page.getByRole('heading', { name: 'Help', exact: true })).toBeVisible();
});
