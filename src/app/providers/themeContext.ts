import { createContext } from 'react'
import type { Theme, ThemePreference } from './ThemeProvider'

export interface ThemeContextValue {
  theme: Theme
  themePreference: ThemePreference
  setThemePreference: (preference: ThemePreference) => void
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
