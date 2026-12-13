// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { demoData } from '../../../shared/data/demo'
import { ApplicationsPage } from './ApplicationsPage'

const updateRecord = vi.fn()
const openAdd = vi.fn()

vi.mock('../../../app/providers/useCareerData', () => ({
  useCareerData: () => ({ data: demoData, updateRecord }),
}))

vi.mock('../components/ApplicationDocumentsTab', () => ({
  ApplicationDocumentsTab: () => <div>Attached documents</div>,
}))

vi.mock('../../../shared/components/RecordDialog', () => ({
  RecordDialog: () => null,
}))

function TestOutlet() {
  return <Outlet context={{ openAdd, setProfileUnsavedChanges: vi.fn() }} />
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/applications']}>
      <Routes>
        <Route element={<TestOutlet />}>
          <Route path="/applications" element={<ApplicationsPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ApplicationsPage', () => {
  beforeEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('moves an application to the next stage from the board', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Move Senior Product Designer to next stage' }))

    expect(updateRecord).toHaveBeenCalledWith(
      'application',
      'app-1',
      expect.objectContaining({ status: 'Offer', jobTitle: 'Senior Product Designer' }),
    )
  })

  it('shows linked interview details in the application drawer', () => {
    renderPage()

    fireEvent.click(screen.getAllByText('Senior Product Designer')[0]!)

    const drawer = screen.getByRole('dialog', { name: 'Senior Product Designer' })
    expect(drawer).toBeTruthy()
    expect(screen.getByText('Maya Chen')).toBeTruthy()
    expect(within(drawer).getByRole('heading', { name: 'Interview timeline' })).toBeTruthy()
    expect(drawer.querySelector('.application-timeline article')).not.toBeNull()
    expect(screen.getByText('Attached documents')).toBeTruthy()
  })

  it('opens the list view and updates an application stage from its row', () => {
    renderPage()
    fireEvent.click(within(screen.getByRole('group', { name: 'Application view' })).getByRole('button', { name: 'List' }))
    fireEvent.click(screen.getByRole('combobox', { name: 'Stage for Senior Product Designer' }))
    fireEvent.mouseDown(screen.getByRole('option', { name: 'Offer' }))

    expect(updateRecord).toHaveBeenCalledWith(
      'application',
      'app-1',
      expect.objectContaining({ status: 'Offer' }),
    )
  })
})
