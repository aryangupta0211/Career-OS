import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { PrimaryButton, SurfaceCard } from '@/components/common/StateViews'
import { useAppTheme } from '@/providers/ThemeProvider'
import { spacing } from '@/theme/tokens'

export default function HelpScreen() {
  const { palette } = useAppTheme()
  const router = useRouter()

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Help & Support</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <SurfaceCard>
          <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>Frequently Asked Questions</Text>
          <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 6, lineHeight: 20 }}>
            • Data syncs automatically with your CareerOS account over HTTPS.{'\n'}
            • Career Vault files are private and accessed only via short-lived signed URLs.{'\n'}
            • Signing out clears all local cached data from this device.
          </Text>
        </SurfaceCard>
        <PrimaryButton
          label="Contact Support"
          variant="secondary"
          onPress={() => { void Linking.openURL('mailto:hello@careeros.example?subject=CareerOS%20Mobile%20Support') }}
        />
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
