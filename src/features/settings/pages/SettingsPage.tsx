import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCareerData } from '../../../app/providers/useCareerData'
import { useAuth } from '../../../app/providers/auth-context'
import { useTheme } from '../../../app/providers/useTheme'
import { readWorkspacePreferences, saveWorkspacePreferences, type WorkspacePreferences } from '../../../shared/lib/workspacePreferences'

type SettingsTab = 'profile' | 'preferences' | 'notifications' | 'data' | 'accounts'

const tabs: { id: SettingsTab; label: string }[] = [
  { id: 'profile', label: 'Profile & account' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'data', label: 'Data & privacy' },
  { id: 'accounts', label: 'Connected accounts' },
]

export function SettingsPage() {
  const { data } = useCareerData()
  const auth = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')
  const [preferences, setPreferences] = useState<WorkspacePreferences>(readWorkspacePreferences)
  const [error, setError] = useState('')
  const demoMode = auth.dataMode === 'demo'
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone'
  const provider = auth.session?.user.app_metadata.provider

  const updatePreference = <K extends keyof WorkspacePreferences>(key: K, value: WorkspacePreferences[K]) => {
    const next = { ...preferences, [key]: value }
    try {
      saveWorkspacePreferences(next)
      setPreferences(next)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Preferences could not be saved in this browser.')
    }
  }

  const exportData = () => {
    const download = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(download)
    const link = document.createElement('a')
    link.href = url
    link.download = `careeros-${demoMode ? 'demo' : 'workspace'}-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const clearDemoCache = () => {
    if (!demoMode || !window.confirm('Clear the local demo workspace cache and reload sample data?')) return
    localStorage.removeItem('careeros-demo-v1')
    window.location.reload()
  }

  return <section className="directory-page settings-page">
    <div className="page-title-row"><div><p className="eyebrow">WORKSPACE CONTROL CENTER</p><h1>Settings</h1><p className="page-description">Manage your account, preferences, and local data controls.</p></div></div>
    <div className="settings-tabs" role="tablist" aria-label="Settings categories">{tabs.map((tab) => <button key={tab.id} role="tab" aria-selected={activeTab === tab.id} className={activeTab === tab.id ? 'active' : ''} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}</div>
    {error && <p className="settings-error" role="alert">{error}</p>}
    <div className="settings-tab-content" role="tabpanel">
      {activeTab === 'profile' && <article className="panel settings-section"><div><p className="eyebrow">ACCOUNT</p><h2>{auth.user?.name || 'CareerOS member'}</h2><p>{auth.user?.email || 'No email available'}</p><p>Current timezone: {timezone}</p></div><Link className="button button-secondary" to="/profile">Edit profile</Link><p className="settings-note">Profile name, headline, bio, contact details, and social links are managed securely through the existing profile service.</p></article>}
      {activeTab === 'preferences' && <div className="settings-card-grid">
        <article className="panel settings-section"><h2>Default applications view</h2><p>Choose the first view opened on your pipeline.</p><select aria-label="Default applications view" value={preferences.applicationView} onChange={(event) => updatePreference('applicationView', event.target.value as WorkspacePreferences['applicationView'])}><option value="board">Kanban board</option><option value="list">List</option></select></article>
        <article className="panel settings-section"><h2>Date format</h2><p>Used for application and networking dates.</p><select aria-label="Date format" value={preferences.dateFormat} onChange={(event) => updatePreference('dateFormat', event.target.value as WorkspacePreferences['dateFormat'])}><option value="MMM d, yyyy">Nov 28, 2026</option><option value="yyyy-MM-dd">2026-11-28</option></select></article>
        <article className="panel settings-section"><h2>Appearance</h2><p>Switch the display theme for this browser.</p><button className="button button-secondary" onClick={toggleTheme}>Switch to {theme === 'light' ? 'dark' : 'light'} mode</button></article>
      </div>}
      {activeTab === 'notifications' && <article className="panel settings-section"><h2>Reminder preferences</h2><p className="settings-note">These preferences are saved in this browser. Email delivery and server-side notification scheduling are not configured in the current API.</p>
        <label className="settings-toggle"><span><strong>Interview reminders</strong><small>Preference for future interview alerts</small></span><input type="checkbox" checked={preferences.interviewEmails} onChange={(event) => updatePreference('interviewEmails', event.target.checked)} /></label>
        <label className="settings-toggle"><span><strong>Follow-up deadlines</strong><small>Preference for future follow-up reminders</small></span><input type="checkbox" checked={preferences.followUpEmails} onChange={(event) => updatePreference('followUpEmails', event.target.checked)} /></label>
      </article>}
      {activeTab === 'data' && <div className="settings-card-grid">
        <article className="panel settings-section"><h2>Workspace backup</h2><p>Export companies, applications, contacts, tasks, events, and activity records as JSON.</p><button className="button button-primary" onClick={exportData}>Download workspace JSON</button></article>
        <article className="panel settings-section"><h2>{demoMode ? 'Clear local demo cache' : 'Workspace data'}</h2><p>{demoMode ? 'Remove only the local demo records from this browser. The workspace reloads with sample data.' : 'Authenticated workspace records are stored remotely and are not cleared from this page.'}</p>{demoMode ? <button className="button button-secondary" onClick={clearDemoCache}>Clear demo cache</button> : <span className="settings-status">Authenticated data remains on the server.</span>}</article>
        <article className="panel settings-section"><h2>Data summary</h2><p>{data.companies.length} companies · {data.contacts.length} contacts · {data.applications.length} applications</p><p>{data.tasks.length} tasks · {data.events.length} calendar events</p></article>
      </div>}
      {activeTab === 'accounts' && <article className="panel settings-section"><h2>Connected accounts</h2><div className="settings-account-row"><span><strong>CareerOS workspace</strong><small>{auth.session?.user.email || auth.user?.email || 'No active session'}</small></span><span className={`settings-account-status ${auth.session ? 'connected' : ''}`}>{auth.session ? 'Connected' : demoMode ? 'Demo mode' : 'Not connected'}</span></div><div className="settings-account-row"><span><strong>Google</strong><small>{provider === 'google' ? 'Sign-in provider connected' : 'Connect through Google sign-in'}</small></span><span className={`settings-account-status ${provider === 'google' ? 'connected' : ''}`}>{provider === 'google' ? 'Connected' : 'Not connected'}</span></div></article>}
    </div>
  </section>
}
