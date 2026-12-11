import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/spark-sizing-calculator.html', import.meta.url), 'utf8');
test('matches the original sizing and command for representative settings', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-spark-compare', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const oldPage = await context.newPage(); const newPage = await context.newPage();
  await oldPage.goto('http://127.0.0.1:4323/legacy-spark-compare');
  await newPage.goto('http://127.0.0.1:4323/apps/spark-sizing-calculator/');
  const outputs = ['wb-s1-total-cores', 'wb-s1-total-ram', 'wb-s3-raw-exec', 'wb-s4-usable', 'wb-s4-over-command', 'perf-partitions', 'perf-slots', 'perf-waves'];
  async function compare() {
    for (const id of outputs) await expect(newPage.locator(`#${id}`)).toHaveText(await oldPage.locator(`#${id}`).innerText());
    await expect(newPage.locator('#terminal-code')).toHaveText(await oldPage.locator('#terminal-code').innerText());
  }
  await expect(newPage.locator('#nodes-range')).toBeVisible();
  await compare();
  for (const page of [oldPage, newPage]) {
    await page.locator('#mode-raw').click();
    await page.locator('#exec-cores-select').selectOption('4');
    await page.locator('#os-cores-input').fill('3');
    await page.locator('#os-ram-input').fill('5');
  }
  await compare();
  await newPage.locator('#tab-btn-visualizer').click();
  await expect(newPage.locator('#tab-visualizer')).toBeVisible();
  await expect(newPage.locator('#tab-visualizer')).toContainText('Executor #1');
  await newPage.locator('#tab-btn-terminal').click();
  await expect(newPage.locator('#tab-terminal')).toBeVisible();
  await context.close();
});
