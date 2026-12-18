import { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { isFuture, parseISO } from 'date-fns'
import { Ionicons } from '@expo/vector-icons'
import { EmptyStateView, PrimaryButton, StatusBadge, SurfaceCard } from '@/components/common/StateViews'
import { useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { requestNotificationPermission } from '@/services/notifications/localNotifications'
import { spacing } from '@/theme/tokens'

export default function NotificationsScreen() {
  const { palette } = useAppTheme()
  const { data } = useWorkspaceData()
  const [readIds, setReadIds] = useState<string[]>([])
  const [permissionNote, setPermissionNote] = useState('')
  const router = useRouter()

  const items = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10)
    const alerts: { id: string; title: string; subtitle: string; badge: string; tone: 'danger' | 'warning' | 'accent'; route: string }[] = []

    data.tasks
      .filter((t) => !t.done && t.dueAt && t.dueAt <= todayStr)
      .forEach((t) => {
        alerts.push({
          id: `task-${t.id}`,
          title: t.title,
          subtitle: t.dueAt < todayStr ? `Overdue (${t.dueAt})` : 'Due today',
          badge: t.dueAt < todayStr ? 'Overdue' : 'Today',
          tone: t.dueAt < todayStr ? 'danger' : 'warning',
          route: '/(tabs)/tasks',
        })
      })

    data.events
      .filter((e) => e.startsAt && isFuture(parseISO(e.startsAt)))
      .slice(0, 5)
      .forEach((e) => {
        alerts.push({
          id: `event-${e.id}`,
          title: e.title,
          subtitle: e.startsAt.slice(0, 10),
          badge: e.eventType,
          tone: 'accent',
          route: '/(tabs)/calendar',
        })
      })

    return alerts
  }, [data.tasks, data.events])

  const enableReminders = async () => {
    const granted = await requestNotificationPermission()
    setPermissionNote(granted ? 'Local Android notification reminders enabled.' : 'Notification permission was not granted.')
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Notifications</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <SurfaceCard>
          <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700' }}>Local Android Reminders</Text>
          <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 4, marginBottom: spacing.md }}>
            In-app alerts are derived from your tasks and interviews. Remote push notifications are not yet configured on the server.
          </Text>
          <PrimaryButton label="Enable local reminders" variant="secondary" onPress={() => { void enableReminders() }} />
          {permissionNote ? <Text style={{ color: palette.accent, fontSize: 12, marginTop: spacing.sm }}>{permissionNote}</Text> : null}
        </SurfaceCard>

        {items.length === 0 ? (
          <EmptyStateView icon="notifications-off-outline" title="All caught up" description="No overdue tasks or upcoming event reminders." />
        ) : (
          items.map((item) => {
            const isRead = readIds.includes(item.id)
            return (
              <SurfaceCard
                key={item.id}
                onPress={() => {
                  setReadIds((prev) => [...prev, item.id])
                  router.push(item.route as never)
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: isRead ? 0.6 : 1 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600' }}>{item.title}</Text>
                    <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>{item.subtitle}</Text>
                  </View>
                  <StatusBadge label={item.badge} tone={item.tone} />
                </View>
              </SurfaceCard>
            )
          })
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
})
