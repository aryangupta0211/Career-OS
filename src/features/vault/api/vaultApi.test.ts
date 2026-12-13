// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn()

vi.mock('../../../shared/api/supabase', () => ({ getDataMode: () => 'api' }))

import { vaultApi } from './vaultApi'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  fetchMock.mockReset()
})

describe('Vault file content requests', () => {
  it('fetches previews with the bearer header and never puts it in the URL', async () => {
    const blob = new Blob(['preview'])
    fetchMock.mockResolvedValue({ ok: true, blob: async () => blob })
    vi.stubGlobal('fetch', fetchMock)

    await expect(vaultApi.getPreviewBlob('file-1', 'unit-test-access-token')).resolves.toBe(blob)

    expect(fetchMock).toHaveBeenCalledWith('/api/vault/files/file-1/content', {
      headers: { Authorization: 'Bearer unit-test-access-token' },
    })
    expect(String(fetchMock.mock.calls[0]?.[0])).not.toContain('unit-test-access-token')
  })

  it('surfaces expired-session and server errors from preview requests', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => 'application/json' },
      text: async () => JSON.stringify({ error: { message: 'Authentication required.' } }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(vaultApi.getPreviewBlob('file-1', 'expired-token')).rejects.toThrow('Authentication required.')
    expect(String(fetchMock.mock.calls[0]?.[0])).not.toContain('expired-token')
  })

  it('downloads through an authenticated request and revokes its temporary object URL', async () => {
    const blob = new Blob(['download'])
    const createObjectURL = vi.fn(() => 'blob:download')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    fetchMock.mockResolvedValue({ ok: true, blob: async () => blob })
    vi.useFakeTimers()

    await vaultApi.downloadFile('file-1', 'resume.pdf', 'unit-test-access-token')

    expect(fetchMock).toHaveBeenCalledWith('/api/vault/files/file-1/download', {
      headers: { Authorization: 'Bearer unit-test-access-token' },
    })
    expect(createObjectURL).toHaveBeenCalledWith(blob)
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce()
    expect(revokeObjectURL).not.toHaveBeenCalled()
    await vi.runOnlyPendingTimersAsync()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:download')
  })

  it('surfaces failed download requests without opening a token-bearing URL', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => 'application/json' },
      text: async () => JSON.stringify({ error: { message: 'Authentication required.' } }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(vaultApi.downloadFile('file-1', 'resume.pdf', 'expired-token')).rejects.toThrow('Authentication required.')
    expect(String(fetchMock.mock.calls[0]?.[0])).not.toContain('expired-token')
  })
})
