import { test, expect } from './fixtures/isolated-test'

test('sidebar navigation, collapse preference, profile menu, and keyboard search work in demo mode', async ({ page }) => {
  await page.goto('/dashboard')

  const primaryNav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(primaryNav.getByRole('link', { name: 'Applications' })).toBeVisible()
  await primaryNav.getByRole('link', { name: 'Applications' }).click()
  await expect(page).toHaveURL(/\/applications$/)

  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
  await page.reload()
  await expect(page.locator('.app-shell')).toHaveClass(/sidebar-collapsed/)

  await page.getByRole('button', { name: 'Open profile menu' }).click()
  await expect(page.getByRole('menu')).toBeVisible()
  await expect(page.getByRole('menuitem', { name: 'View profile' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)

  await page.keyboard.press('Control+k')
  await expect(page.getByRole('dialog', { name: 'Command Palette' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Command Palette' })).toHaveCount(0)
})

test('notification control exposes its current empty-state behavior', async ({ page }) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Notifications', exact: true }).click()
  const panel = page.getByRole('dialog', { name: 'Notifications' })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('You’re all caught up')).toBeVisible()
  await expect(panel.getByRole('button', { name: 'View calendar' })).toBeVisible()
})

test('mobile navigation opens, navigates, and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Close navigation' }).first()).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await nav.getByRole('link', { name: 'Applications' }).click()
  await expect(page).toHaveURL(/\/applications$/)
  await expect(page.getByRole('button', { name: 'Open navigation menu', exact: true })).toBeVisible()
})

test('theme preference persists after reload in the isolated browser context', async ({ page }) => {
  await page.goto('/settings')
  const before = await page.locator('html').getAttribute('data-theme')
  const toggle = page.getByRole('button', { name: /Switch to (dark|light) mode/ })
  await toggle.click()
  const after = await page.locator('html').getAttribute('data-theme')
  expect(after).not.toBe(before)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', after ?? '')
})

