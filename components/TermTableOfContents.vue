<template>
  <div ref="desktopAnchor" class="min-w-0 xl:self-start">
    <button
      type="button"
      class="fixed bottom-4 right-4 z-30 flex min-h-12 max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-[var(--ui-border)] bg-[var(--ui-surface)] px-4 text-left shadow-[var(--ui-shadow-panel)] xl:hidden"
      style="bottom: calc(1rem + env(safe-area-inset-bottom))"
      aria-label="打开本文目录"
      :aria-expanded="drawerOpen"
      @click="drawerOpen = true"
    >
      <span class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--ui-action)] text-white">
        <ListTree :size="17" aria-hidden="true" />
      </span>
      <span class="min-w-0">
        <strong class="block text-xs text-[var(--ui-text)]">本文目录</strong>
        <small class="block max-w-40 truncate text-[10px] text-[var(--ui-text-muted)]">
          {{ activeEntry?.number }} {{ activeEntry?.title || '查看章节' }}
        </small>
      </span>
      <span class="shrink-0 text-xs font-semibold tabular-nums text-[var(--ui-action)]">{{ progress }}%</span>
    </button>

    <UiDrawer
      :show="drawerOpen"
      title="本文目录"
      :description="`已阅读 ${progress}% · 点击章节即可跳转`"
      placement="bottom"
      @update:show="drawerOpen = $event"
    >
      <nav class="grid gap-1" aria-label="移动端词条章节">
        <a
          v-for="entry in entries"
          :key="entry.id"
          :href="entry.href"
          :title="entry.title"
          :aria-current="activeNodeId === entry.id ? 'location' : undefined"
          class="grid min-h-12 min-w-0 grid-cols-[2.2rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3 py-2 text-sm"
          :class="[
            entry.level === 2 ? 'ml-5' : '',
            activeNodeId === entry.id
              ? 'bg-[var(--ui-action-soft)] font-semibold'
              : 'hover:bg-[var(--ui-surface-muted)]',
          ]"
          :style="{ color: activeNodeId === entry.id ? 'var(--ui-text)' : 'var(--ui-text-secondary)' }"
          @click="navigate(entry.id)"
        >
          <span class="text-right text-xs tabular-nums text-[var(--ui-text-muted)]">{{ entry.number }}</span>
          <span class="min-w-0 truncate">{{ entry.title }}</span>
          <span v-if="activeNodeId === entry.id" class="size-2 rounded-full bg-[var(--ui-action)]" aria-hidden="true"></span>
        </a>
      </nav>
      <template #footer>
        <UiProgress :value="progress" :max="100" size="sm" label="阅读进度" :show-label="false" :show-value="false" />
      </template>
    </UiDrawer>

    <aside
      class="z-20 hidden grid-rows-[auto_auto_auto] overflow-hidden rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-[var(--ui-shadow-panel)] xl:grid"
      :style="desktopTocStyle"
    >
      <header class="flex items-center justify-between border-b border-[var(--ui-border)] px-4 py-3">
        <strong class="flex items-center gap-2 text-sm">
          <ListTree :size="16" class="text-[var(--ui-action)]" aria-hidden="true" />
          本文目录
        </strong>
        <small class="text-[var(--ui-text-muted)]">{{ progress }}%</small>
      </header>
      <nav class="grid gap-0.5 p-1" aria-label="词条章节">
        <a
          v-for="entry in entries"
          :key="entry.id"
          :href="entry.href"
          :data-toc-entry="entry.id"
          :title="entry.title"
          :aria-current="activeNodeId === entry.id ? 'location' : undefined"
          class="group grid min-w-0 grid-cols-[1.45rem_minmax(0,1fr)] items-center gap-1 rounded-lg px-1 py-2 text-xs transition"
          :class="[
            entry.level === 2 ? 'ml-6' : '',
            activeNodeId === entry.id
              ? 'bg-[var(--ui-surface-muted)] font-semibold'
              : 'hover:bg-[var(--ui-surface-muted)]',
          ]"
          @click="$emit('navigate', entry.id)"
        >
          <span class="text-right text-[.68rem] tabular-nums leading-5 text-[var(--ui-text-muted)]">{{ entry.number }}</span>
          <span
            class="block min-w-0 truncate leading-5"
            :class="activeNodeId === entry.id
              ? 'text-[var(--ui-text)]'
              : 'text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text)]'"
          >
            {{ entry.title }}
          </span>
        </a>
      </nav>
      <UiProgress :value="progress" :max="100" size="sm" label="阅读进度" :show-label="false" :show-value="false" />
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ListTree from 'lucide-vue-next/dist/esm/icons/list-tree.js'
import type { CSSProperties } from 'vue'
import type { TermSection } from '~/data/terms'
import { TERM_FIXED_NODE_IDS, termContentNumbers } from '~/utils/term-section-numbering'

