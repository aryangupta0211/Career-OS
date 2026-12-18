import { createContext, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { careerOsApi } from '@/services/api/client'
import { cacheWorkspaceData, getCachedWorkspaceData } from '@/services/sync/offlineDb'
import { useAuth } from './AuthProvider'
import type { CareerData } from '@/types'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
})

const QueryBridgeContext = createContext<QueryClient>(queryClient)

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryBridgeContext.Provider value={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </QueryBridgeContext.Provider>
  )
}

export function getMobileQueryClient() {
  return queryClient
}

const emptyWorkspace: CareerData = {
  companies: [],
  applications: [],
  contacts: [],
  tasks: [],
  events: [],
  activities: [],
}

export function useWorkspaceData() {
  const { session, internalUser } = useAuth()
  const token = session?.access_token ?? null
  const userId = internalUser?.id ?? session?.user.id ?? null

  const query = useQuery({
    queryKey: ['workspace-data', userId],
    enabled: Boolean(token && userId),
    queryFn: async () => {
      if (!token || !userId) return { data: emptyWorkspace, lastSyncedAt: null as string | null, fromCache: false }
      try {
        const fresh = await careerOsApi.getWorkspaceData(token)
        const syncedAt = await cacheWorkspaceData(userId, fresh).catch(() => new Date().toISOString())
        return { data: fresh, lastSyncedAt: syncedAt, fromCache: false }
      } catch (error) {
        const cached = await getCachedWorkspaceData(userId).catch(() => null)
        if (cached) {
          return { data: cached.data, lastSyncedAt: cached.lastSyncedAt, fromCache: true }
        }
        throw error
      }
    },
  })

  return {
    data: query.data?.data ?? emptyWorkspace,
    lastSyncedAt: query.data?.lastSyncedAt ?? null,
    fromCache: query.data?.fromCache ?? false,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error instanceof Error ? query.error.message : '',
    refetch: query.refetch,
  }
}

export function useProfileData() {
  const { session, internalUser } = useAuth()
  const token = session?.access_token ?? null
  const userId = internalUser?.id ?? session?.user.id ?? null

  return useQuery({
    queryKey: ['profile', userId],
    enabled: Boolean(token && userId),
    queryFn: async () => {
      if (!token) throw new Error('Not authenticated')
      const res = await careerOsApi.getProfile(token)
      return res.profile
    },
  })
}

export function useInvalidateWorkspace() {
  return async () => {
    await queryClient.invalidateQueries({ queryKey: ['workspace-data'] })
  }
}
