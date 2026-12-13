// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { demoData } from '../../../shared/data/demo'
import { ThemeProvider } from '../../../app/providers/ThemeProvider'
import { SettingsPage } from './SettingsPage'

vi.mock('../../../app/providers/useCareerData', () => ({
  useCareerData: () => ({ data: demoData }),
}))

vi.mock('../../../app/providers/auth-context', () => ({
  useAuth: () => ({
    dataMode: 'demo',
    user: { name: 'Aryan Gupta', email: 'aryan@example.test' },
    session: null,
  }),
}))

describe('SettingsPage', () => {
  beforeEach(() => {
    cleanup()
    localStorage.clear()
  })

  afterEach(cleanup)

  it('navigates across settings categories and persists theme and preferences', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ThemeProvider>
          <SettingsPage />
        </ThemeProvider>
      </MemoryRouter>,
    )

    expect(screen.getByText('Aryan Gupta')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Edit professional profile/i }).getAttribute('href')).toBe('/profile')

    await user.click(screen.getByRole('tab', { name: /^Preferences/i }))
    await user.click(screen.getByRole('combobox', { name: 'Appearance' }))
    await user.click(screen.getByRole('option', { name: 'Light' }))

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('careeros-theme-v1')).toBe('light')

    await user.click(screen.getByRole('combobox', { name: 'Date format' }))
    await user.click(screen.getByRole('option', { name: '2026-11-28' }))
    expect(localStorage.getItem('careeros-preferences-v1')).toContain('yyyy-MM-dd')

    await user.click(screen.getByRole('tab', { name: /Notifications/i }))
    const interviewSwitch = screen.getByRole('checkbox', { name: 'Interview reminders' }) as HTMLInputElement
    expect(interviewSwitch.checked).toBe(true)
    await user.click(interviewSwitch)
    expect(localStorage.getItem('careeros-preferences-v1')).toContain('"interviewEmails":false')

    await user.click(screen.getByRole('tab', { name: /Data & privacy/i }))
    expect(screen.getByRole('button', { name: /Download workspace JSON/i })).toBeTruthy()

    await user.click(screen.getByRole('tab', { name: /Integrations/i }))
    expect(screen.getByText('Google Sign-In')).toBeTruthy()
  })
})
