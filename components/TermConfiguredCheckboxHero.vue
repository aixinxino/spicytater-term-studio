<template>
  <article class="checkbox-hero-card">
    <header class="checkbox-hero-card__header">
      <div>
        <span class="checkbox-hero-card__eyebrow">周末野餐清单</span>
        <h3>{{ config.legend || '准备带什么？' }}</h3>
      </div>
      <span class="checkbox-hero-card__badge">{{ config.badge || '可以多选' }}</span>
    </header>

    <p v-if="config.helper" class="checkbox-hero-card__helper">{{ config.helper }}</p>

    <fieldset class="checkbox-hero-card__group">
      <legend>野餐用品</legend>
      <label
        v-for="option in config.options"
        :key="option.id"
        class="checkbox-hero-card__option"
        :class="{ 'is-selected': selectedValues.includes(option.id) }"
      >
        <UiCheckbox
          :name="config.name || 'hero-picnic'"
          :model-value="selectedValues.includes(option.id)"
          :value="option.id"
          :aria-label="option.label"
          @update:model-value="toggleOption(option.id)"
        />
        <span class="checkbox-hero-card__option-copy">
          <strong>{{ option.label }}</strong>
          <small v-if="option.detail">{{ option.detail }}</small>
        </span>
      </label>
    </fieldset>

    <div class="checkbox-hero-card__result" role="status" aria-live="polite">
      <span>{{ config.resultLabel || '当前选择' }}</span>
      <strong :class="`is-${phase}`">{{ resultText }}</strong>
      <small>每个选项都能独立成立，选中后一起保留。</small>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { ConfiguredDemoCheckboxHeroConfig } from '~/types/term-configured-demo'

const props = defineProps<{ config: ConfiguredDemoCheckboxHeroConfig }>()
type HeroPhase = 'idle' | 'selecting' | 'selected'
const selectedValues = ref<string[]>([...(props.config.initialValues || [])])
const phase = ref<HeroPhase>(selectedValues.value.length ? 'selected' : 'idle')
const interacted = ref(false)
const prefersReducedMotion = ref(false)
const timers: ReturnType<typeof setTimeout>[] = []

const selectedLabels = computed(() => props.config.options.filter(option => selectedValues.value.includes(option.id)).map(option => option.label))
const resultText = computed(() => {
  if (phase.value === 'selecting') return props.config.selectingResult || '正在勾选野餐用品'
  if (phase.value === 'selected') return selectedLabels.value.length ? `已选：${selectedLabels.value.join('、')}` : props.config.idleResult || '尚未选择'
  return props.config.idleResult || '尚未选择'
})

function clearTimers() { timers.splice(0).forEach(timer => clearTimeout(timer)) }
function toggleOption(value: string) {
  if (!props.config.options.some(option => option.id === value)) return
  clearTimers()
  interacted.value = true
  selectedValues.value = selectedValues.value.includes(value)
    ? selectedValues.value.filter(item => item !== value)
    : [...selectedValues.value, value]
  phase.value = 'selected'
}
function resetAnimation() {
  clearTimers()
  interacted.value = false
  selectedValues.value = [...(props.config.initialValues || [])]
  phase.value = selectedValues.value.length ? 'selected' : 'idle'
  const autoplayValues = (props.config.autoplayValues || props.config.options.slice(0, 2).map(option => option.id)).filter(value => props.config.options.some(option => option.id === value))
  if (!autoplayValues.length || selectedValues.value.length || prefersReducedMotion.value) {
    if (!selectedValues.value.length && prefersReducedMotion.value) {
      selectedValues.value = autoplayValues
      phase.value = 'selected'
    }
    return
  }
  const delay = Math.max(700, Number(props.config.autoplayDelayMs) || 1500)
  timers.push(setTimeout(() => { if (!interacted.value) phase.value = 'selecting' }, delay))
  timers.push(setTimeout(() => { if (!interacted.value) selectedValues.value = autoplayValues }, delay + 420))
  timers.push(setTimeout(() => { if (!interacted.value) phase.value = 'selected' }, delay + 900))
}
onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resetAnimation()
})
onBeforeUnmount(clearTimers)
</script>

<style scoped>
.checkbox-hero-card { width: min(100%, 620px); min-width: 0; margin-inline: auto; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); box-shadow: var(--ui-shadow-panel); padding: 24px; }
.checkbox-hero-card__header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.checkbox-hero-card__eyebrow { display: block; color: var(--ui-action); font-size: 12px; font-weight: var(--font-weight-bold); }
.checkbox-hero-card h3 { margin: 4px 0 0; color: var(--ui-text); font-size: 22px; font-weight: var(--font-weight-bold); line-height: 1.3; }
.checkbox-hero-card__badge { flex: 0 0 auto; border-radius: 999px; background: var(--ui-action-soft); color: var(--ui-action); padding: 6px 10px; font-size: 12px; font-weight: var(--font-weight-bold); }
.checkbox-hero-card__helper { margin: 8px 0 0; color: var(--ui-text-muted); font-size: 13px; }
.checkbox-hero-card__group { display: grid; gap: 9px; min-width: 0; margin: 22px 0 0; padding: 0; border: 0; }
.checkbox-hero-card__group legend { margin-bottom: 2px; color: var(--ui-text); font-size: 15px; font-weight: var(--font-weight-bold); }
.checkbox-hero-card__option { display: grid; grid-template-columns: 20px minmax(0, 1fr); align-items: center; gap: 10px; min-width: 0; min-height: 54px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 10px 12px; cursor: pointer; transition: border-color .16s ease, background-color .16s ease; }
.checkbox-hero-card__option.is-selected { border-color: var(--ui-action); background: var(--ui-action-soft); }
.checkbox-hero-card__option :deep(.ui-checkbox) { align-self: center; }
.checkbox-hero-card__option-copy { display: grid; gap: 2px; min-width: 0; }
.checkbox-hero-card__option-copy strong { color: var(--ui-text); font-size: 14px; font-weight: var(--font-weight-bold); }
.checkbox-hero-card__option-copy small, .checkbox-hero-card__result > span, .checkbox-hero-card__result small { color: var(--ui-text-muted); font-size: 12px; line-height: 1.45; overflow-wrap: anywhere; }
.checkbox-hero-card__result { display: grid; gap: 3px; min-width: 0; margin-top: 16px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 13px 14px; }
.checkbox-hero-card__result strong { color: var(--ui-text); font-size: 16px; font-weight: var(--font-weight-bold); }
.checkbox-hero-card__result strong.is-selecting { color: var(--ui-action); }
.checkbox-hero-card__result strong.is-selected { color: var(--ui-success); }
@media (max-width: 560px) { .checkbox-hero-card { padding: 20px; } }
@media (max-width: 390px) { .checkbox-hero-card { padding: 16px; } .checkbox-hero-card__header { display: grid; gap: 8px; } .checkbox-hero-card__badge { width: fit-content; } .checkbox-hero-card h3 { font-size: 20px; } }
@media (max-width: 320px) { .checkbox-hero-card { padding: 12px; } .checkbox-hero-card__option { padding-inline: 9px; } }
</style>
