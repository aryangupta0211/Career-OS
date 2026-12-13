// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  auth: {
    dataMode: 'api',
    loading: false,
    session: null,
    provisioning: false,
    provisioningError: '',
    user: null,
    retryProvisioning: vi.fn(),
    signOut: vi.fn(),
  },
}))

vi.mock('../providers/auth-context', () => ({ useAuth: () => mocks.auth }))
vi.mock('../../shared/api/supabase', () => ({ isSupabaseConfigured: true }))

import { RequireAuth } from './RequireAuth'

function LoginLocation() {
  const location = useLocation()
  const state = location.state as { from?: string } | null
  return <p data-testid="requested-path">{state?.from}</p>
}

describe('RequireAuth return location', () => {
  afterEach(cleanup)

  it('stores the protected pathname, query, and fragment when redirecting to login', () => {
    render(
      <MemoryRouter initialEntries={['/applications?stage=Interview#today']}>
        <Routes>
          <Route path="/auth/login" element={<LoginLocation />} />
          <Route path="/applications" element={<RequireAuth><p>Protected application list</p></RequireAuth>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('requested-path').textContent).toBe('/applications?stage=Interview#today')
  })
})
