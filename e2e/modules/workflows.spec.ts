import { test, expect } from '../fixtures/isolated-test'

test('task creation, completion, reopening, and persistence work in local demo storage', async ({ page }) => {
  const title = `E2E task ${Date.now()}`
  await page.goto('/tasks')
  await page.getByRole('button', { name: 'Add task' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add task' })
  await dialog.getByLabel(/Task/).fill(title)
  await dialog.getByRole('button', { name: 'Add task', exact: true }).click()

  const row = page.locator('.full-task-row').filter({ hasText: title })
  await expect(row).toBeVisible()
  await page.waitForFunction((taskTitle) => {
    const saved = localStorage.getItem('careeros-demo-v1')
    return Boolean(saved && JSON.parse(saved).tasks.some((task: { title: string }) => task.title === taskTitle))
  }, title)
  await page.reload()
  const restoredRow = page.locator('.full-task-row').filter({ hasText: title })
  await expect(restoredRow).toBeVisible()
  await restoredRow.getByRole('button', { name: 'Mark task complete' }).click()
  const completedRow = page.locator('.completed-task').filter({ hasText: title })
  await expect(completedRow).toBeVisible()
  await completedRow.getByRole('button', { name: 'Reopen task' }).click()
  await expect(page.locator('.full-task-row').filter({ hasText: title })).toBeVisible()
})

test('application board/list toggle and search are interactive', async ({ page }) => {
  await page.goto('/applications')
  const listToggle = page.getByRole('button', { name: 'List', exact: true })
  await listToggle.click()
  await expect(listToggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('table')).toBeVisible()

  const search = page.getByRole('textbox', { name: 'Search applications' })
  await search.fill(`missing-${Date.now()}`)
  await expect(page.getByText('No matching applications')).toBeVisible()
  const boardToggle = page.getByRole('button', { name: 'Board', exact: true })
  await boardToggle.click()
  await expect(boardToggle).toHaveAttribute('aria-pressed', 'true')

  await search.fill('')
  await page.getByRole('button', { name: 'List', exact: true }).click()
  const firstRow = page.getByRole('table').locator('tbody tr').first()
  const roleTitle = await firstRow.locator('strong').innerText()
  await firstRow.getByRole('combobox').selectOption('Interview')
  await expect(firstRow.getByRole('combobox')).toHaveValue('Interview')
  await page.waitForFunction((expectedTitle) => {
    const saved = localStorage.getItem('careeros-demo-v1')
    return Boolean(saved && JSON.parse(saved).applications.some((application: { jobTitle: string; status: string }) =>
      application.jobTitle === expectedTitle && application.status === 'Interview'))
  }, roleTitle)
  await page.reload()
  await page.getByRole('button', { name: 'List', exact: true }).click()
  const restoredRow = page.getByRole('table').locator('tbody tr').filter({ hasText: roleTitle }).first()
  await expect(restoredRow.getByRole('combobox')).toHaveValue('Interview')
})

test('company drawer quick-create creates a locally persisted application', async ({ page }) => {
  const title = `E2E role ${Date.now()}`
  await page.goto('/companies')
  const companyCard = page.locator('.networking-company-card').filter({ hasText: 'Northstar' }).first()
  await expect(companyCard).toBeVisible()
  await companyCard.locator('.networking-card-main').click()
  const drawer = page.getByRole('dialog', { name: /Northstar/ })
  await drawer.getByRole('button', { name: 'Add application' }).click()
  const quickAdd = page.getByRole('dialog', { name: 'Add application' })
  await quickAdd.getByLabel('Job title').fill(title)
  await quickAdd.getByRole('button', { name: 'Create' }).click()
  await expect(drawer.getByText(title)).toBeVisible()

  await page.waitForFunction((roleTitle) => {
    const saved = localStorage.getItem('careeros-demo-v1')
    return Boolean(saved && JSON.parse(saved).applications.some((application: { jobTitle: string }) => application.jobTitle === roleTitle))
  }, title)
  await page.reload()
  await page.locator('.networking-company-card').filter({ hasText: 'Northstar' }).first().locator('.networking-card-main').click()
  await expect(page.getByRole('dialog', { name: /Northstar/ }).getByText(title)).toBeVisible()
})

test('calendar navigates months and maintains a seven-column date grid', async ({ page }) => {
  await page.goto('/calendar')
  const calendar = page.getByRole('region', { name: 'Monthly calendar' })
  const monthHeading = calendar.locator('.calendar-heading h2')
  const initialMonth = await monthHeading.innerText()
  await calendar.getByRole('button', { name: 'Next month' }).click()
  await expect(monthHeading).not.toHaveText(initialMonth)
  await calendar.getByRole('button', { name: 'Month', exact: true }).click()
  const columnCount = await calendar.locator('[role="grid"]').evaluate((grid) =>
    getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length)
  expect(columnCount).toBe(7)
  await calendar.getByRole('button', { name: 'Week', exact: true }).click()
  await expect(calendar.getByRole('button', { name: 'Previous week' })).toBeVisible()
})

test('contact details can open a follow-up task form', async ({ page }) => {
  await page.goto('/contacts')
  const contactCard = page.locator('.networking-contact-card').filter({ hasText: 'Maya Chen' }).first()
  await expect(contactCard).toBeVisible()
  await contactCard.getByRole('button', { name: /Details/ }).click()
  const details = page.getByRole('dialog', { name: 'Maya Chen' })
  await details.getByRole('button', { name: 'Add follow-up' }).click()
  const reminder = page.getByRole('dialog', { name: 'Create reminder' })
  await expect(reminder).toBeVisible()
  const reminderTitle = await reminder.getByLabel('Task title').inputValue()
  await reminder.getByRole('button', { name: 'Create reminder' }).click()
  await expect(reminder).toHaveCount(0)
  await page.goto('/tasks')
  await expect(page.locator('.full-task-row').filter({ hasText: reminderTitle })).toBeVisible()
  const linkedData = await page.evaluate((title) => {
    const saved = JSON.parse(localStorage.getItem('careeros-demo-v1') ?? '{}')
    const task = saved.tasks.find((item: { title: string }) => item.title === title)
    const contact = saved.contacts.find((item: { id: string }) => item.id === task?.contactId)
    return {
      taskContactId: task?.contactId,
      contactId: contact?.id,
      taskCompanyId: task?.companyId,
      contactCompanyId: contact?.companyId,
    }
  }, reminderTitle)
  expect(linkedData.taskContactId).toBe(linkedData.contactId)
  expect(linkedData.taskCompanyId).toBe(linkedData.contactCompanyId)
})

