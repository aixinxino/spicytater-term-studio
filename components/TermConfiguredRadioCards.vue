<template>
  <div class="radio-cards">
    <label v-if="failureToggle" class="radio-cards__failure-toggle">
      <UiCheckbox
        :model-value="failureEnabled"
        :disabled="processingAny"
        @update:model-value="failureEnabled = Boolean($event)"
      />
      {{ failureToggle.label || '模拟失败' }}
    </label>

    <article v-for="card in cards" :key="card.id" class="radio-card" :data-card-id="card.id">
      <header class="radio-card__header">
        <div>
          <span v-if="card.eyebrow" class="radio-card__eyebrow">{{ card.eyebrow }}</span>
          <h3>{{ card.title }}</h3>
        </div>
        <span class="radio-card__badge" :data-tone="phaseTone(card)">{{ phaseState(card).badge || '待操作' }}</span>
      </header>

      <p v-if="card.helper" class="radio-card__intro">{{ card.helper }}</p>

      <fieldset v-if="card.choiceControl?.type === 'radio'" class="radio-choice" :disabled="isProcessing(card)">
        <legend>{{ card.choiceControl.legend || card.title }}</legend>
        <label v-for="option in card.choiceControl.options" :key="option.id" class="radio-choice__option" :class="{ 'is-disabled': option.disabled }">
          <UiRadio
            :name="card.choiceControl.name || `${demoId}-${card.id}`"
            :model-value="selectedScalar(card.id)"
            :value="option.id"
            :disabled="Boolean(option.disabled) || isProcessing(card)"
            @update:model-value="updateChoice(card, String($event))"
          />
          <span class="radio-choice__copy">
            <strong>{{ option.label }}</strong>
            <small v-if="option.detail || option.disabledReason">{{ option.detail || option.disabledReason }}</small>
          </span>
        </label>
      </fieldset>

      <fieldset v-else-if="card.choiceControl?.type === 'checkbox'" class="radio-choice" :disabled="isProcessing(card)">
        <legend>{{ card.choiceControl.legend || card.title }}</legend>
        <label v-for="option in card.choiceControl.options" :key="option.id" class="radio-choice__option" :class="{ 'is-disabled': option.disabled }">
          <UiCheckbox
            :name="card.choiceControl.name || `${demoId}-${card.id}`"
            :model-value="selectedArray(card.id).includes(option.id)"
            :value="option.id"
            :disabled="Boolean(option.disabled) || isProcessing(card)"
            @update:model-value="updateChoice(card, option.id)"
          />
          <span class="radio-choice__copy">
            <strong>{{ option.label }}</strong>
            <small v-if="option.detail || option.disabledReason">{{ option.detail || option.disabledReason }}</small>
          </span>
        </label>
      </fieldset>

      <label v-else-if="card.choiceControl?.type === 'select'" class="radio-select">
        <span>{{ card.choiceControl.label || card.choiceControl.legend || card.title }}</span>
        <UiSelect
          :id="`${demoId}-${card.id}-select`"
          :model-value="selectedScalar(card.id)"
          :options="selectOptions(card)"
          :placeholder="card.choiceControl.placeholder || '请选择'"
          :disabled="isProcessing(card)"
          @update:model-value="updateChoice(card, String($event))"
        />
      </label>

      <div class="radio-card__value" aria-live="polite">
        <strong>{{ choiceSummary(card) || card.value?.title || '等待选择' }}</strong>
        <span>{{ choiceDetail(card) || card.value?.detail || '选择后，局部结果会在这里同步。' }}</span>
      </div>

      <UiButton
        v-if="card.action"
        type="button"
        block
        size="md"
        :variant="actionVariant(card)"
        :loading="isProcessing(card)"
        :disabled="isProcessing(card) || requiredChoiceMissing(card)"
        @click="runCard(card)"
      >
        {{ actionLabel(card) }}
      </UiButton>
      <p v-if="feedback(card)" class="radio-card__feedback" :data-tone="phaseTone(card)" aria-live="polite">{{ feedback(card) }}</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type {
  ConfiguredDemoCard,
  ConfiguredDemoChoiceOption,
  ConfiguredDemoFailureToggle,
} from '~/types/term-configured-demo'

