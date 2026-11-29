import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FolderArchive,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Users,
  X,
  FileText,
  UploadCloud,
  Sparkles,
  Compass,
  Mail,
} from 'lucide-react'
import { getCompanyName } from '../data/demo'
import { useCareerData } from '../context/useCareerData'
import { useAuth } from '../context/auth-context'
import { useTheme } from '../context/useTheme'
import type { RecordType } from '../types'
import { RecordDialog } from './RecordDialog'
import { VaultUploadDialog } from './vault/VaultUploadDialog'
import { CommandPalette } from './layout/CommandPalette'
import { MobileNav } from './layout/MobileNav'

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Applications', to: '/applications', icon: BriefcaseBusiness },
  { label: 'Companies', to: '/companies', icon: Building2 },
  { label: 'Contacts', to: '/contacts', icon: Users },
  { label: 'Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'Career Vault', to: '/vault', icon: FolderArchive, hasDot: true },
  { label: 'Career Planner', to: '/planner', icon: Compass },
  { label: 'Design System', to: '/design-system', icon: Sparkles },
]

const addOptions: { type: RecordType; label: string; icon: typeof BriefcaseBusiness }[] = [
  { type: 'application', label: 'Application', icon: BriefcaseBusiness },
  { type: 'company', label: 'Company', icon: Building2 },
  { type: 'contact', label: 'Contact', icon: Users },
  { type: 'task', label: 'Task', icon: CheckSquare },
  { type: 'event', label: 'Event', icon: CalendarDays },
]

const pathTitles: Record<string, { breadcrumb: string; title: string }> = {
  '/': { breadcrumb: 'Overview', title: 'Dashboard' },
  '/dashboard': { breadcrumb: 'Overview', title: 'Dashboard' },
  '/applications': { breadcrumb: 'Applications', title: 'Pipeline' },
  '/companies': { breadcrumb: 'Workspace', title: 'Companies' },
  '/contacts': { breadcrumb: 'Workspace', title: 'Contacts' },
  '/tasks': { breadcrumb: 'Workspace', title: 'Tasks & Deadlines' },
  '/calendar': { breadcrumb: 'Workspace', title: 'Calendar' },
  '/planner': { breadcrumb: 'Workspace', title: 'Career Planner' },
  '/settings': { breadcrumb: 'Account', title: 'Settings' },
  '/profile': { breadcrumb: 'Account', title: 'Profile' },
  '/vault': { breadcrumb: 'Vault', title: 'Overview' },
  '/vault/resumes': { breadcrumb: 'Vault', title: 'Resumes' },
  '/vault/jobs': { breadcrumb: 'Vault', title: 'Job Descriptions' },
  '/vault/all': { breadcrumb: 'Vault', title: 'All Documents' },
  '/vault/trash': { breadcrumb: 'Vault', title: 'Trash' },
  '/design-system': { breadcrumb: 'Design System', title: 'Foundation & Tokens' },
}

type Dropdown = 'profile-top' | 'profile-sidebar' | 'notifications' | 'quick-add' | null
const sidebarStorageKey = 'careeros-sidebar-collapsed-v1'

function readSidebarPreference() {
  try {
    return localStorage.getItem(sidebarStorageKey) === 'true'
  } catch (error) {
    console.warn('CareerOS could not read the saved sidebar preference.', error)
    return false
  }
}

function profileName(auth: ReturnType<typeof useAuth>) {
  const metadataName = auth.session?.user.user_metadata?.full_name
  if (typeof metadataName === 'string' && metadataName.trim()) return metadataName.trim()
  if (auth.user?.name.trim()) return auth.user.name.trim()
  const emailName = auth.user?.email.split('@')[0] ?? auth.session?.user.email?.split('@')[0]
  return emailName || 'CareerOS member'
}

function initialsFor(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}

