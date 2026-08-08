import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const siteUiRoot = fileURLToPath(new URL('./packages/site-ui/components', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-07-01',
  devtools: { enabled: false },
  // 开发环境固定使用 IPv4，访问时使用 http://127.0.0.1:<port>。
  devServer: {
    host: '127.0.0.1',
  },
  ssr: true,
  experimental: {
    // 术语库没有客户端 routeRules 更新需求；关闭后避免开发期依赖重载造成 #app-manifest 虚拟模块失效。
    appManifest: false,
    // 开发服务重启或重新生成 chunk 后，旧标签页应立即刷新到当前构建，
    // 避免继续请求已经失效的哈希文件并导致页面白屏。
    emitRouteChunkError: 'automatic-immediate',
  },
  app: {
    baseURL: '/',
    head: {
      htmlAttrs: { lang: 'zh-CN', 'data-theme-scope': 'site' },
      title: 'AI 协作表达指南',
      titleTemplate: '%s - SPICYTATER AI 协作表达指南',
      link: [
        { rel: 'icon', type: 'image/webp', href: '/favicon-optimized.webp' },
        { rel: 'apple-touch-icon', href: '/favicon-optimized.webp' }
      ],
      meta: [
        { name: 'description', content: '看懂 AI 做产品时提到的专业词，把真实需求说明成可以执行和验收的要求。' },
        { name: 'theme-color', content: '#ffffff' }
      ]
    }
  },
  components: [
    { path: '~/components', pathPrefix: false },
    { path: siteUiRoot, pathPrefix: false, extensions: ['vue'] }
  ],
  css: ['~/assets/css/main.css'],
  runtimeConfig: { public: { siteUrl: '' } },
  vite: {
    plugins: [tailwindcss()],
    server: {
      watch: {
        // 这些目录只保存视觉验收产物，不应触发 Vite/Nuxt 重新扫描。
        ignored: ['**/.qa-*/**', '**/5174/**', '**/tmp/**'],
      },
    },
  }
})
