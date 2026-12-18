import { useMemo } from 'react'
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { format, isFuture, parseISO } from 'date-fns'
import { Ionicons } from '@expo/vector-icons'
import { TopHeader } from '@/components/navigation/TopHeader'
import {
  EmptyStateView,
  ErrorStateView,
  LoadingView,
  StatusBadge,
  SurfaceCard,
} from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useProfileData, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { spacing } from '@/theme/tokens'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function HomeScreen() {
  const { palette } = useAppTheme()
  const { internalUser, session } = useAuth()
  const { openQuickAdd } = useAppOverlay()
  const { data: profile } = useProfileData()
  const { data, isLoading, isFetching, error, refetch } = useWorkspaceData()
  const router = useRouter()

  const firstName = (
    profile?.firstName ||
    profile?.displayName ||
    internalUser?.name ||
    session?.user.email?.split('@')[0] ||
    'there'
  ).split(/\s+/)[0]

  const companyNameById = useMemo(
    () => new Map(data.companies.map((c) => [c.id, c.name])),
    [data.companies],
  )

  const upcomingEvents = useMemo(
    () =>
      data.events
        .filter((e) => e.startsAt && isFuture(parseISO(e.startsAt)))
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    [data.events],
  )

  const openTasks = useMemo(
    () =>
      data.tasks
        .filter((t) => !t.done)
        .sort((a, b) => (a.dueAt || '9999-12-31').localeCompare(b.dueAt || '9999-12-31')),
    [data.tasks],
  )

  const activeApplicationsCount = data.applications.filter(
    (a) => !['Offer', 'Rejected'].includes(a.status),
  ).length

  const nextEvent = upcomingEvents[0]
  const nextTask = openTasks[0]

  return (
    <View style={[styles.screen, { backgroundColor: palette.page }]}>
      <TopHeader />
      {isLoading ? (
        <LoadingView />
      ) : error && data.applications.length === 0 && data.tasks.length === 0 ? (
        <ScrollView contentContainerStyle={styles.content}>
          <ErrorStateView message={error} onRetry={() => { void refetch() }} />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={() => { void refetch() }} tintColor={palette.accent} />}
        >
          {/* Greeting */}
          <View style={styles.greetingWrap}>
            <Text style={[styles.greeting, { color: palette.text }]}>
              {getGreeting()}, {firstName}
            </Text>
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>
              Let&apos;s make progress on your career.
            </Text>
          </View>

          {/* Section 1: NEXT UP */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: palette.textSubtle }]}>NEXT UP</Text>
            {nextEvent ? (
              <SurfaceCard onPress={() => router.push('/(tabs)/calendar')}>
                <View style={styles.nextHeader}>
                  <StatusBadge label={nextEvent.eventType} tone="accent" />
                  <Text style={[styles.nextDate, { color: palette.textMuted }]}>
                    {format(parseISO(nextEvent.startsAt), 'EEE, MMM d · h:mm a')}
                  </Text>
                </View>
                <Text style={[styles.nextTitle, { color: palette.text }]}>{nextEvent.title}</Text>
                <Text style={[styles.nextMeta, { color: palette.textMuted }]}>
                  {companyNameById.get(nextEvent.companyId) || nextEvent.location || 'Scheduled event'}
                </Text>
                <View style={styles.viewLinkRow}>
                  <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>View details</Text>
                  <Ionicons name="chevron-forward" size={14} color={palette.accent} />
                </View>
              </SurfaceCard>
            ) : nextTask ? (
              <SurfaceCard onPress={() => router.push('/(tabs)/tasks')}>
                <View style={styles.nextHeader}>
                  <StatusBadge
                    label={`${nextTask.priority} priority`}
                    tone={nextTask.priority === 'High' ? 'danger' : nextTask.priority === 'Medium' ? 'warning' : 'info'}
                  />
                  {nextTask.dueAt ? (
                    <Text style={[styles.nextDate, { color: palette.textMuted }]}>Due {nextTask.dueAt}</Text>
                  ) : null}
                </View>
                <Text style={[styles.nextTitle, { color: palette.text }]}>{nextTask.title}</Text>
                <Text style={[styles.nextMeta, { color: palette.textMuted }]}>
                  {companyNameById.get(nextTask.companyId) || nextTask.category || 'Action item'}
                </Text>
                <View style={styles.viewLinkRow}>
                  <Text style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>View tasks</Text>
                  <Ionicons name="chevron-forward" size={14} color={palette.accent} />
                </View>
              </SurfaceCard>
            ) : (
              <EmptyStateView
                icon="calendar-clear-outline"
                title="Nothing urgent queued"
                description="Add an application or schedule a follow-up task to keep momentum."
                actionLabel="Quick Add"
                onAction={() => openQuickAdd()}
              />
            )}
          </View>

          {/* Section 2: QUICK METRICS */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: palette.textSubtle }]}>QUICK METRICS</Text>
            <View style={styles.metricsRow}>
              <View style={{ flex: 1 }}>
                <SurfaceCard onPress={() => router.push('/(tabs)/applications')}>
                  <Text style={[styles.metricValue, { color: palette.text }]}>{data.applications.length}</Text>
                  <Text style={[styles.metricLabel, { color: palette.textMuted }]}>Total Apps</Text>
                </SurfaceCard>
              </View>
              <View style={{ flex: 1 }}>
                <SurfaceCard onPress={() => router.push('/(tabs)/applications')}>
                  <Text style={[styles.metricValue, { color: palette.accent }]}>{activeApplicationsCount}</Text>
                  <Text style={[styles.metricLabel, { color: palette.textMuted }]}>Active</Text>
                </SurfaceCard>
              </View>
              <View style={{ flex: 1 }}>
                <SurfaceCard onPress={() => router.push('/(tabs)/calendar')}>
                  <Text style={[styles.metricValue, { color: palette.success }]}>
                    {upcomingEvents.filter((e) => e.eventType === 'Interview').length}
                  </Text>
                  <Text style={[styles.metricLabel, { color: palette.textMuted }]}>Interviews</Text>
                </SurfaceCard>
              </View>
            </View>
          </View>

          {/* Section 3: UPCOMING */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionLabel, { color: palette.textSubtle }]}>UPCOMING</Text>
              {openTasks.length > 0 && (
                <Text
                  onPress={() => router.push('/(tabs)/tasks')}
                  style={{ color: palette.accent, fontSize: 12, fontWeight: '600' }}
                >
                  View all
                </Text>
              )}
            </View>

            {openTasks.length === 0 && upcomingEvents.length === 0 ? (
              <EmptyStateView
                icon="briefcase-outline"
                title={data.applications.length === 0 ? 'No applications yet' : 'All caught up'}
                description={
                  data.applications.length === 0
                    ? 'Start tracking your job search by adding your first application.'
                    : 'No upcoming interviews or open tasks right now.'
                }
                actionLabel={data.applications.length === 0 ? 'Add application' : 'Add task'}
                onAction={() => openQuickAdd()}
              />
            ) : (
              <View style={{ gap: spacing.sm }}>
                {openTasks.slice(0, 4).map((task) => (
                  <SurfaceCard key={task.id} onPress={() => router.push('/(tabs)/tasks')}>
                    <View style={styles.upcomingRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.upcomingTitle, { color: palette.text }]} numberOfLines={1}>
                          {task.title}
                        </Text>
                        <Text style={[styles.upcomingMeta, { color: palette.textMuted }]} numberOfLines={1}>
                          {companyNameById.get(task.companyId) || task.category || 'Task'}
                          {task.dueAt ? ` · Due ${task.dueAt}` : ''}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={palette.textSubtle} />
                    </View>
                  </SurfaceCard>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: 32 },
  greetingWrap: { gap: 4 },
  greeting: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { fontSize: 14 },
  section: { gap: spacing.sm },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.9 },
  nextHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  nextDate: { fontSize: 12 },
  nextTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  nextMeta: { fontSize: 13 },
  viewLinkRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.md },
  metricsRow: { flexDirection: 'row', gap: spacing.sm },
  metricValue: { fontSize: 22, fontWeight: '800' },
  metricLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  upcomingTitle: { fontSize: 14, fontWeight: '600' },
  upcomingMeta: { fontSize: 12, marginTop: 2 },
})
