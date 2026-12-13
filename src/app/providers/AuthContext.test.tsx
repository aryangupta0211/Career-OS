// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  session: null as Session | null,
  listener: undefined as ((event: string, session: Session | null) => void) | undefined,
  auth: {
    onAuthStateChange: vi.fn(),
    getSession: vi.fn(),
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
  },
}))

vi.mock('../../shared/api/supabase', () => ({
  getDataMode: () => 'demo',
  getSupabaseClient: () => Promise.resolve({ auth: mocks.auth }),
  isSupabaseConfigured: true,
}))

import { AuthProvider } from './AuthProvider'
import { useAuth } from './auth-context'
import { AuthPage, safeWorkspaceReturnPath } from '../../features/authentication/pages/AuthPage'
import { safeWorkspaceReturnPath as safePath } from '../../shared/auth/safeReturnPath'

const testSession = {
  access_token: 'unit-test-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: 1_900_000_000,
  refresh_token: 'unit-test-refresh-token',
  user: {
    id: 'supabase-user-1',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { full_name: 'Taylor Example' },
    aud: 'authenticated',
    created_at: '2026-10-28T00:00:00.000Z',
    email: 'taylor@example.test',
    role: 'authenticated',
  },
} satisfies Session

function SessionView() {
  const auth = useAuth()
  const location = useLocation()
  return <>
    <p data-testid="session-path">{`${location.pathname}${location.search}${location.hash}`}</p>
    <p>{auth.user?.name ?? 'No authenticated account'}</p>
    <p>{auth.user?.email ?? ''}</p>
    <button onClick={() => { void auth.signOut() }}>End session</button>
    <button onClick={() => { void auth.updateDisplayName('Taylor Updated') }}>Update display name</button>
    <button onClick={() => { void auth.signInWithGoogle?.('/applications') }}>Google sign in</button>
  </>
}

function renderAuth(initialPath: string, initialState?: { from: string }) {
  const queryClient = new QueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialState ? { pathname: initialPath, state: initialState } : initialPath]}>
          <Routes>
            <Route path="/auth/signup" element={<AuthPage page="signup" />} />
            <Route path="/auth/login" element={<AuthPage page="login" />} />
            <Route path="/auth/confirm" element={<AuthPage page="confirm" />} />
            <Route path="/dashboard" element={<SessionView />} />
            <Route path="/applications" element={<SessionView />} />
            <Route path="/" element={<SessionView />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  cleanup()
  mocks.session = null
  mocks.listener = undefined
  mocks.auth.onAuthStateChange.mockReset().mockImplementation((listener: (event: string, session: Session | null) => void) => {
    mocks.listener = listener
    return { data: { subscription: { unsubscribe: vi.fn() } } }
  })
  afterEach(cleanup)
  mocks.auth.getSession.mockReset().mockImplementation(async () => ({ data: { session: mocks.session }, error: null }))
  mocks.auth.signUp.mockReset().mockResolvedValue({ data: { user: null }, error: null })
  mocks.auth.signInWithPassword.mockReset().mockImplementation(async () => {
    mocks.session = testSession
    mocks.listener?.('SIGNED_IN', testSession)
    return { data: { session: testSession, user: testSession.user }, error: null }
  })
  mocks.auth.signInWithOAuth.mockReset().mockResolvedValue({ data: { provider: 'google', url: 'https://accounts.google.test' }, error: null })
  mocks.auth.signOut.mockReset().mockImplementation(async () => {
    mocks.session = null
    mocks.listener?.('SIGNED_OUT', null)
    return { error: null }
  })
  mocks.auth.resetPasswordForEmail.mockReset().mockResolvedValue({ data: {}, error: null })
  mocks.auth.updateUser.mockReset().mockResolvedValue({ data: { user: testSession.user }, error: null })
})

