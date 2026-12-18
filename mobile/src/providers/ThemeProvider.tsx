import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Platform, useColorScheme } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import {
  darkPalette,
  lightPalette,
  type ResolvedTheme,
  type ThemePalette,
  type ThemePreference,
} from '@/theme/tokens'

const THEME_STORAGE_KEY = 'careeros_theme_preference_v1'

interface ThemeContextValue {
  themePreference: ThemePreference
  resolvedTheme: ResolvedTheme
  palette: ThemePalette
  setThemePreference: (pref: ThemePreference) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme()
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('dark')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const stored = Platform.OS === 'web'
          ? (typeof localStorage !== 'undefined' ? localStorage.getItem(THEME_STORAGE_KEY) : null)
          : await SecureStore.getItemAsync(THEME_STORAGE_KEY)
        if (active && (stored === 'dark' || stored === 'light' || stored === 'system')) {
          setThemePreferenceState(stored)
        }
      } catch {
        // Default to dark theme if storage is unavailable
      }
    }
    void load()
    return () => { active = false }
  }, [])

  const setThemePreference = (pref: ThemePreference) => {
    setThemePreferenceState(pref)
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, pref)
      } catch {
        // Ignore
      }
      return
    }
    void SecureStore.setItemAsync(THEME_STORAGE_KEY, pref).catch(() => {})
  }

  const resolvedTheme: ResolvedTheme = themePreference === 'system'
    ? (systemScheme === 'light' ? 'light' : 'dark')
    : themePreference

  const value = useMemo<ThemeContextValue>(() => ({
    themePreference,
    resolvedTheme,
    palette: resolvedTheme === 'light' ? lightPalette : darkPalette,
    setThemePreference,
  }), [themePreference, resolvedTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useAppTheme must be used inside ThemeProvider')
  return ctx
}
