<template>
  <div class="configured-grid configured-grid--scenarios">
    <article v-if="search.items.length" class="configured-card configured-card--scenario">
      <header class="configured-card__header">
        <div class="configured-card__heading">
          <span v-if="search.eyebrow">{{ search.eyebrow }}</span>
          <strong>{{ search.title || '搜索内容' }}</strong>
        </div>
        <component :is="configuredDemoIcon(search.icon || 'search')" class="configured-card__header-icon" aria-hidden="true" />
      </header>
      <label class="configured-card__input-label" :for="demoId + '-search'">
        {{ search.label || '输入关键词' }}
        <span class="configured-search-field">
          <component :is="configuredDemoIcon(search.icon || 'search')" aria-hidden="true" />
          <input
            :id="demoId + '-search'"
            v-model="searchQuery"
            type="search"
            autocomplete="off"
            :placeholder="search.placeholder"
            :disabled="searchPhase === 'processing'"
            @input="handleSearchInput"
            @keydown.enter.prevent="runSearch"
          >
          <button v-if="searchQuery" type="button" :aria-label="search.clearLabel || '清空搜索'" @click="clearSearch">
            <component :is="configuredDemoIcon('x')" aria-hidden="true" />
          </button>
        </span>
      </label>
      <button
        v-if="search.submitLabel"
        type="button"
        class="configured-action configured-action--primary"
        :class="toneClass(searchPhase)"
        :disabled="searchPhase === 'processing' || !searchQuery.trim()"
        @click="runSearch"
      >
        <component :is="configuredDemoIcon(searchPhase === 'processing' ? 'refresh-cw' : searchPhase === 'success' ? 'check' : searchPhase === 'failure' ? 'circle-alert' : search.icon || 'search')" :class="{ 'is-spinning': searchPhase === 'processing' }" aria-hidden="true" />
        {{ searchButtonLabel }}
      </button>
      <div class="configured-search-results" aria-live="polite">
        <p v-if="searchPhase === 'processing'" class="configured-empty-state">{{ search.processingText || '正在搜索，请不要重复提交。' }}</p>
        <p v-else-if="!searchQuery.trim()" class="configured-empty-state">{{ search.emptyText || '输入关键词后，结果会按名称和说明筛选。' }}</p>
        <p v-else-if="search.submitLabel && searchPhase === 'idle'" class="configured-empty-state">输入关键词后点击搜索，结果会在真实响应后出现。</p>
        <ul v-else-if="visibleSearchItems.length" class="grid gap-2">
          <li v-for="item in visibleSearchItems" :key="item.title" class="min-w-0">
            <a
              v-if="item.href"
              :data-configured-search-link="item.title"
              :href="item.href"
              :target="item.target"
              :rel="item.rel"
              class="flex min-h-11 min-w-0 items-start gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-2 text-left transition hover:border-[var(--ui-action)] hover:bg-[var(--ui-action-soft)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[color-mix(in_srgb,var(--ui-action)_28%,transparent)]"
            >
              <component :is="configuredDemoIcon(item.external ? 'arrow-up-right' : 'link-2')" :size="16" class="mt-0.5 shrink-0 text-[var(--ui-action)]" aria-hidden="true" />
              <span class="min-w-0 flex-1">
                <strong class="block text-sm font-extrabold text-[var(--ui-text)]">{{ item.title }}</strong>
                <span class="block break-words text-xs leading-5 text-[var(--ui-text-muted)]">{{ item.description }}</span>
                <small v-if="item.hint" class="block text-[11px] leading-4 text-[var(--ui-text-muted)]">{{ item.hint }}</small>
              </span>
            </a>
            <span v-else class="flex min-h-11 items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] px-3 py-2 text-sm text-[var(--ui-text)]"><strong>{{ item.title }}</strong><span class="text-xs text-[var(--ui-text-muted)]">{{ item.description }}</span></span>
          </li>
        </ul>
        <p v-else class="configured-empty-state">{{ searchErrorText }}</p>
      </div>
    </article>

    <article v-for="panel in panels" :key="panel.id" class="configured-card configured-card--scenario">
      <header class="configured-card__header">
        <div class="configured-card__heading">
          <span v-if="panel.eyebrow">{{ panel.eyebrow }}</span>
          <strong>{{ panel.title || '保存内容' }}</strong>
        </div>
        <component :is="configuredDemoIcon(panel.icon || 'save')" class="configured-card__header-icon" aria-hidden="true" />
      </header>
      <label class="configured-card__input-label" :for="demoId + '-' + panel.id">
        {{ panel.fieldLabel || '输入内容' }}
        <textarea v-if="panel.inputType === 'textarea'" :id="demoId + '-' + panel.id" v-model="stateForPanel(panel).value" :rows="panel.rows || 4" :minlength="panel.minLength" :maxlength="panel.maxLength" :wrap="panel.wrap || 'soft'" :placeholder="panel.placeholder" :aria-invalid="stateForPanel(panel).phase === 'error'" :disabled="stateForPanel(panel).phase === 'processing'" @input="handleInput(panel)" />
        <span v-if="panel.inputType === 'textarea'" class="mt-1 flex justify-end text-xs font-semibold tabular-nums text-[var(--ui-text-muted)]" aria-live="polite">{{ stateForPanel(panel).value.length }} / {{ panel.maxLength || '∞' }}</span>
        <input v-else :id="demoId + '-' + panel.id" v-model="stateForPanel(panel).value" :type="panel.inputType || 'text'" :placeholder="panel.placeholder" :aria-invalid="stateForPanel(panel).phase === 'error'" :disabled="stateForPanel(panel).phase === 'processing'" @input="handleInput(panel)">
      </label>
      <label v-if="failureToggle" class="configured-card__failure-toggle">
        <input v-model="failureEnabled" type="checkbox" :disabled="stateForPanel(panel).phase === 'processing'">
        <span>{{ failureToggle.label || '模拟失败' }}</span>
      </label>
      <button type="button" class="configured-action configured-action--primary" :class="toneClass(stateForPanel(panel).phase)" :disabled="stateForPanel(panel).phase === 'processing'" @click="runPanel(panel)"><component :is="configuredDemoIcon(stateForPanel(panel).phase === 'processing' ? 'refresh-cw' : stateForPanel(panel).phase === 'success' ? 'check' : stateForPanel(panel).phase === 'failure' ? 'circle-alert' : 'save')" :class="{ 'is-spinning': stateForPanel(panel).phase === 'processing' }" aria-hidden="true" />{{ buttonLabel(panel) }}</button>
      <p v-if="statusText(panel)" class="configured-card__helper" aria-live="polite">{{ statusText(panel) }}</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ConfiguredDemoFailureToggle, ConfiguredDemoSearchConfig, ConfiguredDemoSaveConfig, ConfiguredDemoSavePanel } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = defineProps<{ demoId: string; search: ConfiguredDemoSearchConfig; save: ConfiguredDemoSaveConfig; failureToggle?: ConfiguredDemoFailureToggle }>()
