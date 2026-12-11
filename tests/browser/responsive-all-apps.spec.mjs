import { expect, test } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('../../public/registry.json', import.meta.url), 'utf8'));
const widths = [320, 375, 390, 768, 1024, 1440, 1920];
const captures = new URL('../../docs/screenshots/technical-console/all-apps/', import.meta.url);
await mkdir(captures, { recursive: true });

test('checks every app at handoff widths and captures desktop and mobile', async ({ page }) => {
  for (const app of registry.apps) {
    const response = await page.goto(app.url, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `${app.id} direct route`).toBe(200);
    await expect(page.locator('#feature-root')).toHaveJSProperty('childElementCount', 1);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve(true))));
      const metrics = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
      expect(metrics.content, `${app.id} horizontal overflow at ${width}px`).toBeLessThanOrEqual(metrics.viewport);
    }
    await page.locator('#feature-root img').evaluateAll(images => Promise.all(images.map(image => {
      image.loading = 'eager';
      return image.decode();
    })));
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: new URL(`${app.id}-desktop.png`, captures).pathname, fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: new URL(`${app.id}-mobile.png`, captures).pathname, fullPage: true });
  }
});
