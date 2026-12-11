import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const legacy = await readFile(new URL('../fixtures/petrol-station-optimizer.html', import.meta.url), 'utf8');
test('matches the original station comparison and shared scenario', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-station-test*', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const original = await context.newPage(), migrated = await context.newPage();
  await original.goto('http://127.0.0.1:4323/legacy-station-test');
  await migrated.goto('http://127.0.0.1:4323/apps/petrol-station-optimizer/');
  const output = ['verdictTitle', 'priceDifference', 'detourCost', 'breakEvenSpend', 'maxDistance'];
  async function compare() { for (const id of output) await expect(migrated.locator(`#${id}`)).toHaveText(await original.locator(`#${id}`).innerText()); }
  await expect(migrated.locator('#distance')).toBeVisible(); await compare();
  for (const page of [original, migrated]) { await page.locator('#distance').fill('20'); await page.locator('#spend').fill('75'); }
  await compare();
  for (const page of [original, migrated]) await page.locator('#priceB').fill('145');
  await compare();
  const hash = '#pa=155&pb=140&mpg=45&d=8&s=70';
  await original.goto(`http://127.0.0.1:4323/legacy-station-test${hash}`); await original.reload();
  await migrated.goto(`http://127.0.0.1:4323/apps/petrol-station-optimizer/${hash}`);
  await expect(migrated.locator('#distance')).toHaveValue('8'); await compare();
  const chart = migrated.locator('#chart');
  await chart.click({ position: { x: 150, y: 80 } });
  await expect(migrated.locator('#distance')).not.toHaveValue('8');
  await expect(migrated).toHaveURL(/#pa=/);
  await context.close();
});
