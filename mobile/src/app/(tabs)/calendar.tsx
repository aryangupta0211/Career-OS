import { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, parseISO, startOfMonth, startOfWeek, subMonths } from 'date-fns'
import { Ionicons } from '@expo/vector-icons'
import { TopHeader } from '@/components/navigation/TopHeader'
import { EmptyStateView, LoadingView, StatusBadge, SurfaceCard } from '@/components/common/StateViews'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { radii, spacing } from '@/theme/tokens'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function CalendarScreen() {
  const { palette } = useAppTheme()
  const { openQuickAdd } = useAppOverlay()
  const { data, isLoading } = useWorkspaceData()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const selectedIso = format(selectedDate, 'yyyy-MM-dd')

  const dayEvents = useMemo(
    () => data.events.filter((e) => e.startsAt && isSameDay(parseISO(e.startsAt), selectedDate)),
    [data.events, selectedDate],
  )

  const dayTasks = useMemo(
    () => data.tasks.filter((t) => !t.done && t.dueAt === selectedIso),
    [data.tasks, selectedIso],
  )

  return (
    <View style={[styles.screen, { backgroundColor: palette.page }]}>
      <TopHeader />
      {isLoading ? (
        <LoadingView />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.monthHeader}>
            <Text style={[styles.monthTitle, { color: palette.text }]}>
              {format(currentMonth, 'MMMM yyyy')}
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Pressable onPress={() => setCurrentMonth((m) => subMonths(m, 1))} style={[styles.navBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}>
                <Ionicons name="chevron-back" size={18} color={palette.text} />
              </Pressable>
              <Pressable onPress={() => { const now = new Date(); setCurrentMonth(now); setSelectedDate(now) }} style={[styles.todayBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}>
                <Text style={{ color: palette.text, fontSize: 12, fontWeight: '600' }}>Today</Text>
              </Pressable>
              <Pressable onPress={() => setCurrentMonth((m) => addMonths(m, 1))} style={[styles.navBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}>
                <Ionicons name="chevron-forward" size={18} color={palette.text} />
              </Pressable>
            </View>
          </View>

          <SurfaceCard>
            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <Text key={day} style={[styles.weekdayText, { color: palette.textSubtle }]}>{day}</Text>
              ))}
            </View>
            <View style={styles.grid}>
              {calendarDays.map((day) => {
                const iso = format(day, 'yyyy-MM-dd')
                const inMonth = isSameMonth(day, currentMonth)
                const isSelected = isSameDay(day, selectedDate)
                const isToday = isSameDay(day, new Date())
                const hasEvent = data.events.some((e) => e.startsAt?.slice(0, 10) === iso)
                const hasTask = data.tasks.some((t) => !t.done && t.dueAt === iso)

                return (
                  <Pressable
                    key={iso}
                    onPress={() => setSelectedDate(day)}
                    style={[
                      styles.dayCell,
                      isSelected && { backgroundColor: palette.accent },
                      !isSelected && isToday && { borderColor: palette.accent, borderWidth: 1 },
                    ]}
                  >
                    <Text
                      style={{
                        color: isSelected ? '#FFFFFF' : inMonth ? palette.text : palette.textSubtle,
                        fontSize: 13,
                        fontWeight: isSelected || isToday ? '700' : '500',
                      }}
                    >
                      {format(day, 'd')}
                    </Text>
                    <View style={styles.dotRow}>
                      {hasEvent && <View style={[styles.dot, { backgroundColor: isSelected ? '#FFFFFF' : palette.accent }]} />}
                      {hasTask && <View style={[styles.dot, { backgroundColor: isSelected ? '#FFFFFF' : palette.warning }]} />}
                    </View>
                  </Pressable>
                )
              })}
            </View>
          </SurfaceCard>

          <Text style={[styles.agendaHeading, { color: palette.text }]}>
            {format(selectedDate, 'EEEE, MMM d')}
          </Text>

          {dayEvents.length === 0 && dayTasks.length === 0 ? (
            <EmptyStateView
              icon="calendar-outline"
              title="No events or deadlines"
              description="Nothing scheduled for this date."
              actionLabel="Quick Add"
              onAction={() => openQuickAdd()}
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {dayEvents.map((ev) => (
                <SurfaceCard key={ev.id}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700', flex: 1 }}>{ev.title}</Text>
                    <StatusBadge label={ev.eventType} tone="accent" />
                  </View>
                  <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 4 }}>
                    {format(parseISO(ev.startsAt), 'h:mm a')}
                    {ev.location ? ` · ${ev.location}` : ''}
                  </Text>
                </SurfaceCard>
              ))}
              {dayTasks.map((task) => (
                <SurfaceCard key={task.id}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: palette.text, fontSize: 15, fontWeight: '600', flex: 1 }}>{task.title}</Text>
                    <StatusBadge label="Task" tone="warning" />
                  </View>
                </SurfaceCard>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 32 },
  monthHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  monthTitle: { fontSize: 20, fontWeight: '800' },
  navBtn: { width: 34, height: 34, borderRadius: radii.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  todayBtn: { paddingHorizontal: 12, height: 34, borderRadius: radii.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  weekRow: { flexDirection: 'row', marginBottom: spacing.xs },
  weekdayText: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.285%', height: 42, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' },
  dotRow: { flexDirection: 'row', gap: 3, marginTop: 2, height: 5 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  agendaHeading: { fontSize: 16, fontWeight: '700' },
})
