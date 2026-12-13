import { test, expect } from './fixtures/isolated-test'

test('authentication forms expose local validation while remote authentication stays disabled', async ({ page }) => {
  await page.goto('/auth/login')
  const email = page.locator('input[name="email"]')
  const password = page.locator('input[name="password"]')
  await expect(email).toHaveAttribute('type', 'email')
  await expect(email).toHaveJSProperty('required', true)
  await expect(password).toHaveJSProperty('required', true)
  await expect(password).toHaveJSProperty('minLength', 8)
  await expect(page.getByRole('alert')).toContainText('Authentication is not configured')
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled()

  await email.fill('not-an-email')
  expect(await email.evaluate((element) => (element as HTMLInputElement).validity.typeMismatch)).toBe(true)

  await page.goto('/auth/signup')
  await expect(page.locator('input[name="name"]')).toHaveJSProperty('required', true)
  await expect(page.locator('input[name="confirmPassword"]')).toHaveJSProperty('minLength', 8)
  await expect(page.getByRole('button', { name: 'Create account' })).toBeDisabled()
})
