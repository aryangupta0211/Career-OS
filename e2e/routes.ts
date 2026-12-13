export interface RouteCase {
  path: string
  label: string
  heading: RegExp
  access: 'public' | 'demo-workspace' | 'fallback'
}

export const registeredRoutes: RouteCase[] = [
  { path: '/', label: 'Landing page', heading: /Take control of your career journey/i, access: 'public' },
  { path: '/auth', label: 'Auth redirect', heading: /Welcome back/i, access: 'public' },
  { path: '/auth/login', label: 'Sign in', heading: /Welcome back/i, access: 'public' },
  { path: '/auth/signup', label: 'Sign up', heading: /Create your account/i, access: 'public' },
  { path: '/auth/forgot-password', label: 'Password reset request', heading: /Reset your password/i, access: 'public' },
  { path: '/auth/recovery', label: 'Password recovery', heading: /Choose a new password/i, access: 'public' },
  { path: '/auth/confirm', label: 'Email confirmation', heading: /Check your email/i, access: 'public' },
  { path: '/design-system', label: 'Design system showcase', heading: /Design System & Foundation/i, access: 'public' },
  { path: '/dashboard', label: 'Dashboard', heading: /Good (morning|afternoon|evening)/i, access: 'demo-workspace' },
  { path: '/applications', label: 'Applications', heading: /^Applications$/i, access: 'demo-workspace' },
  { path: '/companies', label: 'Companies', heading: /^Companies$/i, access: 'demo-workspace' },
  { path: '/contacts', label: 'Contacts', heading: /^Contacts$/i, access: 'demo-workspace' },
  { path: '/tasks', label: 'Tasks', heading: /Tasks & follow-ups/i, access: 'demo-workspace' },
  { path: '/calendar', label: 'Calendar', heading: /^Calendar$/i, access: 'demo-workspace' },
  { path: '/planner', label: 'Career Planner', heading: /^Career Planner$/i, access: 'demo-workspace' },
  { path: '/settings', label: 'Settings', heading: /^Settings$/i, access: 'demo-workspace' },
  { path: '/profile', label: 'Profile', heading: /^My profile$/i, access: 'demo-workspace' },
  { path: '/vault', label: 'Vault overview', heading: /Career Document Vault/i, access: 'demo-workspace' },
  { path: '/vault/resumes', label: 'Vault resumes', heading: /Career Document Vault/i, access: 'demo-workspace' },
  { path: '/vault/jobs', label: 'Vault job descriptions', heading: /Career Document Vault/i, access: 'demo-workspace' },
  { path: '/vault/all', label: 'Vault documents', heading: /Career Document Vault/i, access: 'demo-workspace' },
  { path: '/vault/trash', label: 'Vault trash', heading: /Career Document Vault/i, access: 'demo-workspace' },
  { path: '/vault/matcher', label: 'Vault resume matcher', heading: /Career Document Vault/i, access: 'demo-workspace' },
]

export const unregisteredPaths = ['/features', '/about', '/pricing', '/overview', '/notifications']

