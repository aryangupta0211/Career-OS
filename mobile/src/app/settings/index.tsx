import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { PrimaryButton, SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useWorkspaceData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { clearUserOfflineData } from '@/services/sync/offlineDb'
import { radii, spacing } from '@/theme/tokens'
import type { ThemePreference } from '@/theme/tokens'

export default function SettingsScreen() {
  const { palette, themePreference, setThemePreference } = useAppTheme()
  const { internalUser, session, signOut } = useAuth()
  const { lastSyncedAt, fromCache } = useWorkspaceData()
  const router = useRouter()

  const handleClearCache = () => {
    Alert.alert('Clear local cache', 'Remove offline SQLite cached records for this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          void clearUserOfflineData(internalUser?.id ?? session?.user.id).then(() => {
            Alert.alert('Cleared', 'Offline cache cleared.')
          })
        },
      },
    ])
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <SurfaceCard>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Appearance</Text>
          <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2, marginBottom: spacing.md }}>
            Choose Dark (default), Light, or System theme.
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {(['dark', 'light', 'system'] as ThemePreference[]).map((pref) => {
              const active = themePreference === pref
              return (
                <Pressable
                  key={pref}
                  onPress={() => setThemePreference(pref)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? palette.accent : palette.surface,
                      borderColor: active ? palette.accent : palette.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? '#FFFFFF' : palette.textMuted, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' }}>
                    {pref}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </SurfaceCard>

        <SurfaceCard>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Storage & Synchronization</Text>
          <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 4, marginBottom: spacing.md }}>
            {fromCache ? 'Showing offline SQLite cache.' : lastSyncedAt ? `Last synced: ${lastSyncedAt}` : 'Not synced yet.'}
          </Text>
          <PrimaryButton label="Clear offline cache" variant="secondary" onPress={handleClearCache} />
        </SurfaceCard>

        <SurfaceCard>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Account</Text>
          <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 4, marginBottom: spacing.md }}>
            Signed in as {session?.user.email ?? 'Unknown'}
          </Text>
          <PrimaryButton
            label="Sign out"
            variant="danger"
            onPress={() => {
              void signOut().then(() => router.replace('/(auth)/login'))
            }}
          />
        </SurfaceCard>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  pill: { flex: 1, paddingVertical: 10, borderRadius: radii.md, borderWidth: 1, alignItems: 'center' },
})
