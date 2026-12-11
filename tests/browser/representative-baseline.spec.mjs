import { expect, test } from '@playwright/test';
import { calculateSpark } from '../../src/features/spark-sizing-calculator/domain/calculator.ts';
import { calculateTax } from '../../src/features/uk-tax-salary-visualiser/domain/calculator.ts';
import { readFile } from 'node:fs/promises';

test('source-derived Spark calculations match the current whiteboard', async ({ page }) => {
  const legacy = await readFile(new URL('../fixtures/spark-sizing-calculator.html', import.meta.url), 'utf8');
  await page.route('**/legacy-spark-test', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  await page.goto('http://127.0.0.1:4323/legacy-spark-test');
  const input = { nodes: 20, coresPerNode: 16, ramPerNode: 64, datasetGb: 2048, coresPerExecutor: 5, osCores: 1, osRam: 1, overheadPercent: 10, yarn: true };
  async function compare() {
    const result = calculateSpark(input);
    await expect(page.locator('#wb-s1-total-cores')).toHaveText(`${result.totalCores.toLocaleString()} vCPUs`);
    await expect(page.locator('#wb-s1-total-ram')).toHaveText(`${result.totalRam.toLocaleString()} GB`);
    await expect(page.locator('#wb-s3-raw-exec')).toHaveText(`${input.nodes} × ${result.executorsPerNode} = ${result.rawExecutors} Executors`);
    await expect(page.locator('#wb-s4-usable')).toHaveText(`${result.usableRam} GB usable`);
    await expect(page.locator('#wb-s4-over-command')).toHaveText(`${result.overhead} GB (Overhead)`);
    await expect(page.locator('#perf-partitions')).toHaveText(result.partitions.toLocaleString());
    await expect(page.locator('#perf-slots')).toHaveText(result.slots.toLocaleString());
    await expect(page.locator('#perf-waves')).toHaveText(`${result.waves} Wave${result.waves > 1 ? 's' : ''}`);
    await expect(page.locator('#terminal-code')).toContainText(`--num-executors ${result.executors}`);
  }
  await compare();
  await page.locator('#mode-raw').click(); input.yarn = false;
  await page.locator('#exec-cores-select').selectOption('4'); input.coresPerExecutor = 4;
  await compare();
  await page.locator('#os-cores-input').fill('3'); input.osCores = 3;
  await page.locator('#os-ram-input').fill('5'); input.osRam = 5;
  await compare();
});

test('source-derived salary calculation matches the current screen across regions and thresholds', async ({ page }) => {
  const legacy = await readFile(new URL('../fixtures/uk-tax-salary-visualiser.html', import.meta.url), 'utf8');
  await page.route('**/legacy-salary-test', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  await page.goto('http://127.0.0.1:4323/legacy-salary-test');
  const salary = page.locator('#root input[type="number"]').first();
  const takeHome = page.locator('#root .text-5xl.font-black').first();
  const format = value => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(value);
  for (const region of ['UK', 'SCOTLAND']) {
    await page.getByRole('button', { name: region === 'UK' ? 'UK (Standard)' : 'Scotland' }).click();
    for (const value of [0, 12570, 50000, 100000, 110000, 150000]) {
      await salary.fill(String(value));
      await expect(takeHome).toHaveText(format(calculateTax(value, region).takeHome));
    }
  }
});
