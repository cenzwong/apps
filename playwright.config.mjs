import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4323',
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'pnpm exec astro preview --host 127.0.0.1 --port 4323 --strictPort',
    url: 'http://127.0.0.1:4323/apps/',
    reuseExistingServer: false,
    timeout: 60_000
  }
});
