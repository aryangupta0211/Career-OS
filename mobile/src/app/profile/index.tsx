import { useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LoadingView, PrimaryButton, SurfaceCard } from '@/components/common/StateViews'
import { useAuth } from '@/providers/AuthProvider'
import { getMobileQueryClient, useProfileData } from '@/providers/QueryProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { careerOsApi } from '@/services/api/client'
import { radii, spacing } from '@/theme/tokens'
import type { UserProfile } from '@/types'

export default function ProfileScreen() {
  const { palette } = useAppTheme()
  const { session } = useAuth()
  const { data: profile, isLoading } = useProfileData()
  const router = useRouter()

  const [draft, setDraft] = useState<Partial<UserProfile>>({})
  const [saving, setSaving] = useState(false)

  const displayName = draft.displayName ?? profile?.displayName ?? ''
  const headline = draft.headline ?? profile?.headline ?? ''
  const location = draft.location ?? profile?.location ?? ''
  const currentRole = draft.currentRole ?? profile?.currentRole ?? ''
  const bio = draft.bio ?? profile?.bio ?? ''

  const handleSave = async () => {
    if (!session?.access_token || !profile) return
    if (!displayName.trim()) {
      Alert.alert('Validation', 'Display name is required.')
      return
    }
    setSaving(true)
    try {
      await careerOsApi.updateProfile(session.access_token, {
        ...profile,
        displayName: displayName.trim(),
        headline: headline.trim(),
        location: location.trim(),
        currentRole: currentRole.trim(),
        bio: bio.trim(),
      })
      await getMobileQueryClient().invalidateQueries({ queryKey: ['profile'] })
      setDraft({})
      Alert.alert('Saved', 'Profile updated.')
    } catch (err) {
      Alert.alert('Save failed', err instanceof Error ? err.message : 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.page }]}>
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.pageSecondary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={22} color={palette.text} /></Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Profile</Text>
      </View>
      {isLoading ? (
        <LoadingView />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
          <SurfaceCard>
            <Text style={{ color: palette.textSubtle, fontSize: 11, fontWeight: '700' }}>EMAIL</Text>
            <Text style={{ color: palette.text, fontSize: 15, marginTop: 4 }}>{profile?.email || session?.user.email || '—'}</Text>
          </SurfaceCard>

          <View>
            <Text style={[styles.label, { color: palette.textMuted }]}>Display name *</Text>
            <TextInput
              value={displayName}
              onChangeText={(value) => setDraft((prev) => ({ ...prev, displayName: value }))}
              style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
            />
          </View>
          <View>
            <Text style={[styles.label, { color: palette.textMuted }]}>Headline</Text>
            <TextInput
              value={headline}
              onChangeText={(value) => setDraft((prev) => ({ ...prev, headline: value }))}
              placeholder="e.g. Senior Full-Stack Engineer"
              placeholderTextColor={palette.textSubtle}
              style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
            />
          </View>
          <View>
            <Text style={[styles.label, { color: palette.textMuted }]}>Current role</Text>
            <TextInput
              value={currentRole}
              onChangeText={(value) => setDraft((prev) => ({ ...prev, currentRole: value }))}
              style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
            />
          </View>
          <View>
            <Text style={[styles.label, { color: palette.textMuted }]}>Location</Text>
            <TextInput
              value={location}
              onChangeText={(value) => setDraft((prev) => ({ ...prev, location: value }))}
              style={[styles.input, { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
            />
          </View>
          <View>
            <Text style={[styles.label, { color: palette.textMuted }]}>Bio</Text>
            <TextInput
              value={bio}
              onChangeText={(value) => setDraft((prev) => ({ ...prev, bio: value }))}
              multiline
              numberOfLines={3}
              style={[styles.input, { height: 90, paddingTop: 10, backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }]}
            />
          </View>

          <PrimaryButton label="Save profile" onPress={() => { void handleSave() }} loading={saving} />
        </ScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { height: 46, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 15 },
})
