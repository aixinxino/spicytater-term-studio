<template>
  <article class="configured-selection">
    <header class="configured-selection__header">
      <span class="configured-selection__title">
        <component :is="configuredDemoIcon(selection.icon || 'clock-3')" aria-hidden="true" />
        <strong>{{ selection.title || '选择并确认' }}</strong>
        <small v-if="selection.subtitle">{{ selection.subtitle }}</small>
      </span>
      <span v-if="selection.meta" class="configured-selection__meta">{{ selection.meta }}</span>
    </header>

    <div class="configured-selection__body">
      <div class="configured-selection__control">
        <fieldset
          v-if="selection.controlType === 'radio'"
          class="configured-selection__radio-group"
          :disabled="selectionPhase === 'processing'"
          :aria-describedby="`${demoId}-selection-status`"
        >
          <legend>{{ selection.label }}</legend>
          <label
            v-for="option in selection.options"
            :key="option.id"
            class="configured-selection__radio-option"
            :class="{ 'is-selected': selectionId === option.id }"
          >
            <input
              :name="selection.name || `${demoId}-selection`"
              type="radio"
              :value="option.id"
              :checked="selectionId === option.id"
              :disabled="selectionPhase === 'processing'"
              @change="handleRadioChange(option.id)"
            >
            <span class="configured-selection__radio-mark" aria-hidden="true"></span>
            <span class="configured-selection__radio-copy">
              <strong>{{ option.label }}</strong>
              <small v-if="option.arrival || option.summary">{{ option.arrival || option.summary }}</small>
            </span>
          </label>
        </fieldset>
        <template v-else>
        <label :id="`${demoId}-selection-label`" :for="`${demoId}-selection`">
          {{ selection.label || '请选择一项' }}
        </label>
        <UiSelect
          :id="`${demoId}-selection`"
          v-model="selectionId"
          class="configured-selection__select"
          :options="selectionOptions"
          :placeholder="selection.placeholder || '请选择'"
          :aria-labelledby="`${demoId}-selection-label`"
          :aria-describedby="`${demoId}-selection-status`"
          :disabled="selectionPhase === 'processing'"
          @change="handleSelectionChange"
        />
        </template>

        <p
          :id="`${demoId}-selection-status`"
          class="configured-feedback configured-feedback--status"
          :class="toneClass(selectionTone)"
          aria-live="polite"
        >
          <component
            :is="configuredDemoIcon(selectionPhase === 'processing' ? 'refresh-cw' : selectionPhase === 'success' ? 'check' : selectionPhase === 'failure' ? 'circle-x' : 'info')"
            :class="{ 'is-spinning': selectionPhase === 'processing' }"
            aria-hidden="true"
          />
          {{ selectionStatusText }}
        </p>

        <div class="configured-selection__actions">
          <label class="configured-selection__failure-toggle">
            <input v-model="selectionFailure" type="checkbox" :disabled="selectionPhase === 'processing'">
            {{ selection.failureToggleLabel || '模拟失败' }}
          </label>
          <button
            type="button"
            class="configured-action configured-action--primary is-info"
            :disabled="!selectionId || selectionPhase === 'processing'"
            @click="confirmSelection"
          >
            <component
              :is="configuredDemoIcon(selectionPhase === 'processing' ? 'refresh-cw' : selectionPhase === 'failure' ? 'rotate-ccw' : 'check')"
              :class="{ 'is-spinning': selectionPhase === 'processing' }"
              aria-hidden="true"
            />
            {{ selectionButtonLabel }}
          </button>
        </div>
      </div>

      <div v-if="props.links?.length" class="configured-selection__links grid gap-2" aria-label="真实导航链接">
        <a
          v-for="link in props.links"
          :key="link.id"
          :data-configured-link-id="link.id"
          :href="link.href"
          :target="link.target"
          :rel="link.rel"
          :aria-current="link.ariaCurrent"
          :aria-disabled="link.ariaDisabled ? 'true' : undefined"
          :tabindex="link.ariaDisabled && link.tabbable === false ? -1 : undefined"
          class="flex min-h-11 min-w-0 items-center gap-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-2 text-left transition hover:border-[var(--ui-action)] hover:bg-[var(--ui-action-soft)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[color-mix(in_srgb,var(--ui-action)_28%,transparent)]"
          :class="link.ariaDisabled ? 'cursor-not-allowed opacity-70' : ''"
          @click="handleLinkClick($event, link)"
        >
          <component :is="configuredDemoIcon(link.external ? 'arrow-up-right' : 'link-2')" :size="17" class="shrink-0 text-[var(--ui-action)]" aria-hidden="true" />
          <span class="min-w-0 flex-1">
            <strong class="block text-sm font-extrabold text-[var(--ui-text)]">{{ link.label }}</strong>
            <small class="block break-all text-xs leading-5 text-[var(--ui-text-muted)]">{{ link.href }}</small>
          </span>
          <small v-if="link.hint" class="max-w-[10rem] shrink-0 text-right text-[11px] leading-4 text-[var(--ui-text-muted)]">{{ link.hint }}</small>
        </a>
      </div>

      <aside class="configured-selection__summary">
        <strong>订单摘要</strong>
        <dl>
          <div v-for="item in summary" :key="item.id">
            <dt>{{ item.label }}</dt>
            <dd :class="{ 'is-success-value': selectionPhase === 'success' }">{{ selectionSummaryValue(item) }}</dd>
          </div>
        </dl>
      </aside>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type {
  ConfiguredDemoLink,
  ConfiguredDemoSelectionConfig,
  ConfiguredDemoSummaryItem,
  ConfiguredDemoTone,
} from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = defineProps<{
  demoId: string
  selection: ConfiguredDemoSelectionConfig
  summary: ConfiguredDemoSummaryItem[]
  links?: ConfiguredDemoLink[]
}>()

