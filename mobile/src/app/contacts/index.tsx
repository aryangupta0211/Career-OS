import { useMemo, useState } from 'react'
import { Alert, FlatList, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { EmptyStateView, LoadingView, PrimaryButton, StatusBadge, SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useInvalidateWorkspace, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { careerOsApi } from '@/services/api/client'
import { radii, spacing } from '@/theme/tokens'
import type { Contact } from '@/types'

export default function ContactsScreen() {
  const { palette } = useAppTheme()
  const { session } = useAuth()
  const { data, isLoading, isFetching, refetch } = useWorkspaceData()
  const invalidate = useInvalidateWorkspace()
  const params = useLocalSearchParams<{ create?: string; companyId?: string; id?: string }>()
  const router = useRouter()

  const [query, setQuery] = useState('')
  const [manualSelected, setManualSelected] = useState<Contact | null>(null)
  const [dismissedParamId, setDismissedParamId] = useState(false)
  const selected = manualSelected ?? (!dismissedParamId && params.id ? data.contacts.find((c) => c.id === params.id) ?? null : null)
  const setSelected = (contact: Contact | null) => {
    setManualSelected(contact)
    if (!contact) setDismissedParamId(true)
  }
  const [formOpen, setFormOpen] = useState(() => params.create === '1')
  const [name, setName] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)

  const companyNameById = useMemo(() => new Map(data.companies.map((c) => [c.id, c.name])), [data.companies])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.contacts.filter((c) => !q || `${c.name} ${c.jobTitle} ${c.email}`.toLowerCase().includes(q))
  }, [data.contacts, query])

  const handleCreate = async () => {
    if (!session?.access_token || !name.trim()) return
    setSaving(true)
    try {
      await careerOsApi.createRecord(session.access_token, 'contact', {
        name: name.trim(),
        jobTitle: jobTitle.trim(),
        companyId: params.companyId ?? '',
        status: 'Not connected',
        lastContactedAt: '',
        tags: '',
        linkedinUrl: '',
        email: email.trim(),
        phone: '',
        connectionRequestedAt: '',
        connectionAcceptedAt: '',
        nextFollowUpAt: '',
        notes: '',
      })
      await invalidate()
      setFormOpen(false)
    } catch (err) {
      Alert.alert('Create failed', err instanceof Error ? err.message : 'Could not add contact.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Contacts</Text>
        <Pressable onPress={() => setFormOpen(true)} style={[styles.addBtn, { backgroundColor: palette.accent }]}><Ionicons name="add" size={18} color="#FFFFFF" /></Pressable>
      </View>

      <View style={{ padding: spacing.lg, paddingBottom: 0 }}>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search contacts..." placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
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
            <EmptyStateView icon="people-outline" title="No contacts yet" description="Keep track of recruiters, hiring managers, and referrals." actionLabel="Add contact" onAction={() => setFormOpen(true)} />
          }
          renderItem={({ item }) => (
            <SurfaceCard onPress={() => setSelected(item)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>{item.name}</Text>
                  <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>
                    {item.jobTitle || 'Role not set'}{companyNameById.get(item.companyId) ? ` · ${companyNameById.get(item.companyId)}` : ''}
                  </Text>
                </View>
                <StatusBadge label={item.status} tone="info" />
              </View>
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
                <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600' }}>{selected.jobTitle || 'Role not set'}</Text>
                {selected.email ? (
                  <Pressable onPress={() => { void Linking.openURL(`mailto:${selected.email}`) }} style={{ marginTop: spacing.sm }}>
                    <Text style={{ color: palette.accent, fontSize: 14 }}>{selected.email}</Text>
                  </Pressable>
                ) : null}
                {selected.linkedinUrl ? (
                  <Pressable onPress={() => { void Linking.openURL(selected.linkedinUrl) }} style={{ marginTop: spacing.sm }}>
                    <Text style={{ color: palette.accent, fontSize: 14 }}>Open LinkedIn</Text>
                  </Pressable>
                ) : null}
              </SurfaceCard>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
          <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
            <Text style={[styles.title, { color: palette.text }]}>Add Contact</Text>
            <Pressable onPress={() => setFormOpen(false)}><Ionicons name="close" size={24} color={palette.textMuted} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
            <TextInput value={name} onChangeText={setName} placeholder="Full name *" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <TextInput value={jobTitle} onChangeText={setJobTitle} placeholder="Role / title" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor={palette.textSubtle} style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]} />
            <PrimaryButton label="Save contact" onPress={() => { void handleCreate() }} loading={saving} />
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
