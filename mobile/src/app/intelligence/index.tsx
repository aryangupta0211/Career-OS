import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { EmptyStateView, StatusBadge, SurfaceCard } from '@/components/common/StateViews'
import { useAppTheme } from '@/providers/ThemeProvider'
import { spacing } from '@/theme/tokens'

export default function IntelligenceScreen() {
  const { palette } = useAppTheme()
  const router = useRouter()

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Career Intelligence</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <SurfaceCard>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
            <Text style={{ color: palette.text, fontSize: 16, fontWeight: '700' }}>Mobile Intelligence Status</Text>
            <StatusBadge label="Preview" tone="warning" />
          </View>
          <Text style={{ color: palette.textMuted, fontSize: 13, lineHeight: 20 }}>
            Backend endpoints for JD extraction, deterministic resume matching, and interview prep generation exist on the server (`/api/intelligence/*`). Mobile interactive workflows are scheduled for a future milestone.
          </Text>
        </SurfaceCard>

        <EmptyStateView
          icon="sparkles-outline"
          title="Mobile AI workflows coming soon"
          description="Use the CareerOS web workspace for full JD extraction and resume-to-role matching while mobile flows are finalized."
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
