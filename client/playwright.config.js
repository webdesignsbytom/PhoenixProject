import { defineConfig, devices } from '@playwright/test';

// E2E against the built site (run `npm run build` first). E2E_PORT picks another
// port when 4173 is taken: an existing server there would be tested instead.
const port = Number(process.env.E2E_PORT) || 4173;
const origin = `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: origin,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run preview -- --port ${port}`,
    url: origin,
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
