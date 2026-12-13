import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { getDataMode, getSupabaseClient, isSupabaseConfigured } from '../../shared/api/supabase'
import { apiErrorCode, apiErrorMessage, readJsonBody } from '../../shared/api/api'
import { AuthContext, type ApplicationUser, type AuthContextValue } from './auth-context'
import { safeWorkspaceReturnPath } from '../../shared/auth/safeReturnPath'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const dataMode = getDataMode()
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [authError, setAuthError] = useState('')
  const [provisioned, setProvisioned] = useState<{ identityId: string; user: ApplicationUser } | null>(null)
  const [provisionFailure, setProvisionFailure] = useState<{ identityId: string; code?: string; message: string } | null>(null)
  const [provisionAttempt, setProvisionAttempt] = useState(0)
  const currentIdentity = useRef<string | null>(null)
  const sessionIdentityId = session?.user.id
  const accessToken = session?.access_token

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true
    let unsubscribe: (() => void) | undefined
    const syncSession = (nextSession: Session | null) => {
      const identityId = nextSession?.user.id ?? null
      if (identityId !== currentIdentity.current) {
        queryClient.clear()
        setProvisioned(null)
        setProvisionFailure(null)
        currentIdentity.current = identityId
      }
      setSession(nextSession)
      setAuthError('')
      setLoading(false)
    }
    void getSupabaseClient().then(async (client) => {
      if (!active) return
      const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (active) syncSession(nextSession)
      })
      unsubscribe = () => subscription.unsubscribe()
      const { data, error } = await client.auth.getSession()
      if (error) throw error
      if (active) syncSession(data.session)
    }).catch((error: unknown) => {
      if (!active) return
      setAuthError(messageOf(error))
      setLoading(false)
    })

    return () => {
      active = false
      unsubscribe?.()
    }
  }, [queryClient])

  useEffect(() => {
    if (!sessionIdentityId || !accessToken || dataMode !== 'api' || !isSupabaseConfigured || provisioned?.identityId === sessionIdentityId) return

    let active = true
      void fetch('/api/auth/provision', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      }).then(async (response) => {
        const body = await readJsonBody(response)
        if (!response.ok) {
          const code = apiErrorCode(body)
          const message = apiErrorMessage(body, `Account setup failed (${response.status}).`)
          if (active) setProvisionFailure({ identityId: sessionIdentityId, code, message })
          return
        }
        if (typeof body !== 'object' || body === null || !('user' in body) || typeof body.user !== 'object' || body.user === null) {
          throw new Error('The server returned an invalid account response.')
        }
        const candidate = body.user
        if (!('id' in candidate) || typeof candidate.id !== 'string'
          || !('name' in candidate) || typeof candidate.name !== 'string'
          || !('email' in candidate) || typeof candidate.email !== 'string') {
          throw new Error('The server returned an invalid account response.')
        }
        if (active) setProvisioned({
          identityId: sessionIdentityId,
          user: { id: candidate.id, name: candidate.name, email: candidate.email },
        })
      }).catch((error: unknown) => {
        if (active) setProvisionFailure({ identityId: sessionIdentityId, message: messageOf(error) })
      })
    return () => { active = false }
  }, [accessToken, dataMode, provisionAttempt, provisioned?.identityId, sessionIdentityId])

  const sessionEmail = session?.user.email ?? ''
  const metadataName = session?.user.user_metadata?.full_name
  const sessionName = typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : sessionEmail.split('@')[0] || 'CareerOS user'
  const sessionUser = session
    ? { id: session.user.id, name: sessionName, email: sessionEmail }
    : null
  const user = session && provisioned?.identityId === session.user.id
    ? provisioned.user
    : dataMode === 'demo' ? sessionUser : null
  const provisioningError = session && provisionFailure?.identityId === session.user.id ? provisionFailure.message : ''
  const provisioningErrorCode = session && provisionFailure?.identityId === session.user.id ? provisionFailure.code : undefined
  const provisioning = dataMode === 'api' && Boolean(session) && !user && !provisioningError

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user,
    loading,
    provisioning,
    authError,
    provisioningError,
    provisioningErrorCode,
    dataMode,
    signUp: async (name, email, password) => {
      const client = await getSupabaseClient()
      const { error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
          data: { full_name: name.trim() },
        },
      })
      if (error) throw error
    },
    signIn: async (email, password) => {
      const client = await getSupabaseClient()
      const { error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
    },
    signInWithGoogle: async (nextPath = '/dashboard') => {
      const client = await getSupabaseClient()
      const safeNext = safeWorkspaceReturnPath(nextPath)
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(safeNext)}` },
      })
      if (error) throw error
    },
    verifyOtp: async (email: string, token: string) => {
      const client = await getSupabaseClient()
      if (typeof client.auth.verifyOtp !== 'function') {
        throw new Error('OTP verification is not configured in this environment.')
      }
      const { error } = await client.auth.verifyOtp({
        email,
        token,
        type: 'email',
      })
      if (error) throw error
    },
    resendVerificationEmail: async (email: string) => {
      const client = await getSupabaseClient()
      if (typeof client.auth.resend !== 'function') {
        throw new Error('Resending verification email is not configured in this environment.')
      }
      const { error } = await client.auth.resend({
        type: 'signup',
        email,
      })
      if (error) throw error
    },
    requestPasswordReset: async (email) => {
      const client = await getSupabaseClient()
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/recovery`,
      })
      if (error) throw error
    },
    updatePassword: async (password) => {
      const client = await getSupabaseClient()
      const { error } = await client.auth.updateUser({ password })
      if (error) throw error
    },
    updateDisplayName: async (name) => {
      const client = await getSupabaseClient()
      const { error } = await client.auth.updateUser({ data: { full_name: name.trim() } })
      if (error) throw error
    },
    signOut: async () => {
      const client = await getSupabaseClient()
      const { error } = await client.auth.signOut()
      if (error) throw error
      queryClient.clear()
      setProvisioned(null)
      setProvisionFailure(null)
    },
    retryProvisioning: () => {
      setProvisionFailure(null)
      setProvisionAttempt((attempt) => attempt + 1)
    },
  }), [authError, dataMode, loading, provisioning, provisioningError, provisioningErrorCode, queryClient, session, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
