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

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginScreen() {
  const { palette } = useAppTheme()
  const { signIn, isConfigured } = useAuth()
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true)
    setServerError('')
    const result = await signIn(values.email, values.password)
    setSubmitting(false)
    if (!result.ok) {
      setServerError(result.error ?? 'Sign-in failed.')
      return
    }
    router.replace('/(tabs)')
  })

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.page }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <View style={[styles.logoBox, { backgroundColor: palette.accent }]}>
              <Text style={styles.logoLetter}>C</Text>
            </View>
            <Text style={[styles.brandName, { color: palette.text }]}>CareerOS</Text>
          </View>

          <SurfaceCard>
            <Text style={[styles.title, { color: palette.text }]}>Welcome back</Text>
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>
              Sign in with your CareerOS account to sync applications, tasks, and Vault files.
            </Text>

            {!isConfigured && (
              <View style={[styles.banner, { backgroundColor: 'rgba(245, 158, 11, 0.14)', borderColor: palette.warning }]}>
                <Text style={{ color: palette.warning, fontSize: 12 }}>
                  Configure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in mobile/.env to enable sign-in.
                </Text>
              </View>
            )}

            {serverError ? (
              <View style={[styles.banner, { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: palette.danger }]}>
                <Text style={{ color: palette.danger, fontSize: 13 }}>{serverError}</Text>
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
                    placeholder="••••••••"
                    placeholderTextColor={palette.textSubtle}
                    style={[styles.input, { backgroundColor: palette.surface, borderColor: errors.password ? palette.danger : palette.border, color: palette.text }]}
                  />
                )}
              />
              {errors.password && <Text style={[styles.errorText, { color: palette.danger }]}>{errors.password.message}</Text>}
            </View>

            <Link href="/(auth)/forgot-password" style={[styles.link, { color: palette.accent, alignSelf: 'flex-end', marginBottom: spacing.md }]}>
              Forgot password?
            </Link>

            <PrimaryButton label="Sign in" onPress={() => { void onSubmit() }} loading={submitting} />

            <View style={styles.footerRow}>
              <Text style={{ color: palette.textMuted, fontSize: 13 }}>New to CareerOS? </Text>
              <Link href="/(auth)/signup" style={[styles.link, { color: palette.accent }]}>
                Create account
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
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginBottom: spacing.xl },
  logoBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  logoLetter: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  brandName: { fontSize: 22, fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  subtitle: { fontSize: 13, lineHeight: 19, marginBottom: spacing.lg },
  banner: { borderWidth: 1, borderRadius: radii.sm, padding: spacing.md, marginBottom: spacing.md },
  field: { marginBottom: spacing.md },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { height: 46, borderWidth: 1, borderRadius: radii.md, paddingHorizontal: spacing.md, fontSize: 15 },
  errorText: { fontSize: 12, marginTop: 4 },
  link: { fontSize: 13, fontWeight: '600' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
})
