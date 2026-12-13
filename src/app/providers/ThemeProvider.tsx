import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ThemeContext } from './themeContext'

export type Theme = 'light' | 'dark'
export type ThemePreference = 'light' | 'dark' | 'system'

const themeStorageKey = 'careeros-theme-v1'

function getSystemTheme(): Theme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(themeStorageKey)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
    return 'dark'
  } catch (error) {
    console.warn('CareerOS could not read the saved theme preference.', error)
    return 'dark'
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themePreference, setThemePreference] = useState<ThemePreference>(readThemePreference)
  const [systemTheme, setSystemTheme] = useState<Theme>(getSystemTheme)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const theme: Theme = themePreference === 'system' ? systemTheme : themePreference

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(themeStorageKey, themePreference)
    } catch (error) {
      console.error('CareerOS could not persist the theme preference.', error)
    }
  }, [theme, themePreference])

  const value = useMemo(() => ({
    theme,
    themePreference,
    setThemePreference,
    toggleTheme: () => setThemePreference((current) => {
      const active = current === 'system' ? getSystemTheme() : current
      return active === 'light' ? 'dark' : 'light'
    }),
  }), [theme, themePreference])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
