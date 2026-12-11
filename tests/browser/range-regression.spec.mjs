import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const legacy = await readFile(new URL('../fixtures/range-trading-hub.html', import.meta.url), 'utf8');
test('preserves calculator results and bilingual knowledge and strategy views', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-range-test', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const original = await context.newPage(), migrated = await context.newPage();
  await original.goto('http://127.0.0.1:4323/legacy-range-test');
  await migrated.goto('http://127.0.0.1:4323/apps/range-trading-hub/');
  for (const page of [original, migrated]) {
    for (const [id, value] of [['pHigh','105'], ['pLow','95'], ['pClose','100'], ['currPrice','100'], ['ivVal','20'], ['daysVal','365'], ['balance','10000'], ['riskPerc','1'], ['entry','100'], ['stop','95']]) await page.locator(`#${id}`).fill(value);
  }
  await original.locator('button[onclick="calculatePivots()"]').click(); await migrated.getByRole('button', { name: 'Generate Levels' }).click();
  await expect(migrated.locator('#pivotDisplay')).toHaveText((await original.locator('#pivotDisplay').innerText()).replace(/\s+/g, ' ').trim(), { useInnerText: true });
  await original.locator('button[onclick="calculateExpectedMove()"]').click(); await migrated.getByRole('button', { name: 'Generate Range' }).click();
  for (const value of ['20.00', '120.00', '80.00']) await expect(migrated.locator('#moveDisplay')).toContainText(value);
  await original.locator('button[onclick="calculatePosition()"]').click(); await migrated.getByRole('button', { name: 'Calculate Position' }).click();
  await expect(migrated.locator('#positionResult')).toContainText('20.00');
  await migrated.locator('#tab-knowledge').click(); await expect(migrated.locator('#sect-knowledge')).toContainText('ADX');
  await migrated.locator('#btn-zh').click(); await expect(migrated.locator('#sect-knowledge')).toContainText('過濾趨勢');
  await migrated.locator('#tab-strategies').click(); await expect(migrated.locator('#sect-strategies')).toContainText('ADX');
  await context.close();
});
