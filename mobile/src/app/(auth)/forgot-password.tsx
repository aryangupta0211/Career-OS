import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Link } from 'expo-router'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/providers/AuthProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { PrimaryButton, SurfaceCard } from '@/components/common/StateViews'
import { radii, spacing } from '@/theme/tokens'

const resetSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
})

type ResetForm = z.infer<typeof resetSchema>

export default function ForgotPasswordScreen() {
  const { palette } = useAppTheme()
  const { requestPasswordReset } = useAuth()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { control, handleSubmit, formState: { errors } } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true)
    setError('')
    const result = await requestPasswordReset(values.email)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error ?? 'Could not send reset email.')
      return
    }
    setSent(true)
  })

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.page }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <SurfaceCard>
            <Text style={[styles.title, { color: palette.text }]}>Reset password</Text>
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>
              Enter your account email and we will send password recovery instructions if an account exists.
            </Text>

            {sent ? (
              <View style={[styles.banner, { backgroundColor: 'rgba(16, 185, 129, 0.14)', borderColor: palette.success }]}>
                <Text style={{ color: palette.success, fontSize: 13 }}>
                  If that email is registered, a password reset link has been sent.
                </Text>
              </View>
            ) : null}

            {error ? (
              <View style={[styles.banner, { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: palette.danger }]}>
                <Text style={{ color: palette.danger, fontSize: 13 }}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textMuted }]}>Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="you@domain.com"
                    placeholderTextColor={palette.textSubtle}
                    style={[styles.input, { backgroundColor: palette.surface, borderColor: errors.email ? palette.danger : palette.border, color: palette.text }]}
                  />
                )}
              />
              {errors.email && <Text style={[styles.errorText, { color: palette.danger }]}>{errors.email.message}</Text>}
            </View>

            <PrimaryButton label="Send reset link" onPress={() => { void onSubmit() }} loading={submitting} />

            <View style={styles.footerRow}>
              <Link href="/(auth)/login" style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
                Back to sign in
              </Link>
            </View>
          </SurfaceCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  subtitle: { fontSize: 13, lineHeight: 19, marginBottom: spacing.lg },
  banner: { borderWidth: 1, borderRadius: radii.sm, padding: spacing.md, marginBottom: spacing.md },
  field: { marginBottom: spacing.md },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { height: 46, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 15 },
  errorText: { fontSize: 12, marginTop: 4 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
})
