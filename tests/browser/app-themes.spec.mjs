import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('../../public/registry.json', import.meta.url), 'utf8'));

test('applies the catalogue palette to every independent app route', async ({ page }) => {
  for (const app of registry.apps) {
    for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      const response = await page.goto(app.url, { waitUntil: 'domcontentloaded' });
      expect(response.status(), `${app.id} at ${viewport.width}px`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-cenz-app', app.id);
      await expect(page.locator('link[data-cenz-theme-stylesheet]')).toHaveAttribute('href', './cenz-apps-theme.css');
      const themeResponse = await page.request.get(`${app.url}cenz-apps-theme.css`);
      expect(themeResponse.status(), `${app.id} package-local stylesheet`).toBe(200);
      const presentation = await page.evaluate(() => ({
        background: getComputedStyle(document.body).backgroundColor,
        text: getComputedStyle(document.body).color,
        viewportWidth: document.documentElement.clientWidth,
        contentWidth: document.documentElement.scrollWidth,
        overflowing: [...document.querySelectorAll('body *')]
          .map(element => ({
            tag: element.tagName.toLowerCase(),
            id: element.id,
            className: typeof element.className === 'string' ? element.className : '',
            right: Math.round(element.getBoundingClientRect().right)
          }))
          .filter(element => element.right > document.documentElement.clientWidth + 1)
          .slice(0, 6)
      }));
      expect(presentation.background, `${app.id} page background`).toBe('rgb(255, 255, 255)');
      expect(presentation.text, `${app.id} page text`).toBe('rgb(24, 26, 35)');
      expect(presentation.contentWidth, `${app.id} horizontal overflow at ${viewport.width}px: ${JSON.stringify(presentation.overflowing)}`).toBeLessThanOrEqual(presentation.viewportWidth);
      if (viewport.width === 1280) {
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(() => ({
          visible: document.activeElement !== document.body && document.activeElement.matches(':focus-visible'),
          outlineWidth: getComputedStyle(document.activeElement).outlineWidth
        }));
        expect(focus.visible, `${app.id} keyboard focus visibility`).toBe(true);
        expect(focus.outlineWidth, `${app.id} focus ring width`).toBe('3px');
      }
    }
  }
});
