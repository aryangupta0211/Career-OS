import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAppTheme } from '@/providers/ThemeProvider'
import { radii, spacing } from '@/theme/tokens'

export function SurfaceCard({
  children,
  onPress,
  highlighted = false,
}: {
  children: ReactNode
  onPress?: () => void
  highlighted?: boolean
}) {
  const { palette } = useAppTheme()
  const style = [
    styles.card,
    {
      backgroundColor: highlighted ? palette.accent : palette.pageSecondary,
      borderColor: highlighted ? palette.accent : palette.border,
    },
  ]

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [style, pressed && { opacity: 0.88 }]}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    )
  }

  return <View style={style}>{children}</View>
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  variant?: 'primary' | 'secondary' | 'danger'
}) {
  const { palette } = useAppTheme()
  const bg = variant === 'primary'
    ? palette.accent
    : variant === 'danger'
      ? 'rgba(239, 68, 68, 0.16)'
      : palette.surface
  const textColor = variant === 'primary'
    ? '#FFFFFF'
    : variant === 'danger'
      ? palette.danger
      : palette.text

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'secondary' ? palette.border : 'transparent',
          borderWidth: variant === 'secondary' ? 1 : 0,
          opacity: disabled || loading ? 0.55 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  )
}

export function StatusBadge({ label, tone = 'accent' }: { label: string; tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'muted' }) {
  const { palette } = useAppTheme()
  const colorMap = {
    accent: { bg: palette.accentSoft, fg: palette.accent },
    success: { bg: 'rgba(16, 185, 129, 0.15)', fg: palette.success },
    warning: { bg: 'rgba(245, 158, 11, 0.15)', fg: palette.warning },
    danger: { bg: 'rgba(239, 68, 68, 0.15)', fg: palette.danger },
    info: { bg: 'rgba(59, 130, 246, 0.15)', fg: palette.info },
    muted: { bg: palette.surfaceMuted, fg: palette.textMuted },
  }[tone]

  return (
    <View style={[styles.badge, { backgroundColor: colorMap.bg }]}>
      <Text style={[styles.badgeText, { color: colorMap.fg }]}>{label}</Text>
    </View>
  )
}

export function LoadingView({ message = 'Loading workspace...' }: { message?: string }) {
  const { palette } = useAppTheme()
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={palette.accent} />
      <Text style={[styles.stateBody, { color: palette.textMuted, marginTop: spacing.md }]}>{message}</Text>
    </View>
  )
}

export function EmptyStateView({
  icon = 'sparkles-outline',
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: keyof typeof Ionicons.glyphMap
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  const { palette } = useAppTheme()
  return (
    <View style={[styles.emptyCard, { backgroundColor: palette.pageSecondary, borderColor: palette.border }]}>
      <View style={[styles.emptyIconWrap, { backgroundColor: palette.accentSoft }]}>
        <Ionicons name={icon} size={24} color={palette.accent} />
      </View>
      <Text style={[styles.stateTitle, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.stateBody, { color: palette.textMuted }]}>{description}</Text>
      {actionLabel && onAction && (
        <View style={{ marginTop: spacing.md }}>
          <PrimaryButton label={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  )
}

export function ErrorStateView({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  const { palette } = useAppTheme()
  return (
    <View style={[styles.emptyCard, { backgroundColor: palette.pageSecondary, borderColor: palette.danger }]}>
      <View style={[styles.emptyIconWrap, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
        <Ionicons name="alert-circle-outline" size={24} color={palette.danger} />
      </View>
      <Text style={[styles.stateTitle, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.stateBody, { color: palette.textMuted }]}>{message}</Text>
      {onRetry && (
        <View style={{ marginTop: spacing.md }}>
          <PrimaryButton label="Retry" onPress={onRetry} variant="secondary" />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  button: {
    minHeight: 46,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  emptyCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  stateBody: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
})