const props = defineProps<{ sections: TermSection[]; activeNodeId: string; showTakeaway?: boolean }>()
const emit = defineEmits<{ navigate: [nodeId: string] }>()
const desktopAnchor = ref<HTMLElement>()
const drawerOpen = ref(false)
const docked = ref(false)
const desktopPosition = reactive({ left: 0, width: 0 })
let layoutFrame = 0
const sectionNumbers = computed(() => termContentNumbers(props.sections, { includeTakeaway: props.showTakeaway }))
const entries = computed(() => [
  ...props.sections.map(section => ({
    id: section.nodeId,
    title: section.title,
    href: `#node-${section.nodeId}`,
    level: section.level || 1,
    number: sectionNumbers.value.get(section.nodeId) || '',
  })),
  ...(props.showTakeaway ? [{ id: TERM_FIXED_NODE_IDS.takeaway, title: '重点提示', href: '#key-takeaway', level: 1, number: sectionNumbers.value.get(TERM_FIXED_NODE_IDS.takeaway) || '' }] : []),
  { id: TERM_FIXED_NODE_IDS.quiz, title: '理解测试', href: '#understanding-check', level: 1, number: sectionNumbers.value.get(TERM_FIXED_NODE_IDS.quiz) || '' },
])
const progress = computed(() => {
  const index = entries.value.findIndex(entry => entry.id === props.activeNodeId)
  return index < 0 ? 0 : Math.round(((index + 1) / entries.value.length) * 100)
})
const activeEntry = computed(() => entries.value.find(entry => entry.id === props.activeNodeId))

const desktopTocStyle = computed<CSSProperties | undefined>(() => docked.value
  ? {
      position: 'fixed',
      top: '88px',
      left: `${desktopPosition.left}px`,
      width: `${desktopPosition.width}px`,
    }
  : undefined)

function updateDockedPosition() {
  const desktop = desktopAnchor.value
  if (window.innerWidth < 1280) {
    docked.value = false
    return
  }
  if (!desktop) {
    docked.value = false
    return
  }
  const rect = desktop.getBoundingClientRect()
  desktopPosition.left = rect.left
  desktopPosition.width = rect.width
  docked.value = rect.top <= 88
}

function navigate(nodeId: string) {
  drawerOpen.value = false
  emit('navigate', nodeId)
}

function scheduleDockedPosition() {
  if (layoutFrame) cancelAnimationFrame(layoutFrame)
  layoutFrame = requestAnimationFrame(updateDockedPosition)
}

onMounted(() => {
  nextTick(scheduleDockedPosition)
  window.addEventListener('scroll', scheduleDockedPosition, { passive: true })
  window.addEventListener('resize', scheduleDockedPosition)
})
onBeforeUnmount(() => {
  if (layoutFrame) cancelAnimationFrame(layoutFrame)
  window.removeEventListener('scroll', scheduleDockedPosition)
  window.removeEventListener('resize', scheduleDockedPosition)
})
</script>
