import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const legacy = await readFile(new URL('../fixtures/qr-code-generator.html', import.meta.url), 'utf8');
test('preserves QR images, shared links and download across edit and viewer modes', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/legacy-qr-test*', route => route.fulfill({ contentType: 'text/html', body: legacy }));
  const oldPage = await context.newPage();
  const newPage = await context.newPage();
  await oldPage.goto('http://127.0.0.1:4323/legacy-qr-test');
  await newPage.goto('http://127.0.0.1:4323/apps/qr-code-generator/');
  for (const input of ['https://example.com/test?a=1', 'Hello 世界 🌍']) {
    for (const page of [oldPage, newPage]) {
      await page.locator('#content').fill(input);
      await expect(page.locator('#qrCanvas')).toBeVisible();
    }
    const oldPixels = await oldPage.locator('#qrCanvas').evaluate(canvas => canvas.toDataURL('image/png'));
    await expect.poll(() => newPage.locator('#qrCanvas').evaluate(canvas => canvas.toDataURL('image/png'))).toBe(oldPixels);
    expect(new URL(newPage.url()).hash).toBe(new URL(oldPage.url()).hash);
  }
  await newPage.getByRole('button', { name: 'Open QR view' }).click();
  await expect(newPage.locator('#workspace')).toHaveClass(/viewer/);
  const download = newPage.waitForEvent('download');
  await newPage.getByRole('button', { name: 'Download PNG (optional)' }).click();
  expect((await download).suggestedFilename()).toBe('qr-code.png');
  await newPage.reload();
  await expect(newPage.locator('#workspace')).toHaveClass(/viewer/);
  await expect(newPage.locator('#qrPayload')).toHaveText('Hello 世界 🌍');
  await newPage.getByRole('button', { name: 'New QR' }).click();
  await expect(newPage.locator('#content')).toHaveValue('');
  await newPage.locator('#content').fill('x'.repeat(2201));
  await expect(newPage.locator('#error')).toContainText('too long');
  await expect(newPage.locator('#openQr')).toBeDisabled();
  await context.close();
});
