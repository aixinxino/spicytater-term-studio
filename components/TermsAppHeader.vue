<template>
  <header class="terms-site-header terms-site-header--landing" aria-label="全局导航栏">
    <nav class="terms-main-nav" aria-label="Vibe Coding 导航">
      <NuxtLink to="/" :class="{ 'terms-main-nav__active': route.path === '/' }">首页</NuxtLink>
      <NuxtLink to="/catalog" :class="{ 'terms-main-nav__active': route.path.startsWith('/catalog') || /^\/[^/]+$/.test(route.path) }">内容目录</NuxtLink>
    </nav>
    <div class="terms-header-actions">
      <button type="button" class="terms-header-action terms-theme-action" :title="isDark ? '切换到亮色模式' : '切换到暗色模式'" :aria-label="isDark ? '切换到亮色模式' : '切换到暗色模式'" @click="toggleTheme"><Sun v-if="isDark" /><Moon v-else /></button>
      <button type="button" class="terms-header-action terms-menu-action" aria-label="打开导航菜单" @click="mobileOpen = true"><Menu /></button>
    </div>
  </header>
  <UiDrawer :show="mobileOpen" title="内容导航" placement="right" @update:show="mobileOpen = $event">
    <div class="terms-mobile-nav">
      <span class="terms-mobile-nav__label">Vibe Coding 导航</span>
      <NuxtLink to="/" class="terms-mobile-nav__item" @click="mobileOpen = false">首页<ChevronRight /></NuxtLink>
      <NuxtLink to="/catalog" class="terms-mobile-nav__item" @click="mobileOpen = false">内容目录<ChevronRight /></NuxtLink>
    </div>
  </UiDrawer>
</template>

<script setup lang="ts">
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'
import Menu from 'lucide-vue-next/dist/esm/icons/menu.js'
import Moon from 'lucide-vue-next/dist/esm/icons/moon.js'
import Sun from 'lucide-vue-next/dist/esm/icons/sun.js'
const mobileOpen = ref(false)
const route = useRoute()
const { isDark, toggleTheme, initTheme } = useTheme()
onMounted(initTheme)
</script>
