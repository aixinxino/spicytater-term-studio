import { computed } from 'vue'
export function useSiteNavigation() {
  const config = useRuntimeConfig()
  const route = useRoute()
  const siteOrigin = computed(() => String(config.public.siteUrl || '').replace(/\/+$/, ''))

  function siteHref(path: string) {
    const normalized = path.startsWith('/') ? path : `/${path}`
    return siteOrigin.value ? `${siteOrigin.value}${normalized}` : normalized
  }

  const returnUrl = computed(() => {
    return `/terms${route.fullPath === '/' ? '/' : route.fullPath}`
  })

  const loginHref = computed(() => {
    const query = new URLSearchParams({ redirect: returnUrl.value })
    return siteHref(`/login?${query.toString()}`)
  })

  function goToLogin() {
    if (!import.meta.client) return
    window.location.assign(loginHref.value)
  }

  return {
    siteHref,
    loginHref,
    goToLogin,
  }
}
