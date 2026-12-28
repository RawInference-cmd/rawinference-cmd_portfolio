import { useEffect, useState } from 'react'

export const THEME_STORAGE_KEY = 'portfolio-material-theme'
export const THEME_SYNC_EVENT = 'portfolio-theme-mode'

function getInitialTheme() {
  if (typeof window === 'undefined') {
    return 'dark'
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    return stored === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors (e.g., private browsing or disabled storage)
    }
  }, [theme])

  useEffect(() => {
    const handleSync = (event) => {
      const next = event?.detail
      if (next === 'dark' || next === 'light') {
        setTheme((prev) => (prev === next ? prev : next))
      }
    }
    window.addEventListener(THEME_SYNC_EVENT, handleSync)
    return () => window.removeEventListener(THEME_SYNC_EVENT, handleSync)
  }, [])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return {
    theme,
    setTheme,
    toggleTheme,
    isDark: theme === 'dark',
  }
}

export default useTheme
