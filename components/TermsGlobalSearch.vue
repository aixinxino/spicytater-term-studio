<template>
  <UiDialog
    :show="true"
    title="全站搜索"
    root-class="terms-global-search"
    panel-class="terms-global-search__panel"
    content-class="terms-global-search__content"
    max-width="620px"
    @update:show="handleDialogVisibility"
  >
    <div class="terms-search-shell">
      <div class="terms-search-header">
        <Search class="terms-search-header__icon" aria-hidden="true" />
        <input
          ref="input"
          v-model="keyword"
          class="terms-search-input"
          type="search"
          placeholder="搜索课程、项目、帖子、VibeCoding...（Esc 退出）"
          aria-label="搜索课程、项目、帖子和 VibeCoding"
          @input="scheduleSearch"
          @keydown.esc="emit('close')"
          @keydown.down.prevent="moveSelection(1)"
          @keydown.up.prevent="moveSelection(-1)"
          @keydown.enter.prevent="openSelected"
        />
      </div>

      <div v-if="keyword.trim() || loading" class="terms-search-body">
        <DataLoading v-if="loading" size="small" text="正在搜索课程、项目、帖子和 VibeCoding..." />
        <div v-else-if="sections.length" class="terms-search-results">
          <section v-for="section in sections" :key="section.key" class="terms-search-group">
            <h3 class="terms-search-group__title">
              <component :is="section.icon" aria-hidden="true" />
              {{ section.label }}
            </h3>
            <a
              v-for="item in section.items"
              :key="item.selectionKey"
              :href="resultHref(item.path)"
              class="terms-search-result"
              :class="{ 'terms-search-result--active': selectedKey === item.selectionKey }"
              @mouseenter="selectedKey = item.selectionKey"
            >
              <span class="terms-search-result__copy">
                <strong>{{ item.title }}</strong>
                <small v-if="item.description">{{ item.description }}</small>
              </span>
              <ChevronRight aria-hidden="true" />
            </a>
          </section>
        </div>
        <div v-else class="terms-search-empty">
          <CloudOff aria-hidden="true" />
          <p>未找到与“{{ keyword }}”相关的结果</p>
        </div>
      </div>

      <footer class="terms-search-footer">
        <span><kbd>↑↓</kbd> 切换</span>
        <span><kbd>↵</kbd> 确认</span>
        <span><kbd>ESC</kbd> 关闭</span>
      </footer>
    </div>
  </UiDialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BookOpen from 'lucide-vue-next/dist/esm/icons/book-open.js'
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'
import CloudOff from 'lucide-vue-next/dist/esm/icons/cloud-off.js'
import GraduationCap from 'lucide-vue-next/dist/esm/icons/graduation-cap.js'
import Lightbulb from 'lucide-vue-next/dist/esm/icons/lightbulb.js'
import MessageCircleQuestion from 'lucide-vue-next/dist/esm/icons/message-circle-question-mark.js'
import MessagesSquare from 'lucide-vue-next/dist/esm/icons/messages-square.js'
import Rocket from 'lucide-vue-next/dist/esm/icons/rocket.js'
import Search from 'lucide-vue-next/dist/esm/icons/search.js'

interface SearchItem {
  id?: string | number
  title?: string
  description?: string
  path?: string
}

interface DisplaySearchItem {
  id?: string | number
  title: string
  description: string
  path: string
  selectionKey: string
}

const emit = defineEmits<{ close: [] }>()
const input = ref<HTMLInputElement | null>(null)
const keyword = ref('')
const loading = ref(false)
const results = ref<Record<string, SearchItem[]>>({})
const selectedKey = ref('')
const { searchAll } = useTermsApi()
const { siteHref } = useSiteNavigation()
let timer: ReturnType<typeof setTimeout> | undefined

const sectionMeta = [
  { key: 'terms', label: '表达指南 / Guide', icon: BookOpen },
  { key: 'termQuestions', label: '词条问答 / Questions', icon: MessageCircleQuestion },
  { key: 'courses', label: '课程 / Courses', icon: GraduationCap },
  { key: 'posts', label: '社区帖子 / Posts', icon: MessagesSquare },
  { key: 'projects', label: '项目实战 / Projects', icon: Rocket },
  { key: 'vibes', label: 'VibeCoding 共创 / Vibes', icon: Lightbulb },
]

const sections = computed(() => sectionMeta.flatMap(meta => {
  const items = (results.value[meta.key] || []).map((item, index): DisplaySearchItem => ({
    ...item,
    title: String(item.title || '未命名内容'),
    description: String(item.description || ''),
    path: String(item.path || '/'),
    selectionKey: `${meta.key}-${String(item.id ?? index)}-${String(item.path || '/')}`,
  }))
  return items.length ? [{ ...meta, items }] : []
}))

const selectableItems = computed(() => sections.value.flatMap(section => section.items))

function resultHref(path: string) {
  return path.startsWith('/terms/') ? path : siteHref(path)
}

function handleDialogVisibility(show: boolean) {
  if (!show) emit('close')
}

function scheduleSearch() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(runSearch, 300)
}

async function runSearch() {
  const value = keyword.value.trim()
  if (!value) {
    results.value = {}
    selectedKey.value = ''
    return
  }
  loading.value = true
  try {
    results.value = await searchAll(value)
    selectedKey.value = selectableItems.value[0]?.selectionKey || ''
  } catch {
    results.value = {}
    selectedKey.value = ''
  } finally {
    loading.value = false
  }
}

function moveSelection(direction: number) {
  if (!selectableItems.value.length) return
  const current = selectableItems.value.findIndex(item => item.selectionKey === selectedKey.value)
  const next = Math.min(
    selectableItems.value.length - 1,
    Math.max(0, (current < 0 ? 0 : current) + direction),
  )
  selectedKey.value = selectableItems.value[next]?.selectionKey || ''
}

function openSelected() {
  const selected = selectableItems.value.find(item => item.selectionKey === selectedKey.value)
  if (selected) window.location.href = resultHref(selected.path)
}

onMounted(() => nextTick(() => input.value?.focus()))
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>
