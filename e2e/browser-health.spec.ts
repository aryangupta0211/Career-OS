import { test, expect } from './fixtures/isolated-test'

test('core routes have no browser exceptions or unexpected local HTTP errors', async ({ page, browserDiagnostics }, testInfo) => {
  const routes = ['/', '/auth/login', '/dashboard', '/applications', '/companies', '/contacts', '/tasks', '/calendar', '/planner', '/vault', '/settings', '/profile']

  for (const route of routes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1').first()).toBeVisible()
  }

  await testInfo.attach('core-browser-health.json', {
    body: Buffer.from(JSON.stringify(browserDiagnostics, null, 2)),
    contentType: 'application/json',
  })
  expect(browserDiagnostics.pageErrors).toEqual([])
  expect(browserDiagnostics.consoleErrors.filter((message) => message !== 'Failed to load resource: net::ERR_FAILED')).toEqual([])
  expect(browserDiagnostics.httpErrors).toEqual([])
})
