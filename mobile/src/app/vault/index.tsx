import { useState } from 'react'
import { Alert, FlatList, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import * as DocumentPicker from 'expo-document-picker'
import { useQuery } from '@tanstack/react-query'
import { Ionicons } from '@expo/vector-icons'
import { EmptyStateView, ErrorStateView, LoadingView, StatusBadge, SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { careerOsApi } from '@/services/api/client'
import { radii, spacing } from '@/theme/tokens'
import type { VaultFile } from '@/types'

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function VaultScreen() {
  const { palette } = useAppTheme()
  const { session } = useAuth()
  const token = session?.access_token ?? null
  const params = useLocalSearchParams<{ upload?: string }>()
  const router = useRouter()

  const [statusTab, setStatusTab] = useState<'ACTIVE' | 'TRASHED'>('ACTIVE')
  const [query, setQuery] = useState('')
  const [uploading, setUploading] = useState(false)

  const filesQuery = useQuery({
    queryKey: ['vault-files', statusTab, query],
    enabled: Boolean(token),
    queryFn: () => careerOsApi.getVaultFiles(token!, { status: statusTab, q: query.trim() || undefined }),
  })

  const summaryQuery = useQuery({
    queryKey: ['vault-summary'],
    enabled: Boolean(token),
    queryFn: () => careerOsApi.getVaultStorageSummary(token!),
  })

  const handleUpload = async () => {
    if (!token) return
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true })
    if (result.canceled || !result.assets?.[0]) return
    const asset = result.assets[0]
    const formData = new FormData()
    formData.append('file', {
      uri: asset.uri,
      name: asset.name,
      type: asset.mimeType ?? 'application/octet-stream',
    } as unknown as Blob)

    setUploading(true)
    try {
      await careerOsApi.uploadVaultFile(token, formData)
      await filesQuery.refetch()
      await summaryQuery.refetch()
    } catch (err) {
      Alert.alert('Upload failed', err instanceof Error ? err.message : 'Could not upload file.')
    } finally {
      setUploading(false)
    }
  }

  const showUploadHint = params.upload === '1'

  const openSignedUrl = async (file: VaultFile) => {
    if (!token) return
    try {
      const { url } = await careerOsApi.getVaultPreviewUrl(token, file.id)
      await Linking.openURL(url)
    } catch (err) {
      Alert.alert('Preview unavailable', err instanceof Error ? err.message : 'Could not fetch signed URL.')
    }
  }

  const toggleTrash = async (file: VaultFile) => {
    if (!token) return
    try {
      if (statusTab === 'ACTIVE') await careerOsApi.trashVaultFile(token, file.id)
      else await careerOsApi.restoreVaultFile(token, file.id)
      await filesQuery.refetch()
    } catch (err) {
      Alert.alert('Action failed', err instanceof Error ? err.message : 'Could not update file.')
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Career Vault</Text>
        <Pressable onPress={() => { void handleUpload() }} disabled={uploading} style={[styles.addBtn, { backgroundColor: palette.accent }]}>
          <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={{ padding: spacing.lg, gap: spacing.sm }}>
        {showUploadHint && (
          <SurfaceCard onPress={() => { void handleUpload() }}>
            <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
              Tap here or the upload icon above to choose a document from your device.
            </Text>
          </SurfaceCard>
        )}
        {summaryQuery.data && (
          <SurfaceCard>
            <Text style={{ color: palette.textMuted, fontSize: 12 }}>
              Storage used: <Text style={{ color: palette.text, fontWeight: '700' }}>{formatBytes(summaryQuery.data.usedBytes)}</Text> of {formatBytes(summaryQuery.data.quotaBytes)}
            </Text>
          </SurfaceCard>
        )}

        <TextInput value={query} onChangeText={setQuery} placeholder="Search documents..." placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />

        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {(['ACTIVE', 'TRASHED'] as const).map((tab) => {
            const active = tab === statusTab
            return (
              <Pressable
                key={tab}
                onPress={() => setStatusTab(tab)}
                style={[styles.pill, { backgroundColor: active ? palette.accent : palette.surface, borderColor: active ? palette.accent : palette.border }]}
              >
                <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12, fontWeight: '600' }}>
                  {tab === 'ACTIVE' ? 'Documents' : 'Trash'}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {filesQuery.isLoading ? (
        <LoadingView message="Loading Vault..." />
      ) : filesQuery.error ? (
        <View style={{ padding: spacing.lg }}>
          <ErrorStateView message={filesQuery.error instanceof Error ? filesQuery.error.message : 'Vault unavailable'} onRetry={() => { void filesQuery.refetch() }} />
        </View>
      ) : (
        <FlatList
          data={filesQuery.data?.files ?? []}
          keyExtractor={(item) => item.id}
          refreshing={filesQuery.isFetching}
          onRefresh={() => { void filesQuery.refetch() }}
          contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.sm }}
          ListEmptyComponent={
            <EmptyStateView
              icon="folder-open-outline"
              title={statusTab === 'ACTIVE' ? 'No documents yet' : 'Trash is empty'}
              description={statusTab === 'ACTIVE' ? 'Upload resumes, cover letters, or job descriptions securely.' : 'Trashed files appear here.'}
              actionLabel={statusTab === 'ACTIVE' ? 'Upload document' : undefined}
              onAction={statusTab === 'ACTIVE' ? () => { void handleUpload() } : undefined}
            />
          }
          renderItem={({ item }) => (
            <SurfaceCard onPress={() => { void openSignedUrl(item) }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600' }} numberOfLines={1}>
                    {item.displayName || item.originalName}
                  </Text>
                  <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>
                    {formatBytes(item.sizeBytes)} · Private signed URL
                  </Text>
                </View>
                <StatusBadge label={item.category.replace(/_/g, ' ')} tone="accent" />
                <Pressable onPress={() => { void toggleTrash(item) }} style={{ padding: 6 }}>
                  <Ionicons name={statusTab === 'ACTIVE' ? 'trash-outline' : 'refresh-outline'} size={18} color={palette.textMuted} />
                </Pressable>
              </View>
            </SurfaceCard>
          )}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  addBtn: { width: 36, height: 36, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  input: { height: 44, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 14 },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radii.full, borderWidth: 1 },
})
