<template>
  <div
    v-bind="$attrs"
    class="ui-slider"
    :class="[`ui-slider--${size}`, { 'ui-slider--readonly': readonly, 'ui-slider--disabled': disabled }]"
    :data-anatomy-part="part || undefined"
    :style="{ '--ui-slider-progress': `${progress}%` }"
  >
    <div v-if="label || showValue" class="ui-slider__header">
      <span v-if="label" class="ui-slider__label">{{ label }}</span>
      <output v-if="showValue" class="ui-slider__value" :for="resolvedId">{{ valueText }}</output>
    </div>
    <input
      :id="resolvedId"
      ref="inputRef"
      class="ui-slider__input"
      type="range"
      :name="name || undefined"
      :min="safeMin"
      :max="safeMax"
      :step="safeStep"
      :value="safeValue"
      :disabled="disabled || readonly"
      :aria-label="label || '调整数值'"
      :aria-valuetext="valueText"
      @input="handleInput"
      @change="$emit('change', safeValue, $event)"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
    />
    <div v-if="showScale" class="ui-slider__scale" aria-hidden="true">
      <span>{{ safeMin }}{{ valueSuffix }}</span>
      <span>{{ safeMax }}{{ valueSuffix }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, useId, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  id: { type: String, default: '' },
  name: { type: String, default: '' },
  label: { type: String, default: '' },
  valueSuffix: { type: String, default: '' },
  size: { type: String, default: 'md', validator: value => ['sm', 'md', 'lg'].includes(value) },
  disabled: Boolean,
  readonly: Boolean,
  showValue: { type: Boolean, default: true },
  showScale: { type: Boolean, default: true },
  part: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change', 'focus', 'blur'])
const attrs = useAttrs()
const inputRef = ref(null)
const generatedId = useId()

const safeMin = computed(() => Number.isFinite(props.min) ? props.min : 0)
const safeMax = computed(() => Math.max(safeMin.value, Number.isFinite(props.max) ? props.max : 100))
const safeStep = computed(() => Math.max(0.0001, Number.isFinite(props.step) ? props.step : 1))
const safeValue = computed(() => Math.min(safeMax.value, Math.max(safeMin.value, Number(props.modelValue) || safeMin.value)))
const progress = computed(() => safeMax.value === safeMin.value ? 100 : ((safeValue.value - safeMin.value) / (safeMax.value - safeMin.value)) * 100)
const valueText = computed(() => `${safeValue.value}${props.valueSuffix}`)
const resolvedId = computed(() => props.id || attrs.id || generatedId)

function handleInput(event) {
  const value = Number(event.target.value)
  emit('update:modelValue', Number.isFinite(value) ? value : safeValue.value)
}

defineExpose({ focus: options => inputRef.value?.focus(options), getElement: () => inputRef.value })
</script>

<style scoped>
.ui-slider {
  width: 100%;
  color: var(--ui-text);
}

.ui-slider__header,
.ui-slider__scale {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ui-slider__header {
  margin-bottom: 8px;
  font-size: var(--ui-control-font-size-sm);
  font-weight: var(--ui-control-font-weight);
}

.ui-slider__label { color: var(--ui-text); }
.ui-slider__value { color: var(--ui-action); font-variant-numeric: tabular-nums; }

.ui-slider__input {
  display: block;
  width: 100%;
  height: 24px;
  margin: 0;
  padding: 0;
  appearance: none;
  cursor: pointer;
  background: transparent;
  outline: 0;
}

.ui-slider__input::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--ui-action) 0 var(--ui-slider-progress), var(--ui-surface-muted) var(--ui-slider-progress) 100%);
}

.ui-slider__input::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: var(--ui-surface-muted);
}

.ui-slider__input::-moz-range-progress {
  height: 6px;
  border-radius: 999px;
  background: var(--ui-action);
}

.ui-slider__input::-webkit-slider-thumb {
  width: 18px;
  height: 18px;
  margin-top: -6px;
  appearance: none;
  border: 3px solid var(--ui-surface);
  border-radius: 50%;
  background: var(--ui-action);
  box-shadow: 0 0 0 1px var(--ui-action), 0 2px 6px var(--ui-shadow);
}

.ui-slider__input::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border: 3px solid var(--ui-surface);
  border-radius: 50%;
  background: var(--ui-action);
  box-shadow: 0 0 0 1px var(--ui-action), 0 2px 6px var(--ui-shadow);
}

.ui-slider__input:hover::-webkit-slider-thumb { transform: scale(1.08); }
.ui-slider__input:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 3px var(--ui-focus-ring), 0 0 0 1px var(--ui-action); }
.ui-slider__input:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 3px var(--ui-focus-ring), 0 0 0 1px var(--ui-action); }

.ui-slider__scale {
  margin-top: 2px;
  color: var(--ui-text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.ui-slider--sm .ui-slider__input { height: 20px; }
.ui-slider--lg .ui-slider__input { height: 28px; }
.ui-slider--readonly .ui-slider__input { cursor: default; }
.ui-slider--disabled { cursor: not-allowed; opacity: var(--ui-control-disabled-opacity); }

@media (prefers-reduced-motion: reduce) {
  .ui-slider__input::-webkit-slider-thumb { transition: none; }
}
</style>
