import { test, expect } from '../fixtures/isolated-test'

const emptyCareerData = {
  companies: [],
  applications: [],
  contacts: [],
  tasks: [],
  events: [],
  activities: [],
}

test('dashboard KPI values reflect a genuinely empty dataset', async ({ page }) => {
  await page.addInitScript((data) => {
    localStorage.setItem('careeros-demo-v1', JSON.stringify(data))
  }, emptyCareerData)
  await page.goto('/dashboard')

  const metrics = page.locator('section[aria-label="Career overview metrics"]')
  await expect(metrics).toBeVisible()
  const values = await metrics
    .locator('span[class*="text-3xl"]')
    .allInnerTexts()
  expect(values).toEqual(['0', '0', '0', '0'])
})

test('past interview events do not appear in the upcoming-interviews list', async ({ page }) => {
  await page.addInitScript((data) => {
    localStorage.setItem('careeros-demo-v1', JSON.stringify({
      ...data,
      events: [{
        id: 'e2e-past-interview',
        title: 'E2E past interview',
        eventType: 'Interview',
        companyId: '',
        startsAt: '2020-01-01T10:00:00.000Z',
        location: '',
        endsAt: '',
        meetingUrl: '',
        notes: '',
        contactId: '',
        applicationId: '',
      }],
    }))
  }, emptyCareerData)
  await page.goto('/dashboard')
  await expect(page.locator('.dashboard-page')).toBeVisible()
  await page.waitForFunction(() => {
    const saved = JSON.parse(localStorage.getItem('careeros-demo-v1') ?? '{}')
    return saved.companies?.length === 0
      && saved.applications?.length === 0
      && saved.events?.some((event: { id: string }) => event.id === 'e2e-past-interview')
  })

  await expect(page.getByText('E2E past interview')).toHaveCount(0)
})

test('planner is transparent that milestones are unsupported and keeps task creation distinct', async ({ page }) => {
  await page.goto('/planner')
  await expect(page.getByRole('heading', { name: 'Milestone tracking is not available yet' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add Milestone' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Add Task', exact: true }).first().click()
  await expect(page.getByRole('dialog', { name: 'Add Task' })).toBeVisible()
})
