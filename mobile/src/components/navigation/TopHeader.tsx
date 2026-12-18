import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useAuth } from '@/providers/AuthProvider'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useProfileData, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { radii, spacing } from '@/theme/tokens'

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'CO'
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('')
}

export function TopHeader({ companyId }: { companyId?: string }) {
  const { palette } = useAppTheme()
  const { openDrawer, openQuickAdd, openSearch } = useAppOverlay()
  const { session, internalUser } = useAuth()
  const { data: profile } = useProfileData()
  const { data } = useWorkspaceData()
  const router = useRouter()

  const displayName = profile?.displayName || internalUser?.name || session?.user.email?.split('@')[0] || 'CareerOS'
  const initials = getInitials(displayName)

  const todayStr = new Date().toISOString().slice(0, 10)
  const alertCount = data.tasks.filter((t) => !t.done && t.dueAt && t.dueAt <= todayStr).length

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: palette.pageSecondary }}>
      <View style={[styles.container, { backgroundColor: palette.pageSecondary, borderBottomColor: palette.border }]}>
        {/* 1. Profile Avatar */}
        <Pressable
          onPress={openDrawer}
          accessibilityRole="button"
          accessibilityLabel="Open profile drawer"
          style={({ pressed }) => [
            styles.avatarButton,
            { backgroundColor: palette.accentSoft, borderColor: palette.border, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={[styles.avatarText, { color: palette.accent }]}>{initials}</Text>
        </Pressable>

        {/* 2. Global Search */}
        <Pressable
          onPress={openSearch}
          accessibilityRole="button"
          accessibilityLabel="Global search"
          style={({ pressed }) => [
            styles.searchBar,
            { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Ionicons name="search-outline" size={16} color={palette.textSubtle} />
          <Text style={[styles.searchPlaceholder, { color: palette.textSubtle }]} numberOfLines={1}>
            Search CareerOS...
          </Text>
        </Pressable>

        {/* 3. Quick Add */}
        <Pressable
          onPress={() => openQuickAdd(companyId ? { companyId } : undefined)}
          accessibilityRole="button"
          accessibilityLabel="Quick add"
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: palette.accent, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </Pressable>

        {/* 4. Notifications */}
        <Pressable
          onPress={() => router.push('/notifications')}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="notifications-outline" size={20} color={palette.text} />
          {alertCount > 0 && (
            <View style={[styles.unreadDot, { backgroundColor: palette.danger }]}>
              <Text style={styles.unreadText}>{alertCount > 9 ? '9+' : alertCount}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
  },
  searchBar: {
    flex: 1,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchPlaceholder: {
    fontSize: 13,
    flex: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
})
