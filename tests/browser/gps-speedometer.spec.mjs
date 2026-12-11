import { test, expect } from '@playwright/test';

test('GPS Speedometer runs simulation, trip controls, persistent settings and narrow layout', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/apps/gps-speedometer/?demo=true');
  await expect(page.getByText('GPS · Demo Mode')).toBeVisible();
  await expect(page.getByText('Simulation', { exact: true })).toBeVisible({ timeout: 3000 });
  await page.getByRole('button', { name: 'Start Trip' }).click();
  await expect(page.getByRole('button', { name: 'Stop Trip' })).toBeVisible();
  await expect(page.getByText(/0\.0\d km/)).toBeVisible({ timeout: 3000 });
  const settings = page.locator('.gps-settings');
  await page.locator('.gps-toolbar').getByRole('button', { name: 'Settings' }).click();
  await expect(settings).toBeVisible();
  await settings.getByLabel('Speed Unit').selectOption('mph');
  await expect(page.getByRole('button', { name: 'Toggle Speed Units' })).toHaveText('MPH');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('gps_speedometer_settings_v1') ?? '{}').unit)).toBe('mph');
  await page.getByRole('button', { name: 'Close settings' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByText('00:00:00')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Apps', exact: true })).toBeVisible();
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', /gps-speedometer\/manifest\.json/);
  await page.screenshot({ path: 'docs/screenshots/technical-console/gps-speedometer-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
  await page.screenshot({ path: 'docs/screenshots/technical-console/gps-speedometer-mobile.png', fullPage: true });
  await page.goto('/apps/gps-speedometer/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
  });
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('.gps-start')).toBeVisible();
  await page.context().setOffline(false);
});
