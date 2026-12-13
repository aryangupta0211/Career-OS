import { test, expect } from './fixtures/isolated-test'
import { registeredRoutes, unregisteredPaths } from './routes'

function routeSlug(path: string) {
  return path.replace(/[^a-z0-9]+/gi, '-') || 'home'
}

for (const route of registeredRoutes) {
  test(`route loads: ${route.label} (${route.path})`, async ({ page }, testInfo) => {
    const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)

    if (route.path === '/auth') {
      await expect(page).toHaveURL(/\/auth\/login$/)
    }

    const heading = page.getByRole('heading', { level: 1 }).first()
    await expect(heading).toBeVisible()
    await expect(heading).toHaveText(route.heading)

    if (route.access === 'demo-workspace') {
      await expect(page.getByText('Demo workspace', { exact: true }).first()).toBeVisible()
    }

    await testInfo.attach(`route-${routeSlug(route.path)}.png`, {
      body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
      contentType: 'image/png',
    })
  })
}

for (const path of unregisteredPaths) {
  test(`unregistered path is presented as not found: ${path}`, async ({ page }, testInfo) => {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await testInfo.attach(`fallback-${routeSlug(path)}.png`, {
      body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
      contentType: 'image/png',
    })
  })
}

