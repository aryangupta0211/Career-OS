import { useEffect } from 'react'
import { BackHandler, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useAuth } from '@/providers/AuthProvider'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useProfileData, useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { radii, spacing } from '@/theme/tokens'

const workspaceLinks: { label: string; route: '/companies' | '/contacts' | '/vault' | '/intelligence'; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Companies', route: '/companies', icon: 'business-outline' },
  { label: 'Contacts', route: '/contacts', icon: 'people-outline' },
  { label: 'Career Vault', route: '/vault', icon: 'folder-outline' },
  { label: 'Career Intelligence', route: '/intelligence', icon: 'sparkles-outline' },
]

const accountLinks: { label: string; route: '/settings' | '/security' | '/help'; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Settings & Preferences', route: '/settings', icon: 'settings-outline' },
  { label: 'Security & Privacy', route: '/security', icon: 'shield-checkmark-outline' },
  { label: 'Help & Support', route: '/help', icon: 'help-circle-outline' },
]

export function ProfileDrawer() {
  const { palette } = useAppTheme()
  const { drawerOpen, closeDrawer } = useAppOverlay()
  const { internalUser, session, signOut } = useAuth()
  const { data: profile } = useProfileData()
  const { fromCache, lastSyncedAt } = useWorkspaceData()
  const router = useRouter()

  useEffect(() => {
    if (!drawerOpen) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDrawer()
      return true
    })
    return () => sub.remove()
  }, [drawerOpen, closeDrawer])

  const displayName = profile?.displayName || internalUser?.name || session?.user.email?.split('@')[0] || 'CareerOS Member'
  const subtitle = profile?.headline || profile?.currentRole || session?.user.email || 'CareerOS Workspace'
  const initials = displayName.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || 'CO'

  const navigateTo = (route: string) => {
    closeDrawer()
    router.push(route as never)
  }

  const handleSignOut = async () => {
    closeDrawer()
    await signOut()
    router.replace('/(auth)/login')
  }

  return (
    <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={closeDrawer}>
      <View style={styles.root}>
        <Pressable style={[styles.backdrop, { backgroundColor: palette.overlay }]} onPress={closeDrawer} />
        <SafeAreaView
          edges={['top', 'bottom']}
          style={[styles.drawer, { backgroundColor: palette.pageSecondary, borderRightColor: palette.border }]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: palette.border }]}>
            <View style={styles.headerTop}>
              <View style={[styles.avatar, { backgroundColor: palette.accentSoft }]}>
                <Text style={[styles.avatarText, { color: palette.accent }]}>{initials}</Text>
              </View>
              <Pressable onPress={closeDrawer} accessibilityLabel="Close drawer" style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={palette.textMuted} />
              </Pressable>
            </View>
            <Text style={[styles.name, { color: palette.text }]} numberOfLines={1}>{displayName}</Text>
            <Text style={[styles.headline, { color: palette.textMuted }]} numberOfLines={2}>{subtitle}</Text>
            <Pressable
              onPress={() => navigateTo('/profile')}
              style={({ pressed }) => [styles.viewProfileBtn, { borderColor: palette.border, opacity: pressed ? 0.8 : 1 }]}
            >
              <Text style={[styles.viewProfileText, { color: palette.accent }]}>View profile</Text>
              <Ionicons name="chevron-forward" size={14} color={palette.accent} />
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            <Text style={[styles.sectionLabel, { color: palette.textSubtle }]}>CAREER WORKSPACE</Text>
            {workspaceLinks.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => navigateTo(item.route)}
                style={({ pressed }) => [
                  styles.navItem,
                  pressed && { backgroundColor: palette.surfaceInteractive },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={palette.textMuted} />
                <Text style={[styles.navLabel, { color: palette.text }]}>{item.label}</Text>
              </Pressable>
            ))}

            <Text style={[styles.sectionLabel, { color: palette.textSubtle, marginTop: spacing.xl }]}>ACCOUNT</Text>
            {accountLinks.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => navigateTo(item.route)}
                style={({ pressed }) => [
                  styles.navItem,
                  pressed && { backgroundColor: palette.surfaceInteractive },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={palette.textMuted} />
                <Text style={[styles.navLabel, { color: palette.text }]}>{item.label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: palette.border }]}>
            <View style={styles.syncRow}>
              <Ionicons
                name={fromCache ? 'cloud-offline-outline' : 'cloud-done-outline'}
                size={15}
                color={fromCache ? palette.warning : palette.success}
              />
              <Text style={[styles.syncText, { color: palette.textMuted }]} numberOfLines={1}>
                {fromCache ? 'Offline cache active' : lastSyncedAt ? 'Synced with CareerOS' : 'Ready to sync'}
              </Text>
            </View>
            <Pressable
              onPress={() => { void handleSignOut() }}
              style={({ pressed }) => [
                styles.signOutBtn,
                { backgroundColor: 'rgba(239, 68, 68, 0.12)', opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Ionicons name="log-out-outline" size={18} color={palette.danger} />
              <Text style={[styles.signOutText, { color: palette.danger }]}>Sign out</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: StyleSheet.absoluteFill,
  drawer: {
    width: '82%',
    maxWidth: 320,
    height: '100%',
    borderRightWidth: 1,
  },
  header: {
    padding: spacing.lg,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
  },
  headline: {
    fontSize: 12,
    marginTop: 2,
  },
  viewProfileBtn: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  viewProfileText: {
    fontSize: 13,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    gap: spacing.md,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  syncText: {
    fontSize: 12,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 44,
    borderRadius: radii.md,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '600',
  },
})
