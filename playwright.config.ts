import { defineConfig, devices } from '@playwright/test'

const defaultBaseURL = 'http://127.0.0.1:5201'
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? defaultBaseURL
const parsedBaseURL = new URL(baseURL)
const localHosts = new Set(['127.0.0.1', 'localhost', '::1'])

if (!localHosts.has(parsedBaseURL.hostname)) {
  throw new Error('Playwright is restricted to loopback URLs. Configure an approved isolated test environment before using a remote base URL.')
}

const startsLocalServer = process.env.PLAYWRIGHT_BASE_URL === undefined

export default defineConfig({
  testDir: './e2e',
  testIgnore: ['e2e/auth/**'],
  outputDir: './test-results',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/e2e-results.json' }],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    colorScheme: 'dark',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  ...(startsLocalServer ? {
    webServer: {
      command: 'npm run dev:web -- --host 127.0.0.1 --port 5201 --strictPort',
      url: defaultBaseURL,
      timeout: 60_000,
      reuseExistingServer: false,
      env: {
        VITE_DATA_MODE: 'demo',
        VITE_SUPABASE_URL: '',
        VITE_SUPABASE_PUBLISHABLE_KEY: '',
      },
    },
  } : {}),
})
