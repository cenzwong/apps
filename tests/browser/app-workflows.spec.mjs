import { expect, test } from '@playwright/test';

test('keeps a primary workflow usable in every themed app', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.goto('/apps/eurostay/');
  const hotelCards = page.locator('#brandGrid .hotel-card');
  await expect(hotelCards).toHaveCount(12);
  await page.getByRole('button', { name: 'High-Tech' }).click();
  await expect(hotelCards).not.toHaveCount(12);

  await page.goto('/apps/ev-petrol-price-converter/');
  const annualSavings = page.locator('#resSaving');
  const previousSavings = await annualSavings.innerText();
  await page.locator('#distance').fill('24000');
  await expect(annualSavings).not.toHaveText(previousSavings);

  await page.goto('/apps/evergrate/');
  await page.locator('a[href="#recipes"]').first().click();
  await expect(page).toHaveURL(/#recipes$/);
  await expect(page.locator('#recipes h2')).toBeVisible();

  await page.goto('/apps/fuel-economy-converter/');
  await page.locator('#l100').fill('6.2');
  await expect.poll(() => page.locator('#mpguk').inputValue()).not.toBe('');
  expect(Number(await page.locator('#mpguk').inputValue())).toBeGreaterThan(0);

  await page.goto('/apps/fuel-trip-cost-calculator/');
  await page.locator('#distance').fill('500');
  await page.locator('#economyValue').fill('7.0');
  await page.locator('#priceValue').fill('1.75');
  await expect.poll(() => page.locator('#fuelLitres').innerText()).not.toBe('–');
  expect(Number(await page.locator('#fuelLitres').innerText())).toBeGreaterThan(0);
  await expect(page.locator('#totalCost')).not.toHaveText('–');

  await page.goto('/apps/google-to-apple-maps/');
  await page.locator('#googleLink').fill('https://www.google.com/maps?q=Central+London');
  await page.getByRole('button', { name: 'Convert' }).click();
  await expect(page.locator('#result')).toContainText('maps.apple.com');

  await page.goto('/apps/gps-speedometer/');
  await page.getByRole('button', { name: 'Demo / Simulation Mode' }).click();
  await expect(page.locator('#dashboard-screen')).toBeVisible();

  await page.goto('/apps/iphone-grid-studio/');
  await page.locator('#presets [data-preset="2"]').click();
  const widgets = page.locator('#stage .panel');
  const widgetCount = await widgets.count();
  await page.locator('[data-action="add"]').click();
  await expect(widgets).toHaveCount(widgetCount + 1);

  await page.goto('/apps/laksa-universe/');
  await page.locator('#search').fill('no-laksa-match');
  await expect(page.locator('#countLabel')).toContainText('0 /');

  await page.goto('/apps/optionflow/');
  await page.locator('#nav-strategies').click();
  await expect(page.locator('#edu-content h1')).toContainText('Strategy Guide');

  await page.goto('/apps/petrol-station-optimizer/');
  await page.locator('#distance').fill('20');
  await expect(page.locator('#priceDifference')).toContainText('cheaper at B');
  await expect(page.locator('#chart')).toBeVisible();

  await page.goto('/apps/qr-code-generator/');
  await page.locator('#content').fill('https://example.com/cenz-apps');
  await expect(page.locator('#qrCanvas')).toBeVisible();
  await page.locator('#openQr').click();
  await expect(page.locator('#workspace')).toHaveClass(/viewer/);

  await page.goto('/apps/range-trading-hub/');
  await page.locator('#pHigh').fill('105');
  await page.locator('#pLow').fill('95');
  await page.locator('#pClose').fill('100');
  await page.locator('button[onclick="calculatePivots()"]').click();
  await expect(page.locator('#pivotDisplay')).toBeVisible();
  await expect(page.locator('#pivotDisplay')).not.toBeEmpty();

  await page.goto('/apps/spark-sizing-calculator/');
  await page.locator('#tab-btn-terminal').click();
  await expect(page.locator('#tab-terminal')).toBeVisible();

  await page.goto('/apps/spread-betting-risk-advisor/');
  const maxLoss = page.locator('#statMaxLoss');
  const previousMaxLoss = await maxLoss.innerText();
  await page.locator('#betSize').fill('20');
  await expect(maxLoss).not.toHaveText(previousMaxLoss);

  await page.goto('/apps/uk-tax-salary-visualiser/');
  await page.locator('#root input[type="number"]').first().fill('50000');
  await expect(page.locator('#root .text-5xl.font-black').first()).toHaveText('£39,520');

  await page.goto('/apps/wheel-of-names/');
  await page.locator('#namesTextarea').fill('Alpha\nBeta');
  await expect(page.locator('#nameCountBadge')).toContainText('2');
  await page.locator('#speedSlider').evaluate(element => {
    element.value = '0';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.getByRole('button', { name: 'Spin the wheel' }).click();
  await expect(page.locator('#winnerModal')).toBeVisible({ timeout: 5000 });
});
