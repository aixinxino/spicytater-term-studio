const STORAGE_KEY = 'app-theme'

export function useTheme() {
  const isDark = useState<boolean>('site-theme-dark', () => false)

  function applyTheme() {
    if (!import.meta.client) return
    const html = document.documentElement
    if (isDark.value) {
      html.setAttribute('data-theme', 'dark')
      html.style.colorScheme = 'dark'
      return
    }
    html.removeAttribute('data-theme')
    html.style.colorScheme = 'light'
  }

  function initTheme() {
    if (!import.meta.client) return
    const stored = localStorage.getItem(STORAGE_KEY)
    isDark.value = stored
      ? stored === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches
    applyTheme()
  }

  function toggleTheme() {
    isDark.value = !isDark.value
    if (!import.meta.client) return
    localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
    applyTheme()
  }

  return {
    isDark: readonly(isDark),
    toggleTheme,
    initTheme,
  }
}
