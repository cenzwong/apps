import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/uk-tax-salary-visualiser.html', import.meta.url), 'utf8');
test('matches original salary results for both regions and periods', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-salary-compare', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const original = await context.newPage(); const migrated = await context.newPage();
  await original.goto('http://127.0.0.1:4323/legacy-salary-compare');
  await migrated.goto('http://127.0.0.1:4323/apps/uk-tax-salary-visualiser/');
  for (const region of ['UK (Standard)', 'Scotland']) {
    for (const page of [original, migrated]) await page.getByRole('button', { name: region }).click();
    for (const salary of ['0', '12570', '50000', '100000', '110000', '150000']) {
      for (const page of [original, migrated]) await page.locator('#root input[type="number"]').first().fill(salary);
      await expect(migrated.locator('#root .text-5xl.font-black').first()).toHaveText(await original.locator('#root .text-5xl.font-black').first().innerText());
    }
    for (const page of [original, migrated]) await page.getByRole('button', { name: 'monthly', exact: true }).click();
    await expect(migrated.locator('#root .text-5xl.font-black').first()).toHaveText(await original.locator('#root .text-5xl.font-black').first().innerText());
    for (const page of [original, migrated]) await page.getByRole('button', { name: 'annual', exact: true }).click();
  }
  await migrated.getByRole('slider', { name: 'Select salary on effective tax ratio chart' }).focus();
  await migrated.keyboard.press('ArrowRight');
  await expect(migrated.locator('#salary')).toHaveValue('152500');
  await context.close();
});
