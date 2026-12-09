import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './testing',
  testMatch: '**/*.e2e.ts',
  outputDir: '../../test-results/design-lab',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: 0,
  workers: 2,
  timeout: 45000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4400',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'nx run design-lab:serve',
    url: 'http://127.0.0.1:4400',
    reuseExistingServer: !process.env['CI'],
    timeout: 120000,
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1080 },
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['iPhone 13'],
        defaultBrowserType: 'chromium',
        deviceScaleFactor: 1,
      },
    },
    {
      name: 'firefox',
      grep: /renders responsive|scroll regions|Solaris select keyboard/,
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1440, height: 1080 },
      },
    },
    {
      name: 'webkit',
      grep: /renders responsive|scroll regions|Solaris select keyboard/,
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1440, height: 1080 },
      },
    },
  ],
});
