import { test, expect } from '../fixtures/isolated-test'

const viewports = [
  { width: 1920, height: 1080, label: 'desktop-1920x1080' },
  { width: 1440, height: 900, label: 'laptop-1440x900' },
  { width: 1366, height: 768, label: 'laptop-1366x768' },
  { width: 1024, height: 768, label: 'tablet-1024x768' },
  { width: 768, height: 1024, label: 'tablet-768x1024' },
  { width: 430, height: 932, label: 'mobile-430x932' },
  { width: 390, height: 844, label: 'mobile-390x844' },
  { width: 375, height: 812, label: 'mobile-375x812' },
]

const routes = [
  '/',
  '/auth/login',
  '/dashboard',
  '/applications',
  '/companies',
  '/contacts',
  '/tasks',
  '/calendar',
  '/planner',
  '/vault',
  '/settings',
  '/profile',
  '/design-system',
]
const screenshotRoutes = new Set(['/', '/dashboard', '/applications', '/calendar'])

for (const viewport of viewports) {
  test(`responsive layout audit: ${viewport.label}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    const measurements: Array<{
      path: string
      width: number
      documentWidth: number
      bodyWidth: number
      height: number
      overflowElements: Array<{ tag: string; className: string; right: number; width: number }>
    }> = []
    const overflow: string[] = []

    for (const path of routes) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('h1').first()).toBeVisible()
      const size = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        height: document.documentElement.scrollHeight,
        overflowElements: [...document.body.querySelectorAll<HTMLElement>('*')]
          .map((element) => {
            const rect = element.getBoundingClientRect()
            return {
              tag: element.tagName.toLowerCase(),
              className: typeof element.className === 'string' ? element.className : '',
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            }
          })
          .filter((element) => element.right > window.innerWidth + 1)
          .slice(0, 12),
      }))
      measurements.push({ path, ...size })
      if (size.documentWidth > size.width + 1 || size.bodyWidth > size.width + 1) {
        overflow.push(
          `${path}: viewport ${size.width}px, document ${size.documentWidth}px, body ${size.bodyWidth}px; elements ${JSON.stringify(size.overflowElements)}`,
        )
      }

      if (screenshotRoutes.has(path)) {
        await testInfo.attach(`${viewport.label}-${path.replace(/\W+/g, '-') || 'home'}.png`, {
          body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
          contentType: 'image/png',
        })
      }
    }

    await testInfo.attach(`${viewport.label}-layout.json`, {
      body: Buffer.from(JSON.stringify({ viewport, measurements, overflow }, null, 2)),
      contentType: 'application/json',
    })
    expect(overflow, `Horizontal overflow at ${viewport.label}`).toEqual([])
  })
}

