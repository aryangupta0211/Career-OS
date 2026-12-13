import { test, expect } from '../fixtures/isolated-test'
import { registeredRoutes } from '../routes'

test('collect visible interactive controls across registered routes', async ({ page }, testInfo) => {
  test.setTimeout(60_000)
  const inventory: Array<{
    route: string
    title: string
    controls: Array<{
      tag: string
      role: string
      name: string
      type: string
      href: string
      className: string
      disabled: boolean
      required: boolean
    }>
  }> = []

  for (const route of registeredRoutes) {
    await page.goto(route.path, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1').first()).toBeVisible()
    const controls = await page.locator('button, a[href], input, select, textarea, [role="tab"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="button"]').evaluateAll((elements) =>
      elements.filter((element) => {
        const style = getComputedStyle(element)
        return element.getClientRects().length > 0 && style.visibility !== 'hidden' && style.display !== 'none'
      }).map((element) => {
        const htmlElement = element as HTMLElement
        const input = element as HTMLInputElement
        const labelledBy = element.getAttribute('aria-labelledby')
          ?.split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
          .join(' ')
        const labelText = 'labels' in element
          ? Array.from((element as HTMLInputElement).labels ?? []).map((label) => label.textContent?.trim() ?? '').join(' ')
          : ''
        const contentLabel = htmlElement.innerText?.trim()
          || element.querySelector('svg[aria-label]')?.getAttribute('aria-label')
          || element.querySelector('svg title')?.textContent?.trim()
          || ''
        return {
          tag: element.tagName.toLowerCase(),
          role: element.getAttribute('role') ?? '',
          name: element.getAttribute('aria-label') || labelledBy || labelText || contentLabel || element.getAttribute('title') || input.placeholder || '',
          type: element.getAttribute('type') ?? '',
          href: element instanceof HTMLAnchorElement ? `${element.pathname}${element.hash}` : '',
          className: typeof element.className === 'string' ? element.className : '',
          disabled: 'disabled' in input ? input.disabled : false,
          required: 'required' in input ? input.required : false,
        }
      }))
    inventory.push({
      route: route.path,
      title: await page.title(),
      controls,
    })
  }

  const unnamed = inventory.flatMap((entry) => entry.controls
    .filter((control) => ['button', 'a', 'input', 'select', 'textarea'].includes(control.tag) && !control.name.trim())
    .map((control) => `${entry.route}: <${control.tag}> class="${control.className}" type="${control.type}"`))
  await testInfo.attach('interaction-inventory.json', {
    body: Buffer.from(JSON.stringify({ routeCount: inventory.length, inventory, unnamedControls: unnamed }, null, 2)),
    contentType: 'application/json',
  })
  expect(unnamed, 'Visible native controls missing an accessible-name source').toEqual([])
})

