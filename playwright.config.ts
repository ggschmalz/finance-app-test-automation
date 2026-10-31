import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Finance App E2E Automation
 * Optimized for Self-Healing with rich telemetry (traces, screenshots, HTML/JSON reports)
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // Run sequentially for predictable self-healing and database state
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 0 : 0, // 0 retries so failure triggers the self-healing workflow
  workers: 1,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'playwright-report/test-results.json' }],
    ['list']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://monetizai.app.br',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  /* Configure local web server if required */
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:5173',
  //   reuseExistingServer: !process.env.CI,
  // },
});
