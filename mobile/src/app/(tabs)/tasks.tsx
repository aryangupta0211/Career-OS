import { useMemo, useState } from 'react'
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { TopHeader } from '@/components/navigation/TopHeader'
import { EmptyStateView, LoadingView, PrimaryButton, StatusBadge, SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useInvalidateWorkspace, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { careerOsApi } from '@/services/api/client'
import { radii, spacing } from '@/theme/tokens'
import type { FollowUpTask, TaskPriority } from '@/types'

type TaskTab = 'Today' | 'Upcoming' | 'Overdue' | 'Completed'

export default function TasksScreen() {
  const { palette } = useAppTheme()
  const { session } = useAuth()
  const { data, isLoading, isFetching, refetch } = useWorkspaceData()
  const invalidate = useInvalidateWorkspace()
  const params = useLocalSearchParams<{ create?: string }>()

  const [tab, setTab] = useState<TaskTab>('Today')
  const [formOpen, setFormOpen] = useState(() => params.create === '1')
  const [title, setTitle] = useState('')
  const [dueAt, setDueAt] = useState(() => new Date().toISOString().slice(0, 10))
  const [priority, setPriority] = useState<TaskPriority>('Medium')
  const [saving, setSaving] = useState(false)

  const todayStr = new Date().toISOString().slice(0, 10)

  const filteredTasks = useMemo(() => {
    return data.tasks.filter((task) => {
      if (tab === 'Completed') return task.done
      if (task.done) return false
      if (tab === 'Overdue') return Boolean(task.dueAt && task.dueAt < todayStr)
      if (tab === 'Today') return !task.dueAt || task.dueAt === todayStr
      return Boolean(task.dueAt && task.dueAt > todayStr)
    })
  }, [data.tasks, tab, todayStr])

  const toggleTask = async (task: FollowUpTask) => {
    if (!session?.access_token) return
    try {
      await careerOsApi.updateRecord(session.access_token, 'task', task.id, {
        title: task.title,
        companyId: task.companyId,
        dueAt: task.dueAt,
        priority: task.priority,
        done: !task.done,
        description: task.description,
        contactId: task.contactId,
        applicationId: task.applicationId,
        category: task.category,
      })
      await invalidate()
    } catch (err) {
      Alert.alert('Update failed', err instanceof Error ? err.message : 'Could not update task.')
    }
  }

  const handleCreate = async () => {
    if (!session?.access_token || !title.trim()) return
    setSaving(true)
    try {
      await careerOsApi.createRecord(session.access_token, 'task', {
        title: title.trim(),
        companyId: '',
        dueAt,
        priority,
        done: false,
        description: '',
        contactId: '',
        applicationId: '',
        category: 'Follow-up',
      })
      await invalidate()
      setFormOpen(false)
    } catch (err) {
      Alert.alert('Create failed', err instanceof Error ? err.message : 'Could not create task.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (task: FollowUpTask) => {
    Alert.alert('Delete task', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (!session?.access_token) return
          void careerOsApi.deleteRecord(session.access_token, 'task', task.id).then(() => invalidate())
        },
      },
    ])
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.page }]}>
      <TopHeader />
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={[styles.heading, { color: palette.text }]}>Tasks</Text>
          <Pressable onPress={() => setFormOpen(true)} style={[styles.addBtn, { backgroundColor: palette.accent }]}>
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '600' }}>Add</Text>
          </Pressable>
        </View>

        <View style={styles.tabsRow}>
          {(['Today', 'Upcoming', 'Overdue', 'Completed'] as const).map((item) => {
            const active = item === tab
            return (
              <Pressable
                key={item}
                onPress={() => setTab(item)}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: active ? palette.accent : palette.surface,
                    borderColor: active ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12, fontWeight: '600' }}>
                  {item}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {isLoading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          refreshing={isFetching}
          onRefresh={() => { void refetch() }}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyStateView
              icon="checkmark-done-outline"
              title={`No ${tab.toLowerCase()} tasks`}
              description="Add a follow-up or deadline to stay organized."
              actionLabel="Add task"
              onAction={() => setFormOpen(true)}
            />
          }
          renderItem={({ item }) => (
            <SurfaceCard>
              <View style={styles.taskRow}>
                <Pressable
                  onPress={() => { void toggleTask(item) }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.done }}
                  style={[
                    styles.checkbox,
                    {
                      borderColor: item.done ? palette.accent : palette.border,
                      backgroundColor: item.done ? palette.accent : 'transparent',
                    },
                  ]}
                >
                  {item.done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.taskTitle,
                      { color: palette.text, textDecorationLine: item.done ? 'line-through' : 'none' },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>
                    {item.dueAt ? `Due ${item.dueAt}` : 'No due date'}
                  </Text>
                </View>
                <StatusBadge
                  label={item.priority}
                  tone={item.priority === 'High' ? 'danger' : item.priority === 'Medium' ? 'warning' : 'info'}
                />
                <Pressable onPress={() => handleDelete(item)} accessibilityLabel={`Delete ${item.title}`} style={{ padding: 6 }}>
                  <Ionicons name="trash-outline" size={17} color={palette.textSubtle} />
                </Pressable>
              </View>
            </SurfaceCard>
          )}
        />
      )}

      <Modal visible={formOpen} animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
          <View style={[styles.modalHeader, { borderBottomColor: palette.border }]}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>New Task</Text>
            <Pressable onPress={() => setFormOpen(false)}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Title *</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Send thank-you note to recruiter"
                placeholderTextColor={palette.textSubtle}
                style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
              />
            </View>
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Due date (YYYY-MM-DD)</Text>
              <TextInput
                value={dueAt}
                onChangeText={setDueAt}
                placeholder="2026-12-20"
                placeholderTextColor={palette.textSubtle}
                style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
              />
            </View>
            <View>
              <Text style={[styles.label, { color: palette.textMuted }]}>Priority</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                {(['Low', 'Medium', 'High'] as const).map((p) => {
                  const active = p === priority
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPriority(p)}
                      style={[
                        styles.tabPill,
                        { backgroundColor: active ? palette.accent : palette.surface, borderColor: active ? palette.accent : palette.border },
                      ]}
                    >
                      <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 12, fontWeight: '600' }}>{p}</Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>
            <PrimaryButton label="Create task" onPress={() => { void handleCreate() }} loading={saving} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { padding: spacing.lg, paddingBottom: spacing.sm, gap: spacing.md },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 22, fontWeight: '800' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.md },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tabPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.full, borderWidth: 1 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  taskTitle: { fontSize: 15, fontWeight: '600' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { height: 46, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 15 },
})
