import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { TopHeader } from '@/components/navigation/TopHeader'
import { SurfaceCard } from '@/components/common/StateViews'
import { useAppTheme } from '@/providers/ThemeProvider'
import { radii, spacing } from '@/theme/tokens'

const sections: {
  title: string
  items: { label: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap; route: string }[]
}[] = [
  {
    title: 'WORKSPACE',
    items: [
      { label: 'Companies', subtitle: 'Target organizations & notes', icon: 'business-outline', route: '/companies' },
      { label: 'Contacts', subtitle: 'Recruiters, referrals & networking', icon: 'people-outline', route: '/contacts' },
      { label: 'Career Vault', subtitle: 'Resumes, JDs & private documents', icon: 'folder-outline', route: '/vault' },
      { label: 'Career Intelligence', subtitle: 'JD extraction & resume insights', icon: 'sparkles-outline', route: '/intelligence' },
    ],
  },
  {
    title: 'ACCOUNT & SUPPORT',
    items: [
      { label: 'Profile', subtitle: 'Headline, bio, skills & links', icon: 'person-outline', route: '/profile' },
      { label: 'Settings', subtitle: 'Appearance, reminders & cache', icon: 'settings-outline', route: '/settings' },
      { label: 'Help & Support', subtitle: 'FAQs & troubleshooting', icon: 'help-circle-outline', route: '/help' },
    ],
  },
]

export default function MoreScreen() {
  const { palette } = useAppTheme()
  const router = useRouter()

  return (
    <View style={[styles.screen, { backgroundColor: palette.page }]}>
      <TopHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: palette.text }]}>More</Text>
        {sections.map((section) => (
          <View key={section.title} style={{ gap: spacing.sm }}>
            <Text style={[styles.sectionLabel, { color: palette.textSubtle }]}>{section.title}</Text>
            <SurfaceCard>
              {section.items.map((item, idx) => (
                <Pressable
                  key={item.route}
                  onPress={() => router.push(item.route as never)}
                  style={({ pressed }) => [
                    styles.row,
                    idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <View style={[styles.iconBox, { backgroundColor: palette.accentSoft }]}>
                    <Ionicons name={item.icon} size={19} color={palette.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowTitle, { color: palette.text }]}>{item.label}</Text>
                    <Text style={[styles.rowSub, { color: palette.textMuted }]}>{item.subtitle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={palette.textSubtle} />
                </Pressable>
              ))}
            </SurfaceCard>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: 32 },
  heading: { fontSize: 22, fontWeight: '800' },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  iconBox: { width: 38, height: 38, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '600' },
  rowSub: { fontSize: 12, marginTop: 2 },
})
