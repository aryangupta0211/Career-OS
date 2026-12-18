import { useMemo, useState } from 'react'
import { Alert, FlatList, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { EmptyStateView, LoadingView, PrimaryButton, SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useInvalidateWorkspace, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { careerOsApi } from '@/services/api/client'
import { radii, spacing } from '@/theme/tokens'
import type { Company } from '@/types'

export default function CompaniesScreen() {
  const { palette } = useAppTheme()
  const { session } = useAuth()
  const { openQuickAdd } = useAppOverlay()
  const { data, isLoading, isFetching, refetch } = useWorkspaceData()
  const invalidate = useInvalidateWorkspace()
  const params = useLocalSearchParams<{ create?: string; id?: string }>()
  const router = useRouter()

  const [query, setQuery] = useState('')
  const [manualSelected, setManualSelected] = useState<Company | null>(null)
  const [dismissedParamId, setDismissedParamId] = useState(false)
  const selected = manualSelected ?? (!dismissedParamId && params.id ? data.companies.find((c) => c.id === params.id) ?? null : null)
  const setSelected = (company: Company | null) => {
    setManualSelected(company)
    if (!company) setDismissedParamId(true)
  }
  const [formOpen, setFormOpen] = useState(() => params.create === '1')
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [location, setLocation] = useState('')
  const [website, setWebsite] = useState('')
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.companies.filter((c) => !q || `${c.name} ${c.industry} ${c.location}`.toLowerCase().includes(q))
  }, [data.companies, query])

  const handleCreate = async () => {
    if (!session?.access_token || !name.trim()) return
    setSaving(true)
    try {
      await careerOsApi.createRecord(session.access_token, 'company', {
        name: name.trim(),
        industry: industry.trim(),
        location: location.trim(),
        website: website.trim(),
        size: '',
        tags: '',
        careersUrl: '',
        linkedinUrl: '',
        notes: '',
      })
      await invalidate()
      setFormOpen(false)
    } catch (err) {
      Alert.alert('Create failed', err instanceof Error ? err.message : 'Could not add company.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={22} color={palette.text} />
        </Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Companies</Text>
        <Pressable onPress={() => setFormOpen(true)} style={[styles.addBtn, { backgroundColor: palette.accent }]}>
          <Ionicons name="add" size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={{ padding: spacing.lg, paddingBottom: 0 }}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search companies..."
          placeholderTextColor={palette.textSubtle}
          style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
        />
      </View>

      {isLoading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshing={isFetching}
          onRefresh={() => { void refetch() }}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
          ListEmptyComponent={
            <EmptyStateView
              icon="business-outline"
              title="No companies yet"
              description="Save target companies to link applications, contacts, and Vault resources."
              actionLabel="Add company"
              onAction={() => setFormOpen(true)}
            />
          }
          renderItem={({ item }) => (
            <SurfaceCard onPress={() => setSelected(item)}>
              <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>
                {item.industry || 'Industry not set'}{item.location ? ` · ${item.location}` : ''}
              </Text>
            </SurfaceCard>
          )}
        />
      )}

      <Modal visible={Boolean(selected)} animationType="slide" onRequestClose={() => setSelected(null)}>
        {selected && (
          <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
            <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
              <Text style={[styles.title, { color: palette.text }]}>{selected.name}</Text>
              <Pressable onPress={() => setSelected(null)}><Ionicons name="close" size={24} color={palette.textMuted} /></Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
              <SurfaceCard>
                <Text style={{ color: palette.textMuted, fontSize: 13 }}>{selected.industry || 'Industry not set'} · {selected.location || 'Location not set'}</Text>
                {selected.website ? (
                  <Pressable onPress={() => { void Linking.openURL(selected.website) }} style={{ marginTop: spacing.sm }}>
                    <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>{selected.website}</Text>
                  </Pressable>
                ) : null}
              </SurfaceCard>
              <PrimaryButton
                label="Quick Add for this company"
                onPress={() => {
                  const id = selected.id
                  setSelected(null)
                  openQuickAdd({ companyId: id })
                }}
              />
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
          <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
            <Text style={[styles.title, { color: palette.text }]}>Add Company</Text>
            <Pressable onPress={() => setFormOpen(false)}><Ionicons name="close" size={24} color={palette.textMuted} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
            <TextInput value={name} onChangeText={setName} placeholder="Company name *" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <TextInput value={industry} onChangeText={setIndustry} placeholder="Industry" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <TextInput value={location} onChangeText={setLocation} placeholder="Location" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <TextInput value={website} onChangeText={setWebsite} autoCapitalize="none" placeholder="https://company.com" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <PrimaryButton label="Save company" onPress={() => { void handleCreate() }} loading={saving} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  addBtn: { width: 36, height: 36, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  input: { height: 46, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 15 },
})
