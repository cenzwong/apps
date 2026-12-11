import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/wheel-of-names.html', import.meta.url), 'utf8');

test('preserves URL state, winner selection, removal and history', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => { Math.random = () => 0.2; });
  await context.route('**/legacy-wheel-test*', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  await context.route('https://cdn.tailwindcss.com/**', route => route.abort());
  await context.route('https://fonts.googleapis.com/**', route => route.abort());
  await context.route('https://fonts.gstatic.com/**', route => route.abort());
  const original = await context.newPage();
  const migrated = await context.newPage();
  await original.goto('/legacy-wheel-test?names=Alpha%7CBeta&time=0&remove=1');
  await migrated.goto('/apps/wheel-of-names/?names=Alpha%7CBeta&time=0&remove=1');

  for (const page of [original, migrated]) {
    await expect(page.locator('#namesTextarea')).toHaveValue('Alpha\nBeta');
    await expect(page.locator('#speedSlider')).toHaveValue('0');
    await expect(page.locator('#chkRemoveOnWin')).toBeChecked();
    await page.getByRole('button', { name: 'Spin the wheel' }).last().click();
    await expect(page.locator('#winnerModal')).toBeVisible();
    await expect(page.locator('#winnerDisplay')).toHaveText('Alpha');
  }

  await expect(migrated.locator('#namesTextarea')).toHaveValue('Beta');
  await expect(migrated.locator('#nameCountBadge')).toContainText('1');
  await expect(migrated.locator('#historyList')).toContainText('Alpha');
  await expect.poll(() => new URL(migrated.url()).searchParams.get('names')).toBe('Beta');
  await expect.poll(() => new URL(migrated.url()).searchParams.get('remove')).toBe('1');
  await context.close();
});

test('keeps editing, presets, and the sample list available in the shared interface', async ({ page }) => {
  await page.goto('/apps/wheel-of-names/?names=First%2CSecond&time=1.5');
  await expect(page.locator('#namesTextarea')).toHaveValue('First\nSecond');
  await expect(page.locator('#speedValueBadge')).toHaveText('1.5s');
  await page.locator('button[data-time="3"]').click();
  await expect(page.locator('#speedValueBadge')).toHaveText('3s');
  await page.locator('#btnSampleNames').click();
  await expect(page.locator('#nameCountBadge')).toHaveText('8 names');
  await page.locator('#btnSortAZ').click();
  await expect(page.locator('#namesTextarea')).toHaveValue('Alexander\nAva\nEmma\nLiam\nLucas\nNoah\nOlivia\nSophia');
});
