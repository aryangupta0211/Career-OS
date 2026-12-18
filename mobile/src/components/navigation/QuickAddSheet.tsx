import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useAppOverlay } from '@/providers/AppOverlayProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { radii, spacing } from '@/theme/tokens'

const actions: {
  id: string
  label: string
  subtitle: string
  icon: keyof typeof Ionicons.glyphMap
  route: string
}[] = [
  { id: 'application', label: 'New application', subtitle: 'Track a role in your pipeline', icon: 'briefcase-outline', route: '/(tabs)/applications?create=1' },
  { id: 'task', label: 'New task', subtitle: 'Add a follow-up or deadline', icon: 'checkbox-outline', route: '/(tabs)/tasks?create=1' },
  { id: 'event', label: 'New event', subtitle: 'Schedule an interview or call', icon: 'calendar-outline', route: '/(tabs)/calendar?create=1' },
  { id: 'company', label: 'Add company', subtitle: 'Save a target organization', icon: 'business-outline', route: '/companies?create=1' },
  { id: 'contact', label: 'Add contact', subtitle: 'Save a recruiter or referral', icon: 'person-add-outline', route: '/contacts?create=1' },
  { id: 'vault', label: 'Upload document', subtitle: 'Add a resume or file to Vault', icon: 'cloud-upload-outline', route: '/vault?upload=1' },
]

export function QuickAddSheet() {
  const { palette } = useAppTheme()
  const { quickAddOpen, quickAddContext, closeQuickAdd } = useAppOverlay()
  const router = useRouter()

  const handleSelect = (baseRoute: string) => {
    const companyParam = quickAddContext.companyId ? `&companyId=${encodeURIComponent(quickAddContext.companyId)}` : ''
    closeQuickAdd()
    router.push(`${baseRoute}${companyParam}` as never)
  }

  return (
    <Modal visible={quickAddOpen} transparent animationType="slide" onRequestClose={closeQuickAdd}>
      <View style={styles.root}>
        <Pressable style={[styles.backdrop, { backgroundColor: palette.overlay }]} onPress={closeQuickAdd} />
        <View style={[styles.sheet, { backgroundColor: palette.pageSecondary, borderColor: palette.border }]}>
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: palette.border }]} />
          </View>
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.text }]}>Quick Add</Text>
            <Pressable onPress={closeQuickAdd} accessibilityLabel="Close quick add">
              <Ionicons name="close" size={22} color={palette.textMuted} />
            </Pressable>
          </View>
          {actions.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleSelect(item.route)}
              style={({ pressed }) => [
                styles.row,
                { borderBottomColor: palette.border, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: palette.accentSoft }]}>
                <Ionicons name={item.icon} size={20} color={palette.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: palette.text }]}>{item.label}</Text>
                <Text style={[styles.rowSub, { color: palette.textMuted }]}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={palette.textSubtle} />
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: StyleSheet.absoluteFill,
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radii.full,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
})