const props = defineProps<{
  demoId: string
  cards: ConfiguredDemoCard[]
  failureToggle?: ConfiguredDemoFailureToggle
}>()

type Phase = 'idle' | 'ready' | 'processing' | 'success' | 'failure'
const phases = reactive<Record<string, Phase>>({})
const choices = reactive<Record<string, string | string[]>>({})
const timers = new Map<string, ReturnType<typeof setTimeout>>()
const failureEnabled = ref(Boolean(props.failureToggle?.defaultChecked))

const processingAny = computed(() => Object.values(phases).some(value => value === 'processing'))

function reset() {
  timers.forEach(timer => clearTimeout(timer))
  timers.clear()
  Object.keys(phases).forEach(key => delete phases[key])
  Object.keys(choices).forEach(key => delete choices[key])
  failureEnabled.value = Boolean(props.failureToggle?.defaultChecked)
  props.cards.forEach(card => {
    phases[card.id] = 'idle'
    const initial = card.choiceControl?.initialChecked
    choices[card.id] = Array.isArray(initial) ? [...initial] : String(initial || '')
  })
}

function phase(card: ConfiguredDemoCard): Phase { return phases[card.id] || 'idle' }
function isProcessing(card: ConfiguredDemoCard) { return phase(card) === 'processing' }
function phaseState(card: ConfiguredDemoCard) { return card.states?.[phase(card)] || card.states?.idle || {} }
function phaseTone(card: ConfiguredDemoCard) { return phaseState(card).tone || 'neutral' }

function selectedScalar(id: string) {
  const value = choices[id]
  return Array.isArray(value) ? value[0] || '' : value || ''
}

function selectedArray(id: string) {
  const value = choices[id]
  return Array.isArray(value) ? value : value ? [value] : []
}

function updateChoice(card: ConfiguredDemoCard, optionId: string) {
  if (!card.choiceControl || isProcessing(card)) return
  if (card.choiceControl.type === 'checkbox') {
    const current = selectedArray(card.id)
    choices[card.id] = current.includes(optionId) ? current.filter(value => value !== optionId) : [...current, optionId]
  } else choices[card.id] = optionId
  if (phase(card) === 'failure' || phase(card) === 'success') phases[card.id] = 'ready'
}

function selectOptions(card: ConfiguredDemoCard) {
  return (card.choiceControl?.options || []).map((option: ConfiguredDemoChoiceOption) => ({ value: option.id, label: option.label }))
}

function selectedOptions(card: ConfiguredDemoCard) {
  const ids = selectedArray(card.id)
  return (card.choiceControl?.options || []).filter(option => ids.includes(option.id))
}

function choiceSummary(card: ConfiguredDemoCard) {
  const options = selectedOptions(card)
  if (!options.length) return ''
  const raw = card.choiceControl?.localResult || ''
  return raw.replace('{selectedLabels}', options.map(option => option.label).join('、')).replace('{selectedLabel}', options[0]?.label || '')
}

function choiceDetail(card: ConfiguredDemoCard) {
  return selectedOptions(card).map(option => option.detail || option.disabledReason).filter(Boolean).join(' · ')
}

function requiredChoiceMissing(card: ConfiguredDemoCard) {
  return card.action?.requiredPattern === 'choice' && selectedArray(card.id).length === 0
}

function actionLabel(card: ConfiguredDemoCard) {
  const state = phaseState(card)
  return state.buttonLabel || (phase(card) === 'processing' ? card.action?.processingLabel : phase(card) === 'failure' ? card.action?.failureLabel : phase(card) === 'success' ? card.action?.successLabel : card.action?.label) || '继续'
}

function actionVariant(card: ConfiguredDemoCard) {
  if (phase(card) === 'failure' || card.action?.tone === 'danger') return 'danger'
  if (phase(card) === 'success') return 'success'
  return 'primary'
}

function feedback(card: ConfiguredDemoCard) {
  const state = phaseState(card)
  return state.feedback || state.helper || card.feedback || ''
}

