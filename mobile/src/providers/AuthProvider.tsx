import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured } from '@/constants/env'
import { careerOsApi } from '@/services/api/client'
import { getSupabaseMobileClient } from '@/services/auth/supabase'
import { clearUserOfflineData } from '@/services/sync/offlineDb'
import { getMobileQueryClient } from './QueryProvider'

export interface InternalUser {
  id: string
  name: string
  email: string
}

interface AuthContextValue {
  session: Session | null
  internalUser: InternalUser | null
  loading: boolean
  provisioning: boolean
  authError: string
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; needsConfirmation?: boolean; error?: string }>
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
  retryProvisioning: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [internalUser, setInternalUser] = useState<InternalUser | null>(null)
  const [loading, setLoading] = useState(() => Boolean(getSupabaseMobileClient()))
  const [provisioning, setProvisioning] = useState(false)
  const [authError, setAuthError] = useState('')

  const syncProvisioning = useCallback(async (nextSession: Session | null) => {
    if (!nextSession?.access_token) {
      setInternalUser(null)
      return
    }
    setProvisioning(true)
    setAuthError('')
    try {
      const result = await careerOsApi.provisionAccount(nextSession.access_token)
      setInternalUser(result.user)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to verify CareerOS account.'
      setAuthError(message)
    } finally {
      setProvisioning(false)
    }
  }, [])

  useEffect(() => {
    const supabase = getSupabaseMobileClient()
    if (!supabase) return

    let mounted = true
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      setSession(data.session)
      if (data.session) await syncProvisioning(data.session)
      if (mounted) setLoading(false)
    }).catch(() => {
      if (mounted) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      if (nextSession) {
        void syncProvisioning(nextSession)
      } else {
        setInternalUser(null)
      }
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [syncProvisioning])

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseMobileClient()
    if (!supabase) return { ok: false, error: 'Supabase Auth is not configured in mobile/.env.' }
    setAuthError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) {
      setAuthError(error.message)
      return { ok: false, error: error.message }
    }
    if (data.session) {
      await syncProvisioning(data.session)
    }
    return { ok: true }
  }, [syncProvisioning])

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const supabase = getSupabaseMobileClient()
    if (!supabase) return { ok: false, error: 'Supabase Auth is not configured in mobile/.env.' }
    setAuthError('')
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim() },
      },
    })
    if (error) {
      setAuthError(error.message)
      return { ok: false, error: error.message }
    }
    if (!data.session) {
      return { ok: true, needsConfirmation: true }
    }
    await syncProvisioning(data.session)
    return { ok: true, needsConfirmation: false }
  }, [syncProvisioning])

  const requestPasswordReset = useCallback(async (email: string) => {
    const supabase = getSupabaseMobileClient()
    if (!supabase) return { ok: false, error: 'Supabase Auth is not configured.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim())
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  }, [])

  const signOut = useCallback(async () => {
    const userId = internalUser?.id ?? session?.user.id
    const supabase = getSupabaseMobileClient()
    if (supabase) {
      await supabase.auth.signOut().catch(() => {})
    }
    await clearUserOfflineData(userId).catch(() => {})
    getMobileQueryClient().clear()
    setSession(null)
    setInternalUser(null)
    setAuthError('')
  }, [internalUser?.id, session?.user.id])

  const retryProvisioning = useCallback(async () => {
    await syncProvisioning(session)
  }, [session, syncProvisioning])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    internalUser,
    loading,
    provisioning,
    authError,
    isConfigured: isSupabaseConfigured,
    signIn,
    signUp,
    requestPasswordReset,
    signOut,
    retryProvisioning,
  }), [session, internalUser, loading, provisioning, authError, signIn, signUp, requestPasswordReset, signOut, retryProvisioning])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
