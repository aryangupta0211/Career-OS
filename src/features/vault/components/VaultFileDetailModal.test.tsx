// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VaultFile } from '../../../shared/types'

const mocks = vi.hoisted(() => ({
  getPreviewBlob: vi.fn(),
}))

vi.mock('../api/vaultApi', () => ({
  vaultApi: {
    getPreviewBlob: mocks.getPreviewBlob,
    downloadFile: vi.fn(),
    deleteFile: vi.fn(),
    updateFile: vi.fn(),
  },
}))
vi.mock('../../../app/providers/auth-context', () => ({
  useAuth: () => ({ session: { access_token: 'unit-test-access-token' } }),
}))
vi.mock('../../../app/providers/useCareerData', () => ({
  useCareerData: () => ({ data: { companies: [], applications: [] } }),
}))

import { VaultFileDetailModal } from './VaultFileDetailModal'

const file = {
  id: 'file-1',
  originalFilename: 'resume.pdf',
  displayName: 'Resume',
  storagePath: 'user/file-1/resume.pdf',
  mimeType: 'application/pdf',
  extension: '.pdf',
  fileSizeBytes: 120,
  category: 'RESUME',
  tags: [],
  status: 'ACTIVE',
  createdAt: '2026-10-28T00:00:00.000Z',
} satisfies VaultFile

beforeEach(() => {
  mocks.getPreviewBlob.mockReset().mockResolvedValue(new Blob(['preview']))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('VaultFileDetailModal preview', () => {
  it('creates a protected blob preview and revokes it when the modal unmounts', async () => {
    const createObjectURL = vi.fn(() => 'blob:preview')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    const view = render(<VaultFileDetailModal file={file} onClose={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />)

    await waitFor(() => expect(screen.getByTitle('Resume').getAttribute('src')).toBe('blob:preview'))
    expect(mocks.getPreviewBlob).toHaveBeenCalledWith('file-1', 'unit-test-access-token')

    view.unmount()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview')
  })

  it('shows authentication failures in the preview instead of silently failing', async () => {
    mocks.getPreviewBlob.mockRejectedValue(new Error('Authentication required.'))
    render(<VaultFileDetailModal file={file} onClose={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />)

    expect((await screen.findByRole('alert')).textContent).toContain('Authentication required.')
  })
})
