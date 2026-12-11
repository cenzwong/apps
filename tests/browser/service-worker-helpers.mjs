import { expect } from '@playwright/test';

export async function waitForGpsServiceWorker(page, registrationWarnings = []) {
  const inspect = () => page.evaluate(async () => {
    const supported = 'serviceWorker' in navigator;
    const scope = new URL('./', location.href).pathname;
    if (!supported) return { supported, scope, registrationScope: null, workerState: null, controllerState: null, scriptURL: null };
    const registrations = await navigator.serviceWorker.getRegistrations();
    const registration = registrations.find(item => item.scope === new URL(scope, location.origin).href);
    return {
      supported,
      scope,
      registrationScope: registration?.scope ?? null,
      workerState: registration?.active?.state ?? registration?.installing?.state ?? registration?.waiting?.state ?? null,
      controllerState: navigator.serviceWorker.controller?.state ?? null,
      scriptURL: registration?.active?.scriptURL ?? registration?.installing?.scriptURL ?? registration?.waiting?.scriptURL ?? null
    };
  });

  try {
    await expect.poll(async () => (await inspect()).workerState, { timeout: 15_000 }).toBe('activated');
    await expect.poll(async () => (await inspect()).controllerState, { timeout: 15_000 }).toBe('activated');
  } catch (error) {
    const diagnostics = await inspect().catch(inspectionError => ({ error: String(inspectionError) }));
    throw new Error(`${error.message}\nGPS service worker diagnostics: ${JSON.stringify(diagnostics)}\nRegistration warnings: ${registrationWarnings.join(' | ') || 'none'}`);
  }
}
