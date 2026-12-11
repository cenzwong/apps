import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/spread-betting-risk-advisor.html', import.meta.url), 'utf8');
const chartStub = `
  window.__latestChart = null;
  window.Chart = class Chart {
    constructor(context, config) { this.context = context; this.config = config; window.__latestChart = this; }
    destroy() {}
  };
`;

test('matches the source statistics and payoff series for all three strategies', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => { Math.random = () => 0.5; });
  await context.route('**/legacy-risk-test*', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  await context.route('**/chart.js*', route => route.fulfill({ contentType: 'application/javascript', body: chartStub }));
  await context.route('https://cdn.tailwindcss.com', route => route.abort());
  const original = await context.newPage();
  const migrated = await context.newPage();
  await original.goto('/legacy-risk-test');
  await migrated.goto('/apps/spread-betting-risk-advisor/');

  for (const page of [original, migrated]) {
    for (const [id, value] of [
      ['currentPrice', '142.5'], ['entryPrice', '150'], ['strikePrice', '145'],
      ['premium', '6.5'], ['betSize', '12']
    ]) await page.locator(`#${id}`).fill(value);
  }

  for (const strategy of ['none', 'gslo', 'spread']) {
    await original.locator('#strategyType').selectOption(strategy);
    await migrated.locator('#strategyType').selectOption(strategy);
    if (strategy === 'gslo') {
      await original.locator('#gsloLevel').fill('132');
      await migrated.locator('#gsloLevel').fill('132');
    }
    if (strategy === 'spread') {
      await original.locator('#longStrike').fill('130');
      await original.locator('#longPremium').fill('2.5');
      await migrated.locator('#longStrike').fill('130');
      await migrated.locator('#longPremium').fill('2.5');
    }
    for (const id of ['statLivePL', 'statMaxProfit', 'statMaxLoss', 'statBreakeven', 'probText']) {
      await expect(migrated.locator(`#${id}`)).toHaveText(await original.locator(`#${id}`).innerText());
    }

    const originalProfits = await original.evaluate(() => window.__latestChart.config.data.datasets[0].data);
    const migratedProfits = await migrated.locator('#payoffDataTable tbody tr').evaluateAll(rows => rows.map(row => Number(row.getAttribute('data-pl'))));
    expect(migratedProfits).toHaveLength(originalProfits.length);
    migratedProfits.forEach((value, index) => { expect(value).toBeCloseTo(originalProfits[index], 7); });
  }

  await migrated.locator('#strategyType').selectOption('gslo');
  await expect(migrated.locator('#gsloInput')).toBeVisible();
  await expect(migrated.locator('#nakedNote')).toHaveCount(0);
  const before = await migrated.locator('#statLivePL').innerText();
  await migrated.locator('#currentPriceSlider').focus();
  await migrated.locator('#currentPriceSlider').press('ArrowLeft');
  await expect(migrated.locator('#currentPrice')).not.toHaveValue('142.5');
  await expect(migrated.locator('#statLivePL')).not.toHaveText(before);
  await context.close();
});
