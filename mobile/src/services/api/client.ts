import { mobileEnv } from '@/constants/env'
import type {
  CareerData,
  RecordKind,
  UserProfile,
  VaultFile,
  VaultStorageSummary,
} from '@/types'

export class ApiClientError extends Error {
  readonly status: number
  readonly code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
  }
}

const REQUEST_TIMEOUT_MS = 15_000

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
    token?: string | null
    body?: unknown
    isFormData?: boolean
  } = {},
): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  const headers: Record<string, string> = {}
  if (options.token) headers.Authorization = `Bearer ${options.token}`
  if (options.body !== undefined && !options.isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  try {
    const response = await fetch(`${mobileEnv.apiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined
        ? undefined
        : options.isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
      signal: controller.signal,
    })

    if (response.status === 204 || response.status === 205) {
      return undefined as T
    }

    const text = await response.text()
    let parsed: unknown = undefined
    if (text.trim()) {
      try {
        parsed = JSON.parse(text) as unknown
      } catch {
        throw new ApiClientError('The server returned an invalid JSON response.', response.status)
      }
    }

    if (!response.ok) {
      const errorObj = typeof parsed === 'object' && parsed !== null && 'error' in parsed
        ? (parsed as { error?: unknown }).error
        : undefined
      const message = typeof errorObj === 'object' && errorObj !== null && 'message' in errorObj && typeof errorObj.message === 'string'
        ? errorObj.message
        : typeof errorObj === 'string'
          ? errorObj
          : `Request failed with status ${response.status}.`
      const code = typeof errorObj === 'object' && errorObj !== null && 'code' in errorObj && typeof errorObj.code === 'string'
        ? errorObj.code
        : undefined
      throw new ApiClientError(message, response.status, code)
    }

    return parsed as T
  } catch (error) {
    if (error instanceof ApiClientError) throw error
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiClientError('Request timed out. Check your connection and try again.', 408, 'TIMEOUT')
    }
    throw new ApiClientError('Unable to reach CareerOS API. Check your network connection.', 0, 'NETWORK_ERROR')
  } finally {
    clearTimeout(timeoutId)
  }
}

export const careerOsApi = {
  getHealth: () =>
    apiRequest<{ status: string; service: string; mode: string; database: string }>('/api/health'),

  provisionAccount: (token: string) =>
    apiRequest<{ user: { id: string; name: string; email: string } }>('/api/auth/provision', {
      method: 'POST',
      token,
    }),

  getWorkspaceData: (token: string) =>
    apiRequest<CareerData>('/api/data', { token }),

  createRecord: (token: string, kind: RecordKind, payload: Record<string, unknown>) =>
    apiRequest<{ id: string }>(`/api/data/${kind}`, {
      method: 'POST',
      token,
      body: payload,
    }),

  updateRecord: (token: string, kind: RecordKind, id: string, payload: Record<string, unknown>) =>
    apiRequest<void>(`/api/data/${kind}/${id}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  deleteRecord: (token: string, kind: RecordKind, id: string) =>
    apiRequest<void>(`/api/data/${kind}/${id}`, {
      method: 'DELETE',
      token,
    }),

  getProfile: (token: string) =>
    apiRequest<{ profile: UserProfile }>('/api/profile', { token }),

  updateProfile: (token: string, profile: Omit<UserProfile, 'email'>) =>
    apiRequest<{ profile: UserProfile }>('/api/profile', {
      method: 'PATCH',
      token,
      body: profile,
    }),

  getVaultFiles: (token: string, params?: { status?: string; category?: string; q?: string }) => {
    const query = new URLSearchParams()
    if (params?.status) query.set('status', params.status)
    if (params?.category && params.category !== 'ALL') query.set('category', params.category)
    if (params?.q) query.set('q', params.q)
    const qs = query.toString()
    return apiRequest<{ files: VaultFile[] }>(`/api/vault/files${qs ? `?${qs}` : ''}`, { token })
  },

  getVaultStorageSummary: (token: string) =>
    apiRequest<VaultStorageSummary>('/api/vault/storage/summary', { token }),

  getVaultPreviewUrl: (token: string, fileId: string) =>
    apiRequest<{ url: string; expiresIn?: number }>(`/api/vault/files/${fileId}/preview-url`, { token }),

  getVaultDownloadUrl: (token: string, fileId: string) =>
    apiRequest<{ url: string; expiresIn?: number }>(`/api/vault/files/${fileId}/download-url`, { token }),

  uploadVaultFile: (token: string, formData: FormData) =>
    apiRequest<{ file: VaultFile }>('/api/vault/files/upload', {
      method: 'POST',
      token,
      body: formData,
      isFormData: true,
    }),

  trashVaultFile: (token: string, fileId: string) =>
    apiRequest<void>(`/api/vault/files/${fileId}`, {
      method: 'DELETE',
      token,
    }),

  restoreVaultFile: (token: string, fileId: string) =>
    apiRequest<{ file: VaultFile }>(`/api/vault/files/${fileId}/restore`, {
      method: 'POST',
      token,
    }),
}