type PanelPhase = 'idle' | 'error' | 'processing' | 'success' | 'failure'
type SearchPhase = 'idle' | 'processing' | 'success' | 'failure'
const searchQuery = ref('')
const searchSubmittedQuery = ref('')
const searchPhase = ref<SearchPhase>('idle')
const failureEnabled = ref(Boolean(props.failureToggle?.defaultChecked))
let searchTimer: ReturnType<typeof setTimeout> | null = null
const panelStates = reactive<Record<string, { value: string; phase: PanelPhase }>>({})
const timers = new Map<string, ReturnType<typeof setTimeout>>()
const messages = new Map<string, { destroy: () => void }>()
const appMessage = useAppMessage()
const panels = computed<ConfiguredDemoSavePanel[]>(() => (props.save.panels?.length ? props.save.panels.slice(0, 2) : [{ ...props.save, id: props.save.id || 'save' }]))
const filteredSearchItems = computed(() => { const q = searchQuery.value.trim().toLocaleLowerCase(); return q ? props.search.items.filter(item => `${item.title} ${item.description} ${item.keywords || ''}`.toLocaleLowerCase().includes(q)) : [] })
const visibleSearchItems = computed(() => {
  if (props.search.submitLabel && searchPhase.value === 'idle') return []
  const source = props.search.submitLabel && searchPhase.value !== 'idle' ? searchSubmittedQuery.value : searchQuery.value
  const query = source.trim().toLocaleLowerCase()
  return query ? props.search.items.filter(item => `${item.title} ${item.description} ${item.keywords || ''}`.toLocaleLowerCase().includes(query)) : []
})
const searchButtonLabel = computed(() => {
  if (searchPhase.value === 'processing') return props.search.processingLabel || '搜索中…'
  if (searchPhase.value === 'success') return props.search.successLabel || props.search.retryLabel || '重新搜索'
  if (searchPhase.value === 'failure') return props.search.retryLabel || '重试搜索'
  return props.search.submitLabel || ''
})
const searchErrorText = computed(() => {
  const query = searchSubmittedQuery.value || searchQuery.value
  if (searchPhase.value === 'success') return (props.search.successText || `找到 ${visibleSearchItems.value.length} 条结果`).replace('{count}', String(visibleSearchItems.value.length))
  return (props.search.errorText || props.search.noResultText || '没有找到“{query}”，修改关键词后重试。').replace('{query}', query.trim())
})

