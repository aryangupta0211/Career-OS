import { test, expect } from '../fixtures/isolated-test'

test('API mode with no Supabase credentials fails closed with setup guidance', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: 'Authentication setup required' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open sign in' })).toHaveAttribute('href', '/auth/login')
})

