import { useMemo, useState } from 'react'
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { TopHeader } from '@/components/navigation/TopHeader'
import {
  EmptyStateView,
  ErrorStateView,
  LoadingView,
  PrimaryButton,
  StatusBadge,
  SurfaceCard,
} from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useInvalidateWorkspace, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { careerOsApi } from '@/services/api/client'
import { radii, spacing } from '@/theme/tokens'
import type { Application, ApplicationStatus } from '@/types'

const STAGES: ApplicationStatus[] = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']

function stageTone(status: ApplicationStatus) {
  switch (status) {
    case 'Interview':
    case 'Offer':
      return 'success'
    case 'Assessment':
      return 'warning'
    case 'Rejected':
      return 'danger'
    case 'Applied':
      return 'info'
    default:
      return 'accent'
  }
}

export default function ApplicationsScreen() {
  const { palette } = useAppTheme()
  const { session } = useAuth()
  const { data, isLoading, isFetching, error, refetch } = useWorkspaceData()
  const invalidate = useInvalidateWorkspace()
  const params = useLocalSearchParams<{ create?: string; companyId?: string; id?: string }>()

  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<ApplicationStatus | 'All'>('All')
  const [manualSelectedApp, setManualSelectedApp] = useState<Application | null>(null)
  const [dismissedParamId, setDismissedParamId] = useState(false)
  const selectedApp = manualSelectedApp ?? (!dismissedParamId && params.id ? data.applications.find((a) => a.id === params.id) ?? null : null)
  const setSelectedApp = (app: Application | null) => {
    setManualSelectedApp(app)
    if (!app) setDismissedParamId(true)
  }
  const [formOpen, setFormOpen] = useState(() => params.create === '1')
  const [jobTitle, setJobTitle] = useState('')
  const [companyId, setCompanyId] = useState(() => params.companyId || '')
  const [status, setStatus] = useState<ApplicationStatus>('Applied')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const companyNameById = useMemo(
    () => new Map(data.companies.map((c) => [c.id, c.name])),
    [data.companies],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.applications.filter((app) => {
      const company = companyNameById.get(app.companyId) ?? ''
      const matchesQuery = !q || `${app.jobTitle} ${company} ${app.location}`.toLowerCase().includes(q)
      const matchesStage = stageFilter === 'All' || app.status === stageFilter
      return matchesQuery && matchesStage
    })
  }, [data.applications, search, stageFilter, companyNameById])

  const handleCreate = async () => {
    if (!session?.access_token) return
    if (!jobTitle.trim()) {
      setFormError('Job title is required.')
      return
    }
    if (!companyId) {
      setFormError('Create a company first before adding an application.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      await careerOsApi.createRecord(session.access_token, 'application', {
        jobTitle: jobTitle.trim(),
        companyId,
        status,
        appliedAt: new Date().toISOString().slice(0, 10),
        nextAction: '',
        nextFollowUpAt: '',
        location: location.trim(),
        jobDescription: '',
        prepNotes: '',
        jobUrl: '',
        applicationUrl: '',
        jobType: 'Full-time',
        workArrangement: 'Remote',
        resumeReference: '',
        notes: notes.trim(),
      })
      await invalidate()
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save application.')
    } finally {
      setSaving(false)
    }
  }

  const handleStageUpdate = async (app: Application, nextStatus: ApplicationStatus) => {
    if (!session?.access_token) return
    try {
      await careerOsApi.updateRecord(session.access_token, 'application', app.id, {
        ...app,
        status: nextStatus,
      })
      setSelectedApp({ ...app, status: nextStatus })
      await invalidate()
    } catch (err) {
      Alert.alert('Update failed', err instanceof Error ? err.message : 'Could not update stage.')
    }
  }

  const handleDelete = (app: Application) => {
    Alert.alert('Delete application', `Delete ${app.jobTitle}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (!session?.access_token) return
          void careerOsApi.deleteRecord(session.access_token, 'application', app.id).then(async () => {
            setSelectedApp(null)
            await invalidate()
          })
        },
      },
    ])
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.page }]}>
      <TopHeader />
      <View style={styles.toolbar}>
        <View style={styles.titleRow}>
          <Text style={[styles.heading, { color: palette.text }]}>Applications</Text>
          <Pressable
            onPress={() => {
              setCompanyId(data.companies[0]?.id || '')
              setFormError('')
              setFormOpen(true)
            }}
            style={[styles.addChip, { backgroundColor: palette.accent }]}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '600' }}>Add</Text>
          </Pressable>
        </View>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search roles or companies..."
          placeholderTextColor={palette.textSubtle}
          style={[styles.searchInput, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {(['All', ...STAGES] as const).map((stage) => {
            const active = stage === stageFilter
            return (
              <Pressable
                key={stage}
                onPress={() => setStageFilter(stage)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? palette.accent : palette.surface,
                    borderColor: active ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12, fontWeight: '600' }}>
                  {stage === 'Saved' ? 'Wishlist' : stage}
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <LoadingView />
      ) : error && data.applications.length === 0 ? (
        <View style={{ padding: spacing.lg }}>
          <ErrorStateView message={error} onRetry={() => { void refetch() }} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshing={isFetching}
          onRefresh={() => { void refetch() }}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyStateView
              icon="briefcase-outline"
              title="No applications found"
              description={
                data.applications.length === 0
                  ? 'Start tracking your job search by adding your first application.'
                  : 'Try adjusting your search or stage filter.'
              }
              actionLabel="Add application"
              onAction={() => {
                setCompanyId(data.companies[0]?.id || '')
                setFormOpen(true)
              }}
            />
          }
          renderItem={({ item }) => (
            <SurfaceCard onPress={() => setSelectedApp(item)}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.jobTitle, { color: palette.text }]}>{item.jobTitle}</Text>
                  <Text style={[styles.companyName, { color: palette.textMuted }]}>
                    {companyNameById.get(item.companyId) || 'Company'}
                    {item.location ? ` · ${item.location}` : ''}
                  </Text>
                </View>
                <StatusBadge label={item.status === 'Saved' ? 'Wishlist' : item.status} tone={stageTone(item.status)} />
              </View>
              {item.appliedAt ? (
                <Text style={[styles.meta, { color: palette.textSubtle }]}>Applied {item.appliedAt}</Text>
              ) : null}
            </SurfaceCard>
          )}
        />
      )}

      {/* Detail Modal */}
      <Modal visible={Boolean(selectedApp)} animationType="slide" onRequestClose={() => setSelectedApp(null)}>
        {selectedApp && (
          <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
            <View style={[styles.modalHeader, { borderBottomColor: palette.border }]}>
              <Text style={[styles.modalTitle, { color: palette.text }]} numberOfLines={1}>
                {selectedApp.jobTitle}
              </Text>
              <Pressable onPress={() => setSelectedApp(null)}>
                <Ionicons name="close" size={24} color={palette.textMuted} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
              <SurfaceCard>
                <Text style={[styles.sectionSub, { color: palette.textSubtle }]}>COMPANY & ROLE</Text>
                <Text style={[styles.detailHeading, { color: palette.text }]}>
                  {companyNameById.get(selectedApp.companyId) || 'Company'}
                </Text>
                <Text style={{ color: palette.textMuted, fontSize: 13 }}>
                  {selectedApp.jobType || 'Full-time'} · {selectedApp.workArrangement || 'Remote'}
                  {selectedApp.location ? ` · ${selectedApp.location}` : ''}
                </Text>
                {selectedApp.resumeReference ? (
                  <Text style={{ color: palette.accent, fontSize: 12, marginTop: spacing.sm }}>
                    Submitted resume: {selectedApp.resumeReference}
                  </Text>
                ) : null}
              </SurfaceCard>

              <SurfaceCard>
                <Text style={[styles.sectionSub, { color: palette.textSubtle, marginBottom: spacing.sm }]}>UPDATE STAGE</Text>
                <View style={styles.stageWrap}>
                  {STAGES.map((s) => {
                    const active = selectedApp.status === s
                    return (
                      <Pressable
                        key={s}
                        onPress={() => { void handleStageUpdate(selectedApp, s) }}
                        style={[
                          styles.filterPill,
                          {
                            backgroundColor: active ? palette.accent : palette.surface,
                            borderColor: active ? palette.accent : palette.border,
                          },
                        ]}
                      >
                        <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12, fontWeight: '600' }}>
                          {s === 'Saved' ? 'Wishlist' : s}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              </SurfaceCard>

              {selectedApp.notes ? (
                <SurfaceCard>
                  <Text style={[styles.sectionSub, { color: palette.textSubtle, marginBottom: 4 }]}>NOTES</Text>
                  <Text style={{ color: palette.text, fontSize: 14, lineHeight: 20 }}>{selectedApp.notes}</Text>
                </SurfaceCard>
              ) : null}

              <PrimaryButton label="Delete application" variant="danger" onPress={() => handleDelete(selectedApp)} />
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
          <View style={[styles.modalHeader, { borderBottomColor: palette.border }]}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>New Application</Text>
            <Pressable onPress={() => setFormOpen(false)}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
            {formError ? <Text style={{ color: palette.danger, fontSize: 13 }}>{formError}</Text> : null}
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Job title *</Text>
              <TextInput
                value={jobTitle}
                onChangeText={setJobTitle}
                placeholder="e.g. Senior React Native Engineer"
                placeholderTextColor={palette.textSubtle}
                style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
              />
            </View>
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Company *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
                {data.companies.map((c) => {
                  const active = c.id === companyId
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => setCompanyId(c.id)}
                      style={[
                        styles.filterPill,
                        { backgroundColor: active ? palette.accent : palette.surface, borderColor: active ? palette.accent : palette.border },
                      ]}
                    >
                      <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12 }}>{c.name}</Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Location</Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                placeholder="Remote / Bengaluru"
                placeholderTextColor={palette.textSubtle}
                style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
              />
            </View>
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Notes</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                placeholder="Role notes..."
                placeholderTextColor={palette.textSubtle}
                style={[styles.input, { height: 90, paddingTop: 10, backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
              />
            </View>
            <PrimaryButton label="Save application" onPress={() => { void handleCreate() }} loading={saving} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  toolbar: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 22, fontWeight: '800' },
  addChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.md },
  searchInput: { height: 42, borderRadius: radii.md, borderWidth: 1, paddingHorizontal: spacing.md, fontSize: 14 },
  filterRow: { gap: spacing.xs, paddingBottom: spacing.xs },
  filterPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.full, borderWidth: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  jobTitle: { fontSize: 16, fontWeight: '700' },
  companyName: { fontSize: 13, marginTop: 2 },
  meta: { fontSize: 12, marginTop: spacing.sm },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '700', flex: 1, marginRight: spacing.md },
  sectionSub: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  detailHeading: { fontSize: 18, fontWeight: '700', marginTop: 4, marginBottom: 4 },
  stageWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { height: 46, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 15 },
})