describe('Supabase AuthProvider session flows', () => {
  it('registers through Supabase and presents the email-confirmation step', async () => {
    const user = userEvent.setup()
    renderAuth('/auth/signup')
    await user.type(screen.getByLabelText('Your name'), 'Taylor Example')
    await user.type(screen.getByLabelText('Email'), 'taylor@example.test')
    await user.type(screen.getByLabelText('Password'), 'correct horse battery')
    await user.type(screen.getByLabelText('Confirm password'), 'correct horse battery')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Check your email for a confirmation link before signing in.')).toBeTruthy()
    expect(mocks.auth.signUp).toHaveBeenCalledWith(expect.objectContaining({
      email: 'taylor@example.test',
      options: expect.objectContaining({
        emailRedirectTo: expect.stringMatching(/\/auth\/confirm$/),
        data: { full_name: 'Taylor Example' },
      }),
    }))
    expect(mocks.session).toBeNull()
  }, 10_000)

  it('logs in, restores the stored session after remount, and clears it on sign-out', async () => {
    const user = userEvent.setup()
    const firstRender = renderAuth('/auth/login')
    await user.type(screen.getByLabelText('Email'), 'taylor@example.test')
    await user.type(screen.getByLabelText('Password'), 'correct horse battery')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Taylor Example')).toBeTruthy()
    expect(screen.getByTestId('session-path').textContent).toBe('/dashboard')
    expect(screen.getByText('taylor@example.test')).toBeTruthy()
    expect(mocks.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'taylor@example.test',
      password: 'correct horse battery',
    })

    firstRender.unmount()
    renderAuth('/')
    expect(await screen.findByText('Taylor Example')).toBeTruthy()
    expect(mocks.auth.getSession).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'End session' }))
    await waitFor(() => expect(mocks.session).toBeNull())
    expect(await screen.findByText('No authenticated account')).toBeTruthy()
  })

  it('returns to the originally requested protected route after login', async () => {
    const user = userEvent.setup()
    renderAuth('/auth/login', { from: '/applications?stage=Interview#today' })
    await user.type(screen.getByLabelText('Email'), 'taylor@example.test')
    await user.type(screen.getByLabelText('Password'), 'correct horse battery')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect((await screen.findByTestId('session-path')).textContent).toBe('/applications?stage=Interview#today')
  })

  it('updates the Supabase display-name metadata used by the workspace greeting', async () => {
    const user = userEvent.setup()
    mocks.session = testSession
    renderAuth('/')
    await screen.findByText('Taylor Example')
    await user.click(screen.getByRole('button', { name: 'Update display name' }))

    await waitFor(() => expect(mocks.auth.updateUser).toHaveBeenCalledWith({
      data: { full_name: 'Taylor Updated' },
    }))
  })

  it('starts Google OAuth through the existing Supabase client with a safe confirmation callback', async () => {
    const user = userEvent.setup()
    renderAuth('/')
    await user.click(screen.getByRole('button', { name: 'Google sign in' }))

    await waitFor(() => expect(mocks.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/confirm?next=%2Fapplications` },
    }))
  })

  it('completes an OAuth callback only after a restored session and routes safely', async () => {
    mocks.session = testSession
    renderAuth('/auth/confirm?next=%2Fapplications')
    expect((await screen.findByTestId('session-path')).textContent).toBe('/applications')
  })
})

describe('safe workspace return path', () => {
  it('preserves a valid protected route and rejects external, unknown, and auth routes', () => {
    expect(safeWorkspaceReturnPath({ from: '/vault/resumes?q=latest#current' })).toBe('/vault/resumes?q=latest#current')
    expect(safeWorkspaceReturnPath({ from: 'https://attacker.example' })).toBe('/dashboard')
    expect(safeWorkspaceReturnPath({ from: '//attacker.example/path' })).toBe('/dashboard')
    expect(safeWorkspaceReturnPath({ from: '/auth/login' })).toBe('/dashboard')
    expect(safeWorkspaceReturnPath({ from: '/' })).toBe('/dashboard')
    expect(safeWorkspaceReturnPath({ from: '/unknown' })).toBe('/dashboard')
    expect(safePath('/applications?stage=Interview#today')).toBe('/applications?stage=Interview#today')
    expect(safePath('/\\attacker.example')).toBe('/dashboard')
  })
})
