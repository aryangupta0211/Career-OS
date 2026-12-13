import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Database, Download, ExternalLink, Lock, Plug, ShieldCheck, SlidersHorizontal, Trash2, UserCheck } from 'lucide-react'
import { useCareerData } from '../../../app/providers/useCareerData'
import { useAuth } from '../../../app/providers/auth-context'
import { useTheme } from '../../../app/providers/useTheme'
import type { ThemePreference } from '../../../app/providers/ThemeProvider'
import { Badge, Button, Card, Select, Switch } from '../../../shared/components/ui'
import { readWorkspacePreferences, saveWorkspacePreferences, type WorkspacePreferences } from '../../../shared/lib/workspacePreferences'

type SettingsCategory = 'account' | 'preferences' | 'notifications' | 'data' | 'integrations'

const categories: { id: SettingsCategory; label: string; description: string; icon: typeof UserCheck }[] = [
  { id: 'account', label: 'Account', description: 'Login identity & security', icon: UserCheck },
  { id: 'preferences', label: 'Preferences', description: 'Theme, dates & pipeline view', icon: SlidersHorizontal },
  { id: 'notifications', label: 'Notifications', description: 'Browser reminder preferences', icon: Bell },
  { id: 'data', label: 'Data & privacy', description: 'Export & workspace storage', icon: Database },
  { id: 'integrations', label: 'Integrations', description: 'Connected auth services', icon: Plug },
]