function runCard(card: ConfiguredDemoCard) {
  const action = card.action
  if (!action || isProcessing(card) || requiredChoiceMissing(card)) return
  if (action.kind === 'toggle') {
    phases[card.id] = phase(card) === 'success' ? 'idle' : 'success'
    return
  }
  if (timers.has(card.id)) clearTimeout(timers.get(card.id))
  phases[card.id] = 'processing'
  timers.set(card.id, setTimeout(() => {
    const shouldFail = action.kind === 'retry' && (failureEnabled.value || selectedArray(card.id).length === 0)
    phases[card.id] = shouldFail ? 'failure' : 'success'
    timers.delete(card.id)
  }, Math.min(2000, Math.max(300, Number(action.durationMs) || 700))) )
}

onMounted(reset)
watch(() => props.cards, reset, { deep: true })
watch(() => props.failureToggle, () => { failureEnabled.value = Boolean(props.failureToggle?.defaultChecked) }, { deep: true })
onBeforeUnmount(() => { timers.forEach(timer => clearTimeout(timer)); timers.clear() })
</script>

<style scoped>
.radio-cards { display: grid; min-width: 0; gap: 14px; }
.radio-cards:has(> .radio-card:only-child) { width: min(100%, 680px); margin-inline: auto; grid-template-columns: minmax(0, 1fr); }
.radio-cards__failure-toggle { display: inline-flex; min-height: 40px; width: fit-content; align-items: center; gap: 8px; color: var(--ui-text); font-size: 13px; font-weight: 750; }
.radio-card { min-width: 0; display: grid; gap: 10px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); padding: 16px; }
.radio-card__header { display: flex; min-width: 0; align-items: flex-start; justify-content: space-between; gap: 12px; }
.radio-card__header h3 { margin: 2px 0 0; color: var(--ui-text); font-size: 17px; line-height: 1.35; }
.radio-card__eyebrow { color: var(--ui-action); font-size: 11px; font-weight: 850; }
.radio-card__badge { flex: 0 0 auto; border: 1px solid var(--ui-border); border-radius: 9px; padding: 5px 8px; color: var(--ui-text-muted); font-size: 11px; font-weight: 800; }
.radio-card__badge[data-tone='success'] { border-color: color-mix(in srgb, var(--ui-success) 32%, var(--ui-border)); color: var(--ui-success); }
.radio-card__badge[data-tone='danger'] { border-color: color-mix(in srgb, var(--ui-danger) 32%, var(--ui-border)); color: var(--ui-danger); }
.radio-card__intro, .radio-card__feedback { margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.radio-choice { display: grid; min-width: 0; gap: 7px; border: 0; margin: 0; padding: 0; }
.radio-choice legend { margin-bottom: 2px; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.radio-choice__option { display: grid; min-width: 0; grid-template-columns: 20px minmax(0, 1fr); align-items: center; gap: 9px; min-height: 44px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 7px 10px; cursor: pointer; }
.radio-choice__option:has(input:checked) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.radio-choice__option.is-disabled { cursor: not-allowed; opacity: .58; }
.radio-choice__option :deep(.ui-radio) { align-self: center; }
.radio-choice__copy { display: grid; min-width: 0; gap: 2px; }
.radio-choice__copy strong { color: var(--ui-text); font-size: 13px; overflow-wrap: anywhere; }
.radio-choice__copy small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; overflow-wrap: anywhere; }
.radio-select { display: grid; min-width: 0; gap: 6px; color: var(--ui-text); font-size: 12px; font-weight: 800; }
.radio-card__value { display: grid; min-width: 0; gap: 3px; min-height: 50px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 9px 10px; }
.radio-card__value strong { color: var(--ui-text); font-size: 13px; overflow-wrap: anywhere; }
.radio-card__value span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; overflow-wrap: anywhere; }
.radio-card__feedback[data-tone='success'] { color: var(--ui-success); }
.radio-card__feedback[data-tone='danger'] { color: var(--ui-danger); }
@media (min-width: 720px) { .radio-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; } .radio-cards__failure-toggle { grid-column: 1 / -1; } }
@media (max-width: 719px) { .radio-card { padding: 14px; } }
@media (max-width: 390px) { .radio-card { padding: 12px; } .radio-card__header { gap: 8px; } .radio-card__header h3 { font-size: 16px; } }
@media (max-width: 320px) { .radio-card__badge { max-width: 7rem; white-space: normal; } }
</style>
