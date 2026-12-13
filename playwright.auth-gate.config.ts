import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5202'

export default defineConfig({
  testDir: './e2e/auth',
  outputDir: './test-results/auth-gate',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/auth-gate-results.json' }],
    ['html', { outputFolder: 'playwright-report/auth-gate', open: 'never' }],
  ],
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev:web -- --host 127.0.0.1 --port 5202 --strictPort',
    url: baseURL,
    timeout: 60_000,
    reuseExistingServer: false,
    env: {
      VITE_DATA_MODE: 'api',
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_PUBLISHABLE_KEY: '',
    },
  },
})
