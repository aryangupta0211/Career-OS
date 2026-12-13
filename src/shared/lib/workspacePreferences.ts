import { format, isValid, parseISO } from 'date-fns'

export interface WorkspacePreferences {
  applicationView: 'board' | 'list'
  dateFormat: 'MMM d, yyyy' | 'yyyy-MM-dd'
  interviewEmails: boolean
  followUpEmails: boolean
}

export const workspacePreferencesKey = 'careeros-preferences-v1'

const defaults: WorkspacePreferences = {
  applicationView: 'board',
  dateFormat: 'MMM d, yyyy',
  interviewEmails: true,
  followUpEmails: true,
}

export function readWorkspacePreferences(): WorkspacePreferences {
  try {
    const raw = localStorage.getItem(workspacePreferencesKey)
    if (!raw) return defaults
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return defaults
    const preferences = value as Record<string, unknown>
    return {
      applicationView: preferences.applicationView === 'list' ? 'list' : 'board',
      dateFormat: preferences.dateFormat === 'yyyy-MM-dd' ? 'yyyy-MM-dd' : 'MMM d, yyyy',
      interviewEmails: typeof preferences.interviewEmails === 'boolean' ? preferences.interviewEmails : true,
      followUpEmails: typeof preferences.followUpEmails === 'boolean' ? preferences.followUpEmails : true,
    }
  } catch (error) {
    console.error('CareerOS could not read workspace preferences.', error)
    return defaults
  }
}

export function saveWorkspacePreferences(preferences: WorkspacePreferences) {
  localStorage.setItem(workspacePreferencesKey, JSON.stringify(preferences))
}

export function formatWorkspaceDate(value: string, fallback = 'MMM d, yyyy') {
  const date = parseISO(value)
  if (!isValid(date)) return 'Date not set'
  const pattern = readWorkspacePreferences().dateFormat === 'yyyy-MM-dd' ? 'yyyy-MM-dd' : fallback
  return format(date, pattern)
}
