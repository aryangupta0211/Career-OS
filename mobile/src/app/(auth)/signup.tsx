import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Link, useRouter } from 'expo-router'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/providers/AuthProvider'
import { useAppTheme } from '@/providers/ThemeProvider'
import { PrimaryButton, SurfaceCard } from '@/components/common/StateViews'
import { radii, spacing } from '@/theme/tokens'

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type SignupForm = z.infer<typeof signupSchema>

export default function SignupScreen() {
  const { palette } = useAppTheme()
  const { signUp } = useAuth()
  const [serverError, setServerError] = useState('')
  const [confirmationSent, setConfirmationSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  const { control, handleSubmit, formState: { errors } } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true)
    setServerError('')
    const result = await signUp(values.name, values.email, values.password)
    setSubmitting(false)
    if (!result.ok) {
      setServerError(result.error ?? 'Could not create account.')
      return
    }
    if (result.needsConfirmation) {
      setConfirmationSent(true)
      return
    }
    router.replace('/(tabs)')
  })

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.page }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <SurfaceCard>
            <Text style={[styles.title, { color: palette.text }]}>Create your account</Text>
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>
              Start organizing your career search with CareerOS.
            </Text>

            {confirmationSent ? (
              <View style={[styles.banner, { backgroundColor: 'rgba(16, 185, 129, 0.14)', borderColor: palette.success }]}>
                <Text style={{ color: palette.success, fontSize: 13, lineHeight: 19 }}>
                  Check your email for a confirmation link before signing in.
                </Text>
              </View>
            ) : null}

            {serverError ? (
              <View style={[styles.banner, { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: palette.danger }]}>
                <Text style={{ color: palette.danger, fontSize: 13 }}>{serverError}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textMuted }]}>Full name</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Aryan Gupta"
                    placeholderTextColor={palette.textSubtle}
                    style={[styles.input, { backgroundColor: palette.surface, borderColor: errors.name ? palette.danger : palette.border, color: palette.text }]}
                  />
                )}
              />
              {errors.name && <Text style={[styles.errorText, { color: palette.danger }]}>{errors.name.message}</Text>}
            </View>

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

            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textMuted }]}>Password</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    placeholder="Minimum 8 characters"
                    placeholderTextColor={palette.textSubtle}
                    style={[styles.input, { backgroundColor: palette.surface, borderColor: errors.password ? palette.danger : palette.border, color: palette.text }]}
                  />
                )}
              />
              {errors.password && <Text style={[styles.errorText, { color: palette.danger }]}>{errors.password.message}</Text>}
            </View>

            <PrimaryButton label="Create account" onPress={() => { void onSubmit() }} loading={submitting} />

            <View style={styles.footerRow}>
              <Text style={{ color: palette.textMuted, fontSize: 13 }}>Already have an account? </Text>
              <Link href="/(auth)/login" style={{ color: palette.accent, fontSize: 13, fontWeight: '600' }}>
                Sign in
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
