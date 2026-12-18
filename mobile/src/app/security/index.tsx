import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { spacing } from '@/theme/tokens'

export default function SecurityScreen() {
  const { palette } = useAppTheme()
  const { session, internalUser } = useAuth()
  const router = useRouter()

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Security & Privacy</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <SurfaceCard>
          <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>Session Protection</Text>
          <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 4, lineHeight: 20 }}>
            Authentication tokens are stored in Android Keystore via Expo SecureStore. All API requests are verified on the CareerOS server using your Supabase bearer token.
          </Text>
        </SurfaceCard>
        <SurfaceCard>
          <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>Verified Identity</Text>
          <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 4 }}>
            Account: {internalUser?.email ?? session?.user.email ?? 'Not signed in'}
          </Text>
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
})
