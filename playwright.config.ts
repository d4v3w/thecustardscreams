import { defineConfig, devices } from '@playwright/test';

// Set PORT when something else already answers on 3000
const port = process.env.PORT ?? '3000';
const url = `http://localhost:${port}`;

/**
 * Playwright configuration for Next.js E2E testing
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e/tests',
  
  /* Run tests in files in parallel */
  fullyParallel: true,
  
  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,
  
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  
  /* Use more workers for faster test execution */
  workers: process.env.CI ? 4 : undefined,
  
  /* Reporter to use */
  reporter: [
    ['html'],
    ['json', { outputFile: 'playwright-report/results.json' }],
    ['list']
  ],

  /* Global setup to configure cookie consent */
  globalSetup: './e2e/global-setup.ts',

  /* Shared settings for all the projects below */
  use: {
    /* Base URL to use in actions like `await page.goto('/')` */
    baseURL: url,

    /* Collect trace when retrying the failed test */
    trace: 'on-first-retry',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',

    /* Video on failure */
    video: 'retain-on-failure',

    /* Use storage state with cookie consent already set */
    storageState: 'e2e/.auth/storage.json',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Use system Chromium from Arch repos
        channel: 'chromium',
      },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    // Webkit disabled - missing system dependencies on Arch Linux
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],

  /*
   * Test the production build, which is what ships. The dev server compiles and
   * hot reloads while a page is loading, which made `networkidle` waits time out.
   */
  webServer: {
    command: `pnpm build && pnpm start -p ${port}`,
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
