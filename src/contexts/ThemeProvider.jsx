import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { StorageService } from '../storage/StorageService'
import { useMediaQuery } from '../hooks/useMediaQuery'

const ThemeContext = createContext(null)

const THEME_KEY = 'theme'
const DEFAULT_THEME = 'dark'

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const stored = StorageService.get(THEME_KEY, DEFAULT_THEME)
    return ['light', 'dark', 'system'].includes(stored) ? stored : DEFAULT_THEME
  })

  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const resolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme
    root.dataset.theme = resolvedTheme
  }, [resolvedTheme])

  const setTheme = useCallback((next) => {
    setThemeState(next)
    StorageService.set(THEME_KEY, next)
  }, [])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, isDark: resolvedTheme === 'dark' }),
    [theme, resolvedTheme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}

export default ThemeProvider
