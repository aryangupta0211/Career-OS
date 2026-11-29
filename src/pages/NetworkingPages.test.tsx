// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { demoData } from '../data/demo'
import { CompaniesPage, ContactsPage } from './NetworkingPages'

const addRecord = vi.fn()
const openAdd = vi.fn()

vi.mock('../context/useCareerData', () => ({
  useCareerData: () => ({ data: demoData, addRecord }),
}))

vi.mock('../components/RecordDialog', () => ({
  RecordDialog: () => null,
}))

function TestOutlet() {
  return <Outlet context={{ openAdd, setProfileUnsavedChanges: vi.fn() }} />
}

function renderPage(path: '/companies' | '/contacts') {
  return render(<MemoryRouter initialEntries={[path]}><Routes><Route element={<TestOutlet />}>
    <Route path="/companies" element={<CompaniesPage />} />
    <Route path="/contacts" element={<ContactsPage />} />
  </Route></Routes></MemoryRouter>)
}

describe('NetworkingPages', () => {
  beforeEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('creates an application linked to the selected company from its drawer', () => {
    renderPage('/companies')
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
    renderPage('/companies')
    fireEvent.click(screen.getByText('Northstar'))
    const companyDrawer = screen.getByRole('dialog', { name: 'Northstar' })
    fireEvent.click(within(companyDrawer).getByRole('button', { name: /Add application/ }))
    const form = screen.getByRole('dialog', { name: 'Add application' })
    fireEvent.submit(form)

    expect(screen.getByRole('alert').textContent).toBe('Enter a job title.')
    expect(addRecord).not.toHaveBeenCalled()
  })

  it('creates a follow-up task linked to the selected contact', () => {
    renderPage('/contacts')
    fireEvent.click(screen.getByText('Maya Chen'))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Maya Chen' })).getByRole('button', { name: 'Add follow-up' }))
    const form = screen.getByRole('dialog', { name: 'Create reminder' })
    fireEvent.submit(form)

    expect(addRecord).toHaveBeenCalledWith('task', expect.objectContaining({
      contactId: 'ct-1',
      companyId: 'co-1',
      category: 'Follow-up',
    }))
  })
})