export function SettingsPage() {
  const { data } = useCareerData()
  const auth = useAuth()
  const { theme, themePreference, setThemePreference } = useTheme()
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('account')
  const [preferences, setPreferences] = useState<WorkspacePreferences>(readWorkspacePreferences)
  const [statusMessage, setStatusMessage] = useState('')
  const [error, setError] = useState('')

  const demoMode = auth.dataMode === 'demo'
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone'
  const provider = auth.session?.user.app_metadata.provider
  const isEmailVerified = Boolean(auth.session?.user.email_confirmed_at)
  const displayName = auth.user?.name || 'CareerOS member'
  const email = auth.session?.user.email || auth.user?.email || 'Not signed in (browser-local demo)'

  const updatePreference = <K extends keyof WorkspacePreferences>(key: K, value: WorkspacePreferences[K]) => {
    const next = { ...preferences, [key]: value }
    try {
      saveWorkspacePreferences(next)
      setPreferences(next)
      setError('')
      setStatusMessage('Preferences saved to this browser.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Preferences could not be saved in this browser.')
      setStatusMessage('')
    }
  }

  const handleThemeChange = (value: string) => {
    const nextPref = (value === 'light' || value === 'dark' || value === 'system' ? value : 'dark') as ThemePreference
    setThemePreference(nextPref)
    setError('')
    setStatusMessage(`Theme updated to ${nextPref}.`)
  }

  const exportData = () => {
    const download = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(download)
    const link = document.createElement('a')
    link.href = url
    link.download = `careeros-${demoMode ? 'demo' : 'workspace'}-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    setStatusMessage('Workspace JSON export downloaded.')
  }

  const clearDemoCache = () => {
    if (!demoMode || !window.confirm('Clear the local demo workspace cache and reload sample data?')) return
    localStorage.removeItem('careeros-demo-v1')
    window.location.reload()
  }

  return (
    <section className="directory-page settings-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">WORKSPACE CONTROL CENTER</p>
          <h1>Settings</h1>
          <p className="page-description">Manage your account identity, workspace preferences, and data controls.</p>
        </div>
        {statusMessage && (
          <div className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--line)] text-xs font-medium text-[var(--success)]" role="status">
            {statusMessage}
          </div>
        )}
      </div>

      {error && <p className="settings-error" role="alert">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
        <nav
          className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0 p-1.5 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)]"
          role="tablist"
          aria-label="Settings categories"
        >
          {categories.map(({ id, label, description, icon: Icon }) => {
            const isActive = activeCategory === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(id)
                  setStatusMessage('')
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all shrink-0 ${
                  isActive
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon size={17} className="shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-tight">{label}</div>
                  <div className={`text-[11px] truncate hidden lg:block mt-0.5 ${isActive ? 'text-white/80' : 'text-[var(--subtle)]'}`}>
                    {description}
                  </div>
                </div>
              </button>
            )
          })}
        </nav>

        <div className="space-y-4 min-w-0" role="tabpanel">
          {activeCategory === 'account' && (
            <>
              <Card variant="subtle" className="p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">LOGIN IDENTITY</p>
                    <h2 className="text-lg font-bold text-[var(--ink)] mt-1">{displayName}</h2>
                    <p className="text-sm text-[var(--muted)] mt-0.5">{email}</p>
                  </div>
                  <Badge variant={auth.session ? (isEmailVerified ? 'offer' : 'assessment') : 'wishlist'} dot>
                    {auth.session ? (isEmailVerified ? 'Verified email' : 'Verification pending') : demoMode ? 'Demo mode' : 'Signed out'}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--line)] text-sm">
                  <div>
                    <span className="block text-xs font-medium text-[var(--subtle)]">Authentication mode</span>
                    <span className="font-medium text-[var(--ink)] mt-1 block">
                      {auth.session
                        ? provider === 'google'
                          ? 'Google OAuth (Supabase Auth)'
                          : 'Email & password (Supabase Auth)'
                        : 'Browser-local demo'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-[var(--subtle)]">Detected time zone</span>
                    <span className="font-medium text-[var(--ink)] mt-1 block">{timezone}</span>
                  </div>
                </div>
              </Card>

              <Card variant="subtle" className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Lock size={18} className="text-[var(--accent)] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[var(--ink)]">Security & professional profile</h3>
                    <p className="text-sm text-[var(--muted)]">
                      Career headline, bio, skills, and public links live in your Profile. Password recovery uses Supabase Auth email verification.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link className="button button-secondary" to="/profile">
                    Edit professional profile <ExternalLink size={14} />
                  </Link>
                  {auth.session && provider !== 'google' && (
                    <Link className="button button-secondary" to="/auth/forgot-password">
                      Reset password
                    </Link>
                  )}
                </div>
              </Card>
            </>
          )}

          {activeCategory === 'preferences' && (
            <Card variant="subtle" className="p-6 space-y-6">
              <div>
                <p className="eyebrow">PERSONALIZATION</p>
                <h2 className="text-lg font-bold text-[var(--ink)] mt-1">Workspace preferences</h2>
                <p className="text-sm text-[var(--muted)] mt-0.5">
                  Customize theme, date formatting, and your default pipeline layout. Saved automatically in this browser.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <Select
                  label="Appearance"
                  aria-label="Appearance"
                  value={themePreference}
                  onChange={(event) => handleThemeChange(event.target.value)}
                  helperText={themePreference === 'system' ? `Currently using ${theme} mode from your OS setting.` : undefined}
                  options={[
                    { value: 'dark', label: 'Dark' },
                    { value: 'light', label: 'Light' },
                    { value: 'system', label: 'System' },
                  ]}
                />

                <Select
                  label="Default applications view"
                  aria-label="Default applications view"
                  value={preferences.applicationView}
                  onChange={(event) => updatePreference('applicationView', event.target.value as WorkspacePreferences['applicationView'])}
                  options={[
                    { value: 'board', label: 'Kanban board' },
                    { value: 'list', label: 'List' },
                  ]}
                />

                <Select
                  label="Date format"
                  aria-label="Date format"
                  value={preferences.dateFormat}
                  onChange={(event) => updatePreference('dateFormat', event.target.value as WorkspacePreferences['dateFormat'])}
                  options={[
                    { value: 'MMM d, yyyy', label: 'Nov 28, 2026' },
                    { value: 'yyyy-MM-dd', label: '2026-11-28' },
                  ]}
                />

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[var(--muted)]">Browser time zone</span>
                  <div className="h-10 px-3.5 rounded-lg bg-[var(--surface-muted)] border border-[var(--line)] flex items-center text-sm text-[var(--ink)]">
                    {timezone}
                  </div>
                  <p className="text-xs text-[var(--subtle)]">Automatically detected from your browser.</p>
                </div>
              </div>
            </Card>
          )}

          {activeCategory === 'notifications' && (
            <Card variant="subtle" className="p-6 space-y-5">
              <div>
                <p className="eyebrow">REMINDERS</p>
                <h2 className="text-lg font-bold text-[var(--ink)] mt-1">Notification preferences</h2>
                <p className="text-sm text-[var(--muted)] mt-0.5">
                  These preferences are persisted in this browser. Server-side email delivery is not configured in the current API.
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-[var(--line)]">
                <div className="flex items-center justify-between gap-4 py-2">
                  <div>
                    <strong className="text-sm font-semibold text-[var(--ink)] block">Interview reminders</strong>
                    <span className="text-xs text-[var(--muted)]">Keep interview reminder preference enabled for upcoming rounds.</span>
                  </div>
                  <Switch
                    aria-label="Interview reminders"
                    checked={preferences.interviewEmails}
                    onChange={(event) => updatePreference('interviewEmails', event.target.checked)}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 py-2 border-t border-[var(--line)]">
                  <div>
                    <strong className="text-sm font-semibold text-[var(--ink)] block">Follow-up deadlines</strong>
                    <span className="text-xs text-[var(--muted)]">Keep follow-up reminder preference enabled for overdue tasks.</span>
                  </div>
                  <Switch
                    aria-label="Follow-up deadlines"
                    checked={preferences.followUpEmails}
                    onChange={(event) => updatePreference('followUpEmails', event.target.checked)}
                  />
                </div>
              </div>
            </Card>
          )}

          {activeCategory === 'data' && (
            <div className="space-y-4">
              <Card variant="subtle" className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="eyebrow">PORTABILITY</p>
                    <h2 className="text-lg font-bold text-[var(--ink)] mt-1">Workspace backup</h2>
                    <p className="text-sm text-[var(--muted)] mt-0.5">
                      Export companies, applications, contacts, tasks, calendar events, and activity records as JSON.
                    </p>
                  </div>
                  <Button variant="primary" onClick={exportData} leftIcon={<Download size={15} />}>
                    Download workspace JSON
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-[var(--line)] text-center">
                  <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)]">
                    <strong className="text-lg font-bold text-[var(--ink)] block">{data.companies.length}</strong>
                    <span className="text-xs text-[var(--muted)]">Companies</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)]">
                    <strong className="text-lg font-bold text-[var(--ink)] block">{data.applications.length}</strong>
                    <span className="text-xs text-[var(--muted)]">Applications</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)]">
                    <strong className="text-lg font-bold text-[var(--ink)] block">{data.contacts.length}</strong>
                    <span className="text-xs text-[var(--muted)]">Contacts</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)]">
                    <strong className="text-lg font-bold text-[var(--ink)] block">{data.tasks.length}</strong>
                    <span className="text-xs text-[var(--muted)]">Tasks</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)]">
                    <strong className="text-lg font-bold text-[var(--ink)] block">{data.events.length}</strong>
                    <span className="text-xs text-[var(--muted)]">Events</span>
                  </div>
                </div>
              </Card>

              <Card variant="subtle" className="p-6 space-y-3">
                <div className="flex items-start gap-3">
                  <ShieldCheck size={18} className="text-[var(--accent)] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[var(--ink)]">
                      {demoMode ? 'Local demo storage' : 'Private API storage'}
                    </h3>
                    <p className="text-sm text-[var(--muted)]">
                      {demoMode
                        ? 'Demo records are stored only in this browser under localStorage. Clearing the demo cache resets sample records.'
                        : 'Your workspace records are stored in PostgreSQL and scoped to your authenticated account. Self-service account deletion is not enabled in this version.'}
                    </p>
                  </div>
                </div>
                {demoMode && (
                  <div className="pt-2">
                    <Button variant="danger" size="sm" onClick={clearDemoCache} leftIcon={<Trash2 size={14} />}>
                      Clear demo cache
                    </Button>
                  </div>
                )}
              </Card>
            </div>
          )}

          {activeCategory === 'integrations' && (
            <Card variant="subtle" className="p-6 space-y-4">
              <div>
                <p className="eyebrow">CONNECTED SERVICES</p>
                <h2 className="text-lg font-bold text-[var(--ink)] mt-1">Integrations</h2>
                <p className="text-sm text-[var(--muted)] mt-0.5">
                  Reflects your active authentication and storage connections.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="settings-account-row">
                  <span>
                    <strong>CareerOS Workspace</strong>
                    <small>{auth.session?.user.email || auth.user?.email || 'No active session'}</small>
                  </span>
                  <span className={`settings-account-status ${auth.session ? 'connected' : ''}`}>
                    {auth.session ? 'Connected' : demoMode ? 'Demo mode' : 'Not connected'}
                  </span>
                </div>

                <div className="settings-account-row">
                  <span>
                    <strong>Google Sign-In</strong>
                    <small>{provider === 'google' ? 'Signed in with Google OAuth' : 'Available via Google OAuth on sign-in'}</small>
                  </span>
                  <span className={`settings-account-status ${provider === 'google' ? 'connected' : ''}`}>
                    {provider === 'google' ? 'Connected' : 'Not connected'}
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </section>
  )
}
