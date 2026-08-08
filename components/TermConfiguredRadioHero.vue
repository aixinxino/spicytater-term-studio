<template>
  <article class="radio-hero-card">
    <header class="radio-hero-card__header">
      <div>
        <span class="radio-hero-card__eyebrow">结算方式</span>
        <h3>选择配送方式</h3>
      </div>
      <span class="radio-hero-card__badge">{{ config.badge || '只能选一个' }}</span>
    </header>

    <p v-if="config.helper" class="radio-hero-card__helper">{{ config.helper }}</p>

    <fieldset class="radio-hero-card__group">
      <legend>{{ config.legend || '配送方式' }}</legend>
      <label
        v-for="option in config.options"
        :key="option.id"
        class="radio-hero-card__option"
        :class="{ 'is-selected': selectedValue === option.id }"
      >
        <UiRadio
          :name="config.name || 'hero-radio'"
          :model-value="selectedValue"
          :value="option.id"
          :aria-label="option.label"
          @update:model-value="selectOption(String($event))"
        />
        <span class="radio-hero-card__option-copy">
          <strong>{{ option.label }}</strong>
          <small v-if="option.detail">{{ option.detail }}</small>
        </span>
      </label>
    </fieldset>

    <div class="radio-hero-card__result" role="status" aria-live="polite">
      <span>{{ config.resultLabel || '当前选择' }}</span>
      <strong :class="`is-${phase}`">{{ resultText }}</strong>
      <small>组内只保留一个 checked，结果跟随选择更新。</small>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { ConfiguredDemoRadioHeroConfig } from '~/types/term-configured-demo'

const props = defineProps<{
  config: ConfiguredDemoRadioHeroConfig
}>()

type HeroPhase = 'idle' | 'selecting' | 'selected'

const selectedValue = ref(props.config.initialValue || '')
const phase = ref<HeroPhase>(selectedValue.value ? 'selected' : 'idle')
const interacted = ref(false)
const prefersReducedMotion = ref(false)
const timers: ReturnType<typeof setTimeout>[] = []

const selectedLabel = computed(() => props.config.options.find(option => option.id === selectedValue.value)?.label || '')
const resultText = computed(() => {
  if (phase.value === 'selecting') return props.config.selectingResult || `正在选择${selectedLabel.value}`
  if (phase.value === 'selected') return selectedLabel.value || props.config.idleResult || '尚未选择'
  return props.config.idleResult || '尚未选择'
})

function clearTimers() {
  timers.splice(0).forEach(timer => clearTimeout(timer))
}

function selectOption(value: string) {
  if (!props.config.options.some(option => option.id === value)) return
  clearTimers()
  interacted.value = true
  selectedValue.value = value
  phase.value = 'selected'
}

function resetAnimation() {
  clearTimers()
  interacted.value = false
  selectedValue.value = props.config.initialValue || ''
  phase.value = selectedValue.value ? 'selected' : 'idle'

  const autoplayValue = props.config.autoplayValue || props.config.options[1]?.id || props.config.options[0]?.id
  if (!autoplayValue || interacted.value || selectedValue.value) return
  if (prefersReducedMotion.value) {
    selectedValue.value = autoplayValue
    phase.value = 'selected'
    return
  }

  const delay = Math.max(700, Number(props.config.autoplayDelayMs) || 1500)
  timers.push(setTimeout(() => {
    if (interacted.value) return
    selectedValue.value = autoplayValue
    phase.value = 'selecting'
  }, delay))
  timers.push(setTimeout(() => {
    if (interacted.value) return
    phase.value = 'selected'
  }, delay + 760))
}

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  resetAnimation()
})

onBeforeUnmount(clearTimers)
</script>

<style scoped>
.radio-hero-card {
  width: min(100%, 620px);
  min-width: 0;
  margin-inline: auto;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
  box-shadow: var(--ui-shadow-panel);
  padding: 24px;
}

.radio-hero-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.radio-hero-card__eyebrow {
  display: block;
  color: var(--ui-action);
  font-size: 12px;
  font-weight: var(--font-weight-bold);
}

.radio-hero-card h3 {
  margin: 4px 0 0;
  color: var(--ui-text);
  font-size: 22px;
  font-weight: var(--font-weight-bold);
  line-height: 1.3;
}

.radio-hero-card__badge {
  flex: 0 0 auto;
  border-radius: 999px;
  background: var(--ui-action-soft);
  color: var(--ui-action);
  padding: 6px 10px;
  font-size: 12px;
  font-weight: var(--font-weight-bold);
}

.radio-hero-card__helper {
  margin: 8px 0 0;
  color: var(--ui-text-muted);
  font-size: 13px;
}

.radio-hero-card__group {
  display: grid;
  gap: 9px;
  min-width: 0;
  margin: 22px 0 0;
  padding: 0;
  border: 0;
}

.radio-hero-card__group legend {
  margin-bottom: 2px;
  color: var(--ui-text);
  font-size: 15px;
  font-weight: var(--font-weight-bold);
}

.radio-hero-card__option {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  min-width: 0;
  min-height: 54px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface);
  padding: 10px 12px;
  cursor: pointer;
  transition: border-color .16s ease, background-color .16s ease;
}

.radio-hero-card__option.is-selected {
  border-color: var(--ui-action);
  background: var(--ui-action-soft);
}

.radio-hero-card__option :deep(.ui-radio) {
  align-self: center;
}

.radio-hero-card__option-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.radio-hero-card__option-copy strong {
  color: var(--ui-text);
  font-size: 14px;
  font-weight: var(--font-weight-bold);
}

.radio-hero-card__option-copy small,
.radio-hero-card__result > span,
.radio-hero-card__result small {
  color: var(--ui-text-muted);
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.radio-hero-card__result {
  display: grid;
  gap: 3px;
  min-width: 0;
  margin-top: 16px;
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface-muted);
  padding: 13px 14px;
}

.radio-hero-card__result strong {
  color: var(--ui-text);
  font-size: 16px;
  font-weight: var(--font-weight-bold);
}

.radio-hero-card__result strong.is-selecting {
  color: var(--ui-action);
}

.radio-hero-card__result strong.is-selected {
  color: var(--ui-success);
}

@media (max-width: 560px) {
  .radio-hero-card { padding: 20px; }
}

@media (max-width: 390px) {
  .radio-hero-card { padding: 16px; }
  .radio-hero-card__header { display: grid; gap: 8px; }
  .radio-hero-card__badge { width: fit-content; }
  .radio-hero-card h3 { font-size: 20px; }
}

@media (max-width: 320px) {
  .radio-hero-card { padding: 12px; }
  .radio-hero-card__option { padding-inline: 9px; }
}
</style>
