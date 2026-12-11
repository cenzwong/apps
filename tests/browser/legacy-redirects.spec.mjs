import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { renderLegacyRedirect } from '../../scripts/legacy-redirects.mjs';

const routeConfig = JSON.parse(await readFile(new URL('../../config/legacy-routes.json', import.meta.url), 'utf8'));
const registry = JSON.parse(await readFile(new URL('../../public/registry.json', import.meta.url), 'utf8'));
const metadataFor = async id => {
  const app = registry.apps.find(item => item.id === id);
  if (!app) throw new Error(`Missing registry entry for ${id}`);
  return app;
};

test('all generated legacy routes preserve query strings and fragments', async ({ page }) => {
  let redirectHtml = '';
  await page.route('https://legacy.test/**', route => route.fulfill({ contentType: 'text/html', body: redirectHtml }));
  await page.route('https://cenzwong.github.io/apps/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Redirect target reached</title>' }));

  for (const route of routeConfig.routes) {
    const metadata = await metadataFor(route.appId);
    const legacyUrl = `https://legacy.test${route.oldPath}?campaign=summer%20sale&state=${route.appId}#saved-view`;
    const destination = new URL(`${route.appId}/`, routeConfig.destinationBase);
    destination.search = `?campaign=summer%20sale&state=${route.appId}`;
    destination.hash = '#saved-view';
    redirectHtml = renderLegacyRedirect({ appId: route.appId, name: metadata.name });

    await page.goto(legacyUrl);
    await expect(page).toHaveURL(destination.href);
    await expect(page).toHaveTitle('Redirect target reached');
  }
});

test('redirect page provides a usable destination when JavaScript is disabled', async ({ browser }) => {
  const metadata = await metadataFor('google-to-apple-maps');
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const legacyUrl = 'https://legacy.test/tools/tools/google2applemap.html?maps=route#directions';
  const html = renderLegacyRedirect({ appId: 'google-to-apple-maps', name: metadata.name });

  await page.route('https://legacy.test/**', route => route.fulfill({ contentType: 'text/html', body: html }));
  await page.goto(legacyUrl);
  await expect(page.getByRole('link', { name: `Continue to ${metadata.name}` })).toHaveAttribute('href', 'https://cenzwong.github.io/apps/google-to-apple-maps/');
  await context.close();
});