export function AppShell() {
  const { data, dataLoading, dataError, dataRetryLabel, retryDataLoad } = useCareerData()
  const auth = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [addType, setAddType] = useState<RecordType | null>(null)
  const [isQuickUploadOpen, setIsQuickUploadOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [dropdown, setDropdown] = useState<Dropdown>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(readSidebarPreference)
  const [signOutError, setSignOutError] = useState('')
  const [addInitialDate, setAddInitialDate] = useState<Date | undefined>()
  const profileHasUnsavedChanges = useRef(false)
  const setProfileUnsavedChanges = useCallback((hasChanges: boolean) => {
    profileHasUnsavedChanges.current = hasChanges
  }, [])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const menuName = profileName(auth)
  const email = auth.user?.email ?? auth.session?.user.email ?? 'Browser-local demo'
  const initials = initialsFor(menuName)
  const routeInfo = pathTitles[location.pathname] ?? { breadcrumb: 'Workspace', title: 'CareerOS' }
  const query = search.trim().toLowerCase()

  useEffect(() => {
    try {
      localStorage.setItem(sidebarStorageKey, String(sidebarCollapsed))
    } catch (error) {
      console.error('CareerOS could not save the sidebar preference.', error)
    }
  }, [sidebarCollapsed])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdown(null)
        setSidebarOpen(false)
        setIsCommandPaletteOpen(false)
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
      }
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('[data-app-menu]')) setDropdown(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  const results = useMemo(() => {
    if (query.length < 2) return []
    const matches = [
      ...data.companies.filter((item) => item.name.toLowerCase().includes(query)).map((item) => ({ label: item.name, detail: 'Company', path: '/companies' })),
      ...data.contacts.filter((item) => item.name.toLowerCase().includes(query) || getCompanyName(data, item.companyId).toLowerCase().includes(query)).map((item) => ({ label: item.name, detail: `Contact · ${getCompanyName(data, item.companyId)}`, path: '/contacts' })),
      ...data.applications.filter((item) => item.jobTitle.toLowerCase().includes(query) || getCompanyName(data, item.companyId).toLowerCase().includes(query)).map((item) => ({ label: item.jobTitle, detail: `Application · ${getCompanyName(data, item.companyId)}`, path: '/applications' })),
    ]
    return matches.slice(0, 6)
  }, [data, query])

  const toggleDropdown = (next: Exclude<Dropdown, null>) => {
    setDropdown((current) => current === next ? null : next)
  }

  const mayLeaveProfile = () => !profileHasUnsavedChanges.current
    || window.confirm('You have unsaved profile changes. Leave this page and discard them?')

  const navigateSafely = (path: string) => {
    if (!mayLeaveProfile()) return false
    navigate(path)
    return true
  }

  const handleNavigationClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!mayLeaveProfile()) event.preventDefault()
    else closeNavigation()
  }

  const goToSearch = (path: string) => {
    if (!navigateSafely(`${path}?q=${encodeURIComponent(search.trim())}`)) return
    setSearch('')
  }

  const openAdd = (type: RecordType, initialDate?: Date) => {
    setAddInitialDate(initialDate)
    setAddType(type)
    setDropdown(null)
  }

  const signOut = async () => {
    if (!mayLeaveProfile()) return
    setSignOutError('')
    try {
      await auth.signOut()
      setDropdown(null)
      navigate('/auth/login', { replace: true })
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Could not sign out. Please try again.')
    }
  }

  const closeNavigation = () => setSidebarOpen(false)
  const uncompletedTasksCount = data.tasks.filter((task) => !task.done).length

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {sidebarOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={closeNavigation} />}

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        {/* Brand Row */}
        <div className="brand-row">
          <Link className="brand-home" to="/dashboard" aria-label="CareerOS overview" onClick={closeNavigation}>
            <span className="brand-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path d="M12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
              </svg>
            </span>
            <span className="brand-name">CareerOS</span>
          </Link>
          <button
            className="sidebar-collapse icon-button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button className="mobile-close icon-button" aria-label="Close navigation" onClick={closeNavigation}>
            <X size={17} />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="workspace-switcher">
          <span className="workspace-avatar">{auth.dataMode === 'demo' ? 'D' : initials.slice(0, 1)}</span>
          <span className="workspace-copy">
            <strong>{auth.dataMode === 'demo' ? 'Demo workspace' : 'Personal workspace'}</strong>
            <small>{auth.dataMode === 'demo' ? 'Saved in this browser' : 'Private workspace'}</small>
          </span>
        </div>

        {/* Main Navigation links */}
        <div className="sidebar-navigation">
          <div className="sidebar-section-label">Workspace</div>
          <nav className="primary-nav" aria-label="Main navigation">
            {navigation.map(({ label, to, icon: Icon, hasDot }) => {
              const isOverview = to === '/dashboard' || to === '/'
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={isOverview}
                  title={label}
                  aria-label={label}
                  onClick={handleNavigationClick}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                  {hasDot && <span className="nav-dot" aria-hidden="true" />}
                  {label === 'Tasks' && uncompletedTasksCount > 0 && (
                    <span className="nav-count">{uncompletedTasksCount}</span>
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* Lower section links (Reference Image 4) */}
          <div className="sidebar-section-label" style={{ marginTop: '16px' }}>System</div>
          <nav className="primary-nav" aria-label="Secondary navigation">
            <button
              className={`nav-link text-left w-full ${dropdown === 'notifications' ? 'active' : ''}`}
              title="Notifications"
              aria-label="View notifications"
              onClick={() => toggleDropdown('notifications')}
            >
              <Bell size={18} strokeWidth={1.8} />
              <span>Notifications</span>
            </button>
            <NavLink
              to="/settings"
              title="Settings"
              aria-label="Settings"
              onClick={handleNavigationClick}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Settings size={18} strokeWidth={1.8} />
              <span>Settings</span>
            </NavLink>
            <a
              href="mailto:hello@careeros.example"
              className="nav-link"
              title="Help & Support"
              aria-label="Help & Support"
            >
              <CircleHelp size={18} strokeWidth={1.8} />
              <span>Help</span>
            </a>
          </nav>
        </div>

        {/* Bottom Profile Row */}
        <div className="sidebar-bottom">
          <div className="sidebar-user-row">
            <div className="sidebar-profile-wrap" data-app-menu>
              <button
                className="user-card"
                aria-label="Open sidebar profile menu"
                aria-expanded={dropdown === 'profile-sidebar'}
                aria-haspopup="menu"
                onClick={() => toggleDropdown('profile-sidebar')}
              >
                <span className="user-avatar">{initials}</span>
                <span className="user-copy">
                  <strong>{menuName}</strong>
                  <small>{email}</small>
                </span>
                <ChevronDown size={15} />
              </button>
              {dropdown === 'profile-sidebar' && (
                <ProfileMenu
                  name={menuName}
                  email={email}
                  loading={auth.loading}
                  hasSession={Boolean(auth.session)}
                  signOutError={signOutError}
                  onNavigate={(path) => {
                    if (navigateSafely(path)) {
                      setDropdown(null)
                      closeNavigation()
                    }
                  }}
                  onSignOut={() => { void signOut() }}
                />
              )}
            </div>
            <Link
              className="sidebar-settings icon-button"
              to="/settings"
              aria-label="Settings"
              title="Settings"
              onClick={handleNavigationClick}
            >
              <Settings size={17} />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu icon-button"
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <span className="mobile-menu-lines" />
            </button>
            <div className="breadcrumbs-container">
              <span className="breadcrumb-muted">{routeInfo.breadcrumb}</span>
              <span className="breadcrumb-slash">/</span>
              <span className="breadcrumb-current">{routeInfo.title}</span>
            </div>
          </div>

          <div className="topbar-actions">
            {/* Global Search Bar (clicking triggers palette) */}
            <div className="global-search" onClick={() => setIsCommandPaletteOpen(true)}>
              <Search size={16} />
              <input
                ref={searchInputRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && search.trim()) {
                    goToSearch(results[0]?.path ?? '/applications')
                  }
                }}
                onFocus={() => {
                  if (window.innerWidth > 640) setIsCommandPaletteOpen(true)
                }}
                placeholder="Search..."
                aria-label="Search companies, contacts, applications"
              />
              <kbd className="search-kbd">Ctrl + K</kbd>
              {query.length >= 2 && !isCommandPaletteOpen && (
                <div className="search-results">
                  {results.length ? (
                    results.map((result) => (
                      <button key={`${result.detail}-${result.label}`} onClick={() => goToSearch(result.path)}>
                        <Search size={14} />
                        <span>
                          <strong>{result.label}</strong>
                          <small>{result.detail}</small>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p>No matches found</p>
                  )}
                </div>
              )}
            </div>

            {/* Quick Add Button */}
            <div className="quick-add-wrap" data-app-menu>
              <button
                className="button button-primary quick-add-button"
                aria-expanded={dropdown === 'quick-add'}
                aria-haspopup="menu"
                onClick={() => toggleDropdown('quick-add')}
              >
                <Plus size={16} /> <span>Add new</span>
              </button>
              {dropdown === 'quick-add' && (
                <div className="quick-add-menu" role="menu">
                  {addOptions.map(({ type, label, icon: Icon }) => (
                    <button role="menuitem" key={type} onClick={() => openAdd(type)}>
                      <Icon size={16} /> <span>{label}</span>
                      <Plus size={13} className="quick-add-item-plus" />
                    </button>
                  ))}
                  <div style={{ height: '1px', background: 'var(--line)', margin: '4px 0' }} />
                  <button
                    role="menuitem"
                    onClick={() => {
                      setDropdown(null)
                      navigate('/vault/jobs')
                    }}
                  >
                    <FileText size={16} /> <span>Save Job Description</span>
                    <Plus size={13} className="quick-add-item-plus" />
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setDropdown(null)
                      setIsQuickUploadOpen(true)
                    }}
                  >
                    <UploadCloud size={16} /> <span>Upload Document</span>
                    <Plus size={13} className="quick-add-item-plus" />
                  </button>
                </div>
              )}
            </div>

            {/* Direct Messages / Mail Icon */}
            <button
              className="icon-button topbar-mail-button hidden sm:flex"
              aria-label="Inbox"
              title="Career Inbox"
              onClick={() => navigateSafely('/tasks')}
            >
              <Mail size={17} />
            </button>

            {/* Theme Toggle */}
            <button
              className="icon-button theme-toggle"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`${theme === 'light' ? 'Dark' : 'Light'} mode`}
              onClick={toggleTheme}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            {/* Notifications Popover */}
            <div className="notice-wrap" data-app-menu>
              <button
                className={`icon-button notification-button ${dropdown === 'notifications' ? 'notice-active' : ''}`}
                aria-label="Notifications"
                aria-expanded={dropdown === 'notifications'}
                aria-haspopup="dialog"
                onClick={() => toggleDropdown('notifications')}
              >
                <Bell size={17} />
                <span className="notification-dot" />
              </button>
              {dropdown === 'notifications' && (
                <div className="notification-popover" role="dialog" aria-label="Notifications">
                  <strong>You’re all caught up</strong>
                  <p>Updates about upcoming interviews, task deadlines, and follow-ups will appear here.</p>
                  <button
                    onClick={() => {
                      if (navigateSafely('/calendar')) setDropdown(null)
                    }}
                  >
                    View calendar <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>

            {/* Top Profile Avatar Menu */}
            <div className="top-profile-wrap" data-app-menu>
              <button
                className="top-avatar"
                aria-label="Open profile menu"
                aria-expanded={dropdown === 'profile-top'}
                aria-haspopup="menu"
                onClick={() => toggleDropdown('profile-top')}
              >
                {initials}
              </button>
              {dropdown === 'profile-top' && (
                <ProfileMenu
                  name={menuName}
                  email={email}
                  loading={auth.loading}
                  hasSession={Boolean(auth.session)}
                  signOutError={signOutError}
                  onNavigate={(path) => {
                    if (navigateSafely(path)) setDropdown(null)
                  }}
                  onSignOut={() => { void signOut() }}
                />
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="page-content pb-20 md:pb-8">
          {dataError ? (
            <section className="data-error" role="alert">
              <h2>Workspace data unavailable</h2>
              <p>{dataError}</p>
              <button className="button button-secondary" onClick={retryDataLoad}>
                {dataRetryLabel}
              </button>
            </section>
          ) : dataLoading ? (
            <div className="workspace-loading" role="status">
              <span className="loading-spinner" /> Loading your workspace…
            </div>
          ) : (
            <Outlet context={{ openAdd, setProfileUnsavedChanges }} />
          )}
        </div>

        {/* Application Footer */}
        <footer className="app-footer">
          <span>CareerOS <span className="footer-dot">·</span> Your personal career operating system</span>
          <a href="mailto:hello@careeros.example">
            <CircleHelp size={14} /> Help & Support
          </a>
        </footer>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileNav
        onOpenMenu={() => setSidebarOpen(true)}
        taskCount={uncompletedTasksCount}
      />

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        data={data}
        onOpenAdd={(type) => {
          setIsCommandPaletteOpen(false)
          openAdd(type)
        }}
      />

      {/* Add Record & Upload Dialogs */}
      {addType && (
        <RecordDialog
          type={addType}
          initialDate={addInitialDate}
          onClose={() => {
            setAddType(null)
            setAddInitialDate(undefined)
          }}
        />
      )}
      {isQuickUploadOpen && (
        <VaultUploadDialog
          onClose={() => setIsQuickUploadOpen(false)}
          onSuccess={() => setIsQuickUploadOpen(false)}
        />
      )}
    </div>
  )
}

function ProfileMenu({
  name,
  email,
  loading,
  hasSession,
  signOutError,
  onNavigate,
  onSignOut,
}: {
  name: string
  email: string
  loading: boolean
  hasSession: boolean
  signOutError: string
  onNavigate: (path: string) => void
  onSignOut: () => void
}) {
  return (
    <div className="profile-menu" role="menu">
      <div className="profile-menu-identity">
        <span className="user-avatar">{initialsFor(name)}</span>
        <span>
          <strong>{name}</strong>
          <small>{email}</small>
        </span>
      </div>
      <button role="menuitem" onClick={() => onNavigate('/profile')}>
        <Users size={15} /> View profile
      </button>
      <button role="menuitem" onClick={() => onNavigate('/settings')}>
        <Settings size={15} /> Settings
      </button>
      {loading ? (
        <p className="auth-message" role="status">
          Restoring your session…
        </p>
      ) : hasSession ? (
        <button role="menuitem" onClick={onSignOut}>
          <LogOut size={15} /> Sign out
        </button>
      ) : (
        <div className="profile-auth-links">
          <Link role="menuitem" to="/auth/login">
            Sign in
          </Link>
          <Link role="menuitem" to="/auth/signup">
            Create account
          </Link>
        </div>
      )}
      {signOutError && (
        <p className="form-error" role="alert">
          {signOutError}
        </p>
      )}
    </div>
  )
}
