import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const legacy = await readFile(new URL('../fixtures/ev-petrol-price-converter.html', import.meta.url), 'utf8');

test('matches legacy costs, conversions and share-link state', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' });
  await context.route('**/legacy-ev-test*', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const original = await context.newPage(), migrated = await context.newPage();
  await original.goto('http://127.0.0.1:4323/legacy-ev-test');
  await migrated.goto('http://127.0.0.1:4323/apps/ev-petrol-price-converter/');
  const outputs = ['resSaving', 'resEvYear', 'resIceYear', 'savingsSubtext', 'equivFuel', 'equivElec'];
  async function compare() { for (const id of outputs) await expect(migrated.locator(`#${id}`)).toHaveText(await original.locator(`#${id}`).innerText()); }
  await expect(migrated.locator('#distance')).toBeVisible(); await compare();
  for (const page of [original, migrated]) {
    await page.locator('#distance').fill('24000'); await page.locator('#evEfficiencyKwh').fill('20');
    await page.locator('#gallonType').selectOption('US'); await page.locator('#fuelL100').fill('8');
    await page.locator('#elecPrice').fill('0.5'); await page.locator('#currency').selectOption('$');
  }
  await compare();
  for (const id of ['evEfficiencyMi', 'fuelMpg']) await expect(migrated.locator(`#${id}`)).toHaveValue(await original.locator(`#${id}`).inputValue());
  const params = '?distance=12345&currency=%C2%A3&evEffMi=4&fuelMpg=50&gallonType=UK';
  await original.goto(`http://127.0.0.1:4323/legacy-ev-test${params}`);
  await migrated.goto(`http://127.0.0.1:4323/apps/ev-petrol-price-converter/${params}`);
  await expect(migrated.locator('#distance')).toHaveValue('12345'); await compare();
  const oldState = Buffer.from(JSON.stringify({ distance: '4321', evEffMi: '4.2', fuelMpg: '40' })).toString('base64');
  await migrated.goto(`http://127.0.0.1:4323/apps/ev-petrol-price-converter/?s=${encodeURIComponent(oldState)}`);
  await expect(migrated.locator('#distance')).toHaveValue('4321');
  await expect(migrated.locator('table tbody tr')).toHaveCount(8);
  await context.close();
});
