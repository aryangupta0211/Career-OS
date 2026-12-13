// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { demoData } from '../../../shared/data/demo'
import { CompaniesPage } from './CompaniesPage'

const addRecord = vi.fn()
const openAdd = vi.fn()

vi.mock('../../../app/providers/useCareerData', () => ({
  useCareerData: () => ({ data: demoData, addRecord }),
}))

vi.mock('../../../shared/components/RecordDialog', () => ({
  RecordDialog: () => null,
}))

function TestOutlet() {
  return <Outlet context={{ openAdd, setProfileUnsavedChanges: vi.fn() }} />
}

function renderCompaniesPage() {
  return render(
    <MemoryRouter initialEntries={['/companies']}>
      <Routes>
        <Route element={<TestOutlet />}>
          <Route path="/companies" element={<CompaniesPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('CompaniesPage', () => {
  beforeEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('creates an application linked to the selected company from its drawer', () => {
    renderCompaniesPage()
    fireEvent.click(screen.getByText('Northstar'))
    const companyDrawer = screen.getByRole('dialog', { name: 'Northstar' })
    fireEvent.click(within(companyDrawer).getByRole('button', { name: /Add application/ }))
    const form = screen.getByRole('dialog', { name: 'Add application' })
    fireEvent.change(within(form).getByLabelText('Job title'), { target: { value: 'Design Engineer' } })
    fireEvent.submit(form)

    expect(addRecord).toHaveBeenCalledWith('application', expect.objectContaining({
      companyId: 'co-1',
      jobTitle: 'Design Engineer',
      status: 'Saved',
      jobType: 'Full-time',
      workArrangement: 'Remote',
    }))
  })

  it('shows a validation error and does not create an application without a title', () => {
    renderCompaniesPage()
    fireEvent.click(screen.getByText('Northstar'))
    const companyDrawer = screen.getByRole('dialog', { name: 'Northstar' })
    fireEvent.click(within(companyDrawer).getByRole('button', { name: /Add application/ }))
    const form = screen.getByRole('dialog', { name: 'Add application' })
    fireEvent.submit(form)

    expect(screen.getByRole('alert').textContent).toBe('Enter a job title.')
    expect(addRecord).not.toHaveBeenCalled()
  })
})
