export type ThemePreference = 'dark' | 'light' | 'system'
export type ResolvedTheme = 'dark' | 'light'

export interface ThemePalette {
  page: string
  pageSecondary: string
  surface: string
  surfaceRaised: string
  surfaceMuted: string
  surfaceInteractive: string
  border: string
  text: string
  textMuted: string
  textSubtle: string
  accent: string
  accentSecondary: string
  accentSoft: string
  success: string
  warning: string
  danger: string
  info: string
  overlay: string
}

export const darkPalette: ThemePalette = {
  page: '#09090F',
  pageSecondary: '#10101A',
  surface: '#171722',
  surfaceRaised: '#1F1F2E',
  surfaceMuted: '#13131E',
  surfaceInteractive: '#242436',
  border: '#292936',
  text: '#F5F3FF',
  textMuted: '#A1A1AA',
  textSubtle: '#71717A',
  accent: '#885CF6',
  accentSecondary: '#6386F1',
  accentSoft: 'rgba(136, 92, 246, 0.16)',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  overlay: 'rgba(0, 0, 0, 0.65)',
}

export const lightPalette: ThemePalette = {
  page: '#F8F9FC',
  pageSecondary: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceRaised: '#F8F9FD',
  surfaceMuted: '#F1F3F9',
  surfaceInteractive: '#EBF0FA',
  border: '#E2E4EC',
  text: '#1E202E',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',
  accent: '#7C3AED',
  accentSecondary: '#4F46E5',
  accentSoft: 'rgba(124, 58, 237, 0.12)',
  success: '#059669',
  warning: '#D97706',
  danger: '#DC2626',
  info: '#2563EB',
  overlay: 'rgba(15, 23, 42, 0.45)',
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const
