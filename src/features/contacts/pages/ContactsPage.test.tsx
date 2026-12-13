// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { demoData } from '../../../shared/data/demo'
import { ContactsPage } from './ContactsPage'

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

function renderContactsPage() {
  return render(
    <MemoryRouter initialEntries={['/contacts']}>
      <Routes>
        <Route element={<TestOutlet />}>
          <Route path="/contacts" element={<ContactsPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ContactsPage', () => {
  beforeEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('creates a follow-up task linked to the selected contact', () => {
    renderContactsPage()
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
