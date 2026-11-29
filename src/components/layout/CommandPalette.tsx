import { useEffect, useRef, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  BriefcaseBusiness,
  Building2,
  Users,
  CheckSquare,
  CalendarDays,
  FolderArchive,
  Settings,
  Sparkles,
  Plus,
  ArrowRight,
  X,
  FileText,
} from 'lucide-react'
import type { CareerData, RecordType } from '../../types'
import { getCompanyName } from '../../data/demo'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  data: CareerData
  onOpenAdd: (type: RecordType) => void
}

interface CommandItem {
  id: string
  label: string
  detail?: string
  category: 'Applications' | 'Companies' | 'Contacts' | 'Tasks' | 'Navigation' | 'Actions'
  icon: typeof Search
  action: () => void
}

export function CommandPalette({ isOpen, onClose, data, onOpenAdd }: CommandPaletteProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  // Build searchable items
  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase()

    const navItems: CommandItem[] = [
      { id: 'nav-overview', label: 'Dashboard & Overview', detail: 'Main dashboard', category: 'Navigation', icon: Sparkles, action: () => navigate('/') },
      { id: 'nav-apps', label: 'Applications Pipeline', detail: 'Track job applications', category: 'Navigation', icon: BriefcaseBusiness, action: () => navigate('/applications') },
      { id: 'nav-companies', label: 'Target Companies', detail: 'View companies directory', category: 'Navigation', icon: Building2, action: () => navigate('/companies') },
      { id: 'nav-contacts', label: 'Professional Contacts', detail: 'Network & recruiter directory', category: 'Navigation', icon: Users, action: () => navigate('/contacts') },
      { id: 'nav-tasks', label: 'Tasks & Deadlines', detail: 'Upcoming milestones', category: 'Navigation', icon: CheckSquare, action: () => navigate('/tasks') },
      { id: 'nav-calendar', label: 'Calendar Schedule', detail: 'Interviews and deadlines', category: 'Navigation', icon: CalendarDays, action: () => navigate('/calendar') },
      { id: 'nav-vault', label: 'Career Vault', detail: 'Resumes & job descriptions', category: 'Navigation', icon: FolderArchive, action: () => navigate('/vault') },
      { id: 'nav-design', label: 'Design System Showcase', detail: 'Brand tokens & component library', category: 'Navigation', icon: Sparkles, action: () => navigate('/design-system') },
      { id: 'nav-settings', label: 'Account Settings', detail: 'Preferences & workspace configuration', category: 'Navigation', icon: Settings, action: () => navigate('/settings') },
    ]

    const actionItems: CommandItem[] = [
      { id: 'act-app', label: 'Create New Application', detail: 'Track a new role in your pipeline', category: 'Actions', icon: Plus, action: () => onOpenAdd('application') },
      { id: 'act-company', label: 'Add Target Company', detail: 'Track a company you want to work at', category: 'Actions', icon: Plus, action: () => onOpenAdd('company') },
      { id: 'act-contact', label: 'Add New Contact', detail: 'Save a recruiter or colleague', category: 'Actions', icon: Plus, action: () => onOpenAdd('contact') },
      { id: 'act-task', label: 'Create Follow-up Task', detail: 'Set a deadline or follow-up note', category: 'Actions', icon: Plus, action: () => onOpenAdd('task') },
      { id: 'act-jd', label: 'Save Job Description', detail: 'Extract skills from JD text in Vault', category: 'Actions', icon: FileText, action: () => navigate('/vault/jobs') },
    ]

    if (!q) {
      return [...navItems.slice(0, 5), ...actionItems.slice(0, 3)]
    }

    const applicationMatches: CommandItem[] = data.applications
      .filter((app) => app.jobTitle.toLowerCase().includes(q) || getCompanyName(data, app.companyId).toLowerCase().includes(q))
      .slice(0, 4)
      .map((app) => ({
        id: `app-${app.id}`,
        label: app.jobTitle,
        detail: `${getCompanyName(data, app.companyId)} · ${app.status}`,
        category: 'Applications',
        icon: BriefcaseBusiness,
        action: () => navigate(`/applications?q=${encodeURIComponent(app.jobTitle)}`),
      }))

    const companyMatches: CommandItem[] = data.companies
      .filter((c) => c.name.toLowerCase().includes(q) || c.industry?.toLowerCase().includes(q))
      .slice(0, 3)
      .map((c) => ({
        id: `comp-${c.id}`,
        label: c.name,
        detail: c.industry || 'Company',
        category: 'Companies',
        icon: Building2,
        action: () => navigate(`/companies?q=${encodeURIComponent(c.name)}`),
      }))

    const contactMatches: CommandItem[] = data.contacts
      .filter((con) => con.name.toLowerCase().includes(q) || getCompanyName(data, con.companyId).toLowerCase().includes(q))
      .slice(0, 3)
      .map((con) => ({
        id: `con-${con.id}`,
        label: con.name,
        detail: `${con.jobTitle} · ${getCompanyName(data, con.companyId)}`,
        category: 'Contacts',
        icon: Users,
        action: () => navigate(`/contacts?q=${encodeURIComponent(con.name)}`),
      }))

    const taskMatches: CommandItem[] = data.tasks
      .filter((t) => t.title.toLowerCase().includes(q))
      .slice(0, 3)
      .map((t) => ({
        id: `task-${t.id}`,
        label: t.title,
        detail: t.dueAt ? `Due ${t.dueAt}` : 'Task',
        category: 'Tasks',
        icon: CheckSquare,
        action: () => navigate('/tasks'),
      }))

    const filteredNav = navItems.filter((item) =>
      item.label.toLowerCase().includes(q) || (item.detail && item.detail.toLowerCase().includes(q))
    )

    const filteredActions = actionItems.filter((item) =>
      item.label.toLowerCase().includes(q) || (item.detail && item.detail.toLowerCase().includes(q))
    )

    return [...applicationMatches, ...companyMatches, ...contactMatches, ...taskMatches, ...filteredNav, ...filteredActions]
  }, [query, data, navigate, onOpenAdd])

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (items[selectedIndex]) {
          items[selectedIndex].action()
          onClose()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, items, selectedIndex, onClose])

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current) return
    const activeEl = listRef.current.querySelector<HTMLElement>('[data-active="true"]')
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' })
    }
  }, [selectedIndex])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/75 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#10101A] border border-[#292936] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-scale-up"
        style={{
          boxShadow: '0 24px 64px -12px rgba(0, 0, 0, 0.8), 0 0 24px rgba(136, 92, 246, 0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1E1E2C] bg-[#141422]">
          <Search size={18} className="text-[#885CF6] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Search applications, companies, contacts, actions, or jump to page..."
            className="w-full bg-transparent text-sm text-[#F5F3FF] placeholder-[#71717A] focus:outline-none"
            aria-label="Search command palette"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-[#71717A] hover:text-[#F5F3FF] transition-colors rounded-md"
              aria-label="Clear query"
            >
              <X size={15} />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono text-[#A1A1AA] bg-[#171722] border border-[#292936] rounded">
            ESC
          </kbd>
        </div>

        {/* Results list */}
        <div ref={listRef} className="overflow-y-auto p-2 space-y-1 flex-1">
          {items.length === 0 ? (
            <div className="py-12 text-center text-[#71717A]">
              <Search size={32} className="mx-auto mb-2 opacity-40 text-[#885CF6]" />
              <p className="text-sm font-medium text-[#A1A1AA]">No matching results found</p>
              <p className="text-xs mt-1">Try searching for a job title, company name, contact, or page.</p>
            </div>
          ) : (
            items.map((item, index) => {
              const Icon = item.icon
              const isSelected = index === selectedIndex

              return (
                <button
                  key={item.id}
                  data-active={isSelected}
                  onClick={() => {
                    item.action()
                    onClose()
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all text-sm group ${
                    isSelected
                      ? 'bg-[#885CF6] text-white shadow-md'
                      : 'text-[#D4D4D8] hover:bg-[#171722] hover:text-white'
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-[#1C1C2B] text-[#A1A1AA] group-hover:text-[#F5F3FF]'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.label}</div>
                    {item.detail && (
                      <div
                        className={`text-xs truncate ${
                          isSelected ? 'text-white/80' : 'text-[#71717A]'
                        }`}
                      >
                        {item.detail}
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : 'bg-[#1E1E2C] text-[#885CF6]'
                    }`}
                  >
                    {item.category}
                  </span>
                  <ArrowRight
                    size={14}
                    className={`transition-opacity shrink-0 ${
                      isSelected ? 'opacity-100 text-white' : 'opacity-0 text-[#71717A]'
                    }`}
                  />
                </button>
              )
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 bg-[#0C0C14] border-t border-[#1E1E2C] flex items-center justify-between text-xs text-[#71717A]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#171722] border border-[#292936] rounded font-mono text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-[#171722] border border-[#292936] rounded font-mono text-[10px]">↓</kbd>
              <span className="ml-1">Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#171722] border border-[#292936] rounded font-mono text-[10px]">↵</kbd>
              <span className="ml-1">Select</span>
            </span>
          </div>
          <span className="text-[#885CF6] font-medium">CareerOS Quick Palette</span>
        </div>
      </div>
    </div>
  )
}
