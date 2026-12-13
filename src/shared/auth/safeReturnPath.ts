const workspaceRoutes = new Set([
  '/dashboard', '/applications', '/companies', '/contacts', '/tasks', '/calendar',
  '/settings', '/profile', '/vault', '/vault/resumes', '/vault/jobs', '/vault/all',
  '/vault/trash', '/vault/matcher',
])

export function safeWorkspaceReturnPath(candidate: unknown): string {
  const fallback = '/dashboard'
  if (typeof candidate !== 'string' || !candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) return fallback
  try {
    const url = new URL(candidate, 'https://careeros.invalid')
    return url.origin === 'https://careeros.invalid' && workspaceRoutes.has(url.pathname)
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback
  } catch {
    return fallback
  }
}