function ensureStates() { panels.value.forEach(panel => { if (!panelStates[panel.id]) panelStates[panel.id] = { value: panel.initialValue || '', phase: 'idle' } }) }
function stateForPanel(panel: ConfiguredDemoSavePanel) { return panelStates[panel.id] || (panelStates[panel.id] = { value: panel.initialValue || '', phase: 'idle' }) }
function toneClass(phase: PanelPhase | SearchPhase) { return `is-${phase === 'failure' || phase === 'error' ? 'danger' : phase === 'success' ? 'success' : 'info'}` }
function clearSearchTimer() { if (searchTimer) clearTimeout(searchTimer); searchTimer = null }
function handleSearchInput() {
  if (searchPhase.value !== 'idle') {
    clearSearchTimer()
    searchPhase.value = 'idle'
    searchSubmittedQuery.value = ''
  }
}
function clearSearch() {
  clearSearchTimer()
  searchQuery.value = ''
  searchSubmittedQuery.value = ''
  searchPhase.value = 'idle'
}
function runSearch() {
  const query = searchQuery.value.trim()
  if (!props.search.submitLabel || !query || searchPhase.value === 'processing') return
  clearSearchTimer()
  searchSubmittedQuery.value = query
  searchPhase.value = 'processing'
  searchTimer = setTimeout(() => {
    const normalized = query.toLocaleLowerCase()
    const count = props.search.items.filter(item => `${item.title} ${item.description} ${item.keywords || ''}`.toLocaleLowerCase().includes(normalized)).length
    searchPhase.value = count ? 'success' : 'failure'
    searchTimer = null
  }, Math.min(2000, Math.max(300, Number(props.search.durationMs) || 800)))
}
function buttonLabel(panel: ConfiguredDemoSavePanel) { const phase = stateForPanel(panel).phase; return phase === 'processing' ? (panel.processingLabel || '正在保存') : phase === 'success' || phase === 'failure' || phase === 'error' ? (panel.retryLabel || '再次保存') : (panel.actionLabel || '保存内容') }
function statusText(panel: ConfiguredDemoSavePanel) { const state = stateForPanel(panel); if (state.phase === 'error') return panel.errorText || '请先填写内容；输入后还要再次点击保存。'; if (state.phase === 'processing') return panel.processingText || '正在保存，请不要重复点击。'; if (state.phase === 'success') return (panel.successText || '已保存“{value}”。').replace('{value}', state.value.trim()); if (state.phase === 'failure') return panel.failureText || '保存结果与刷新读回值不一致。'; return panel.idleText || '' }
function clearMessage(id: string) { messages.get(id)?.destroy(); messages.delete(id) }
function showMessage(panel: ConfiguredDemoSavePanel, type: 'loading' | 'success' | 'error') { clearMessage(panel.id); messages.set(panel.id, appMessage[type](statusText(panel), { title: type === 'loading' ? '正在保存' : type === 'success' ? '保存成功' : '检查到问题', closable: type !== 'loading' })) }
function handleInput(panel: ConfiguredDemoSavePanel) { const state = stateForPanel(panel); if (state.phase === 'error') { state.phase = 'idle'; clearMessage(panel.id) } }
function runPanel(panel: ConfiguredDemoSavePanel) { const state = stateForPanel(panel); if (state.phase === 'processing') return; const length = state.value.trim().length; if (!length || (panel.minLength && length < panel.minLength)) { state.phase = 'error'; showMessage(panel, 'error'); return } const currentTimer = timers.get(panel.id); if (currentTimer) clearTimeout(currentTimer); state.phase = 'processing'; showMessage(panel, 'loading'); timers.set(panel.id, setTimeout(() => { state.phase = panel.outcome === 'failure' || failureEnabled.value ? 'failure' : 'success'; showMessage(panel, state.phase === 'success' ? 'success' : 'error'); timers.delete(panel.id) }, Math.min(2000, Math.max(300, Number(panel.durationMs) || 850)))) }
function reset() { clearSearchTimer(); searchQuery.value = ''; searchSubmittedQuery.value = ''; searchPhase.value = 'idle'; failureEnabled.value = Boolean(props.failureToggle?.defaultChecked); timers.forEach(clearTimeout); timers.clear(); messages.forEach(message => message.destroy()); messages.clear(); Object.keys(panelStates).forEach(key => delete panelStates[key]); ensureStates() }
ensureStates()
watch([() => props.search, () => props.save], reset, { deep: true })
onMounted(ensureStates)
onBeforeUnmount(() => { clearSearchTimer(); timers.forEach(clearTimeout); messages.forEach(message => message.destroy()) })
</script>