const emit = defineEmits<{
  linkActivated: [link: ConfiguredDemoLink]
}>()

const selectionId = ref('')
const selectionFailure = ref(false)
const selectionPhase = ref<'idle' | 'ready' | 'processing' | 'success' | 'failure'>('idle')
let selectionTimer: ReturnType<typeof setTimeout> | undefined

const selectionOptions = computed(() => props.selection.options.map(option => ({
  value: option.id,
  label: option.label,
})))

function currentSelectionOption() {
  return props.selection.options.find(option => option.id === selectionId.value)
}

function interpolate(value: string, option = currentSelectionOption()) {
  return value
    .replace('{arrival}', option?.arrival || '')
    .replace('{summary}', option?.summary || '')
}

const selectionStatusText = computed(() => {
  if (selectionPhase.value === 'processing') return props.selection.processingText || '正在确认，请不要重复点击。'
  if (selectionPhase.value === 'success') return interpolate(props.selection.successText || '已确认 · 预计{arrival}送达')
  if (selectionPhase.value === 'failure') return props.selection.failureText || '当前选项不可用，选择已保留。'
  if (selectionPhase.value === 'ready') return props.selection.readyText || '已选择，请确认。'
  return props.selection.idleText || '等待选择。'
})

const selectionTone = computed<ConfiguredDemoTone>(() => {
  if (selectionPhase.value === 'success') return 'success'
  if (selectionPhase.value === 'failure') return 'danger'
  if (selectionPhase.value === 'ready' || selectionPhase.value === 'processing') return 'info'
  return 'neutral'
})

const selectionButtonLabel = computed(() => {
  if (selectionPhase.value === 'processing') return props.selection.processingLabel || '正在确认'
  if (selectionPhase.value === 'failure') return props.selection.retryLabel || '重新确认'
  return props.selection.confirmLabel || '确认'
})

function toneClass(tone: ConfiguredDemoTone) {
  return `is-${tone}`
}

function handleSelectionChange() {
  if (selectionTimer) clearTimeout(selectionTimer)
  selectionPhase.value = selectionId.value ? 'ready' : 'idle'
}

function handleRadioChange(value: string) {
  selectionId.value = value
  handleSelectionChange()
}

function confirmSelection() {
  if (!selectionId.value || selectionPhase.value === 'processing') return
  if (selectionTimer) clearTimeout(selectionTimer)
  selectionPhase.value = 'processing'
  selectionTimer = setTimeout(() => {
    selectionPhase.value = selectionFailure.value ? 'failure' : 'success'
    selectionTimer = undefined
  }, boundedDuration(props.selection.durationMs, 700))
}

function handleLinkClick(event: MouseEvent, link: ConfiguredDemoLink) {
  if (link.ariaDisabled) event.preventDefault()
  emit('linkActivated', link)
}

function selectionSummaryValue(item: ConfiguredDemoSummaryItem) {
  if (selectionPhase.value !== 'success') return item.before
  const option = currentSelectionOption()
  if (item.source) return option?.values?.[item.source] || (option as unknown as Record<string, string> | undefined)?.[item.source] || item.success || item.before
  return item.success || item.before
}

function boundedDuration(value: number | undefined, fallback: number) {
  return Math.min(2000, Math.max(300, Number.isFinite(Number(value)) ? Number(value) : fallback))
}

function reset() {
  selectionId.value = ''
  selectionFailure.value = false
  selectionPhase.value = 'idle'
  if (selectionTimer) clearTimeout(selectionTimer)
  selectionTimer = undefined
}

watch([() => props.selection, () => props.summary], reset, { deep: true })
onBeforeUnmount(() => {
  if (selectionTimer) clearTimeout(selectionTimer)
})
</script>

<style scoped>
.configured-selection__radio-group {
  display: grid;
  min-width: 0;
  gap: 8px;
  margin: 0;
  padding: 0;
  border: 0;
}

.configured-selection__radio-group legend {
  margin-bottom: 2px;
  color: var(--ui-text);
  font-size: 13px;
  font-weight: 850;
}

.configured-selection__radio-option {
  display: grid;
  min-width: 0;
  grid-template-columns: 20px minmax(0, 1fr);
  align-items: center;
  gap: 9px;
  min-height: 46px;
  padding: 8px 10px;
  border: 1px solid var(--ui-border);
  border-radius: 10px;
  background: var(--ui-surface-muted);
  cursor: pointer;
  transition: border-color .16s ease, background .16s ease;
}

.configured-selection__radio-option.is-selected {
  border-color: var(--ui-action);
  background: var(--ui-action-soft);
}

.configured-selection__radio-option input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.configured-selection__radio-mark {
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border: 2px solid var(--ui-border-strong);
  border-radius: 50%;
  background: var(--ui-surface);
}

.configured-selection__radio-mark::after {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ui-action);
  content: '';
  opacity: 0;
}

.configured-selection__radio-option.is-selected .configured-selection__radio-mark {
  border-color: var(--ui-action);
}

.configured-selection__radio-option.is-selected .configured-selection__radio-mark::after {
  opacity: 1;
}

.configured-selection__radio-copy {
  display: grid;
  min-width: 0;
  gap: 2px;
}

.configured-selection__radio-copy strong,
.configured-selection__radio-copy small {
  overflow-wrap: anywhere;
}

.configured-selection__radio-copy strong {
  color: var(--ui-text);
  font-size: 13px;
}

.configured-selection__radio-copy small {
  color: var(--ui-text-muted);
  font-size: 11px;
  line-height: 1.45;
}
</style>
