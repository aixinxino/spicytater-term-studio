<template>
  <label class="ui-input-number" :class="{ 'ui-input-number--disabled': disabled, 'ui-input-number--readonly': readonly }">
    <span v-if="label" class="ui-input-number__label">{{ label }}</span>
    <span class="ui-input-number__control">
      <button type="button" aria-label="减少" :disabled="disabled || readonly || safeValue <= safeMin" @click="stepBy(-1)">−</button>
      <input
        ref="inputRef"
        v-bind="$attrs"
        :id="id || undefined"
        type="number"
        :name="name || undefined"
        :value="safeValue"
        :min="safeMin"
        :max="safeMax"
        :step="safeStep"
        :disabled="disabled"
        :readonly="readonly"
        :aria-label="label || '数字输入'"
        @input="handleInput"
        @blur="commitInput"
      >
      <button type="button" aria-label="增加" :disabled="disabled || readonly || safeValue >= safeMax" @click="stepBy(1)">＋</button>
    </span>
    <span v-if="unit" class="ui-input-number__unit">{{ unit }}</span>
  </label>
</template>

<script setup>
import { computed, ref, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: Number, default: 1 },
  min: { type: Number, default: 1 },
  max: { type: Number, default: 20 },
  step: { type: Number, default: 1 },
  id: { type: String, default: '' },
  name: { type: String, default: '' },
  label: { type: String, default: '' },
  unit: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change', 'blur'])
const attrs = useAttrs()
const inputRef = ref(null)
const draftValue = ref('')
const safeMin = computed(() => Math.ceil(Number.isFinite(props.min) ? props.min : 1))
const safeMax = computed(() => Math.max(safeMin.value, Math.floor(Number.isFinite(props.max) ? props.max : 20)))
const safeStep = computed(() => Math.max(1, Math.floor(Number.isFinite(props.step) ? props.step : 1)))
const safeValue = computed(() => clampInteger(Number(props.modelValue)))

function clampInteger(value) {
  const numeric = Number.isFinite(value) ? Math.round(value) : safeMin.value
  return Math.min(safeMax.value, Math.max(safeMin.value, numeric))
}

function emitValue(value, event) {
  const next = clampInteger(value)
  draftValue.value = ''
  emit('update:modelValue', next)
  emit('change', next, event)
}

function stepBy(direction) {
  emitValue(safeValue.value + direction * safeStep.value)
}

function handleInput(event) {
  const raw = String(event.target.value || '').replace(/\D/g, '')
  draftValue.value = raw
  if (raw) emitValue(Number(raw), event)
}

function commitInput(event) {
  emitValue(draftValue.value === '' ? safeValue.value : Number(draftValue.value), event)
  emit('blur', event)
}

defineExpose({ focus: options => inputRef.value?.focus(options), getElement: () => inputRef.value, attrs })
</script>

<style scoped>
.ui-input-number { display: grid; gap: 7px; width: 100%; color: var(--ui-text); }
.ui-input-number__label { font-size: var(--ui-control-font-size-sm); font-weight: var(--ui-control-font-weight); }
.ui-input-number__control { display: grid; grid-template-columns: 40px minmax(0, 1fr) 40px; min-height: 44px; overflow: hidden; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); }
.ui-input-number__control:focus-within { border-color: var(--ui-action); box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-input-number button { border: 0; background: var(--ui-surface-muted); color: var(--ui-action); font-size: 20px; font-weight: 700; cursor: pointer; }
.ui-input-number button:hover:not(:disabled) { background: var(--ui-action-soft); }
.ui-input-number button:disabled { cursor: not-allowed; opacity: var(--ui-control-disabled-opacity); }
.ui-input-number input { width: 100%; min-width: 0; border: 0; background: transparent; color: var(--ui-text); text-align: center; font: inherit; font-weight: var(--ui-control-font-weight); outline: none; }
.ui-input-number__unit { color: var(--ui-text-muted); font-size: 12px; }
.ui-input-number--disabled { opacity: var(--ui-control-disabled-opacity); }
</style>
