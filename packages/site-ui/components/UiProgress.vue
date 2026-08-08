<template>
  <div
    v-bind="$attrs"
    class="ui-progress"
    :class="[`ui-progress--${size}`, `ui-progress--${tone}`, { 'ui-progress--indeterminate': indeterminate }]"
    :aria-label="label || undefined"
    role="progressbar"
    :aria-valuemin="indeterminate ? undefined : safeMin"
    :aria-valuemax="indeterminate ? undefined : safeMax"
    :aria-valuenow="indeterminate ? undefined : safeValue"
    :aria-valuetext="indeterminate ? '处理中' : valueText"
  >
    <div v-if="(showLabel && label) || showValue" class="ui-progress__header">
      <span v-if="showLabel && label" class="ui-progress__label">{{ label }}</span>
      <span v-if="showValue" class="ui-progress__value">{{ valueText }}</span>
    </div>
    <div class="ui-progress__track">
      <span class="ui-progress__bar" :style="{ '--ui-progress-value': `${progress}%` }" />
    </div>
  </div>
</template>

<script setup>
import { computed, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  value: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  label: { type: String, default: '' },
  showLabel: { type: Boolean, default: true },
  unit: { type: String, default: '%' },
  size: { type: String, default: 'md', validator: value => ['sm', 'md', 'lg'].includes(value) },
  tone: { type: String, default: 'action', validator: value => ['action', 'success', 'danger', 'info'].includes(value) },
  showValue: { type: Boolean, default: true },
  indeterminate: Boolean,
})

useAttrs()

const safeMin = computed(() => Number.isFinite(props.min) ? props.min : 0)
const safeMax = computed(() => Math.max(safeMin.value, Number.isFinite(props.max) ? props.max : 100))
const safeValue = computed(() => Math.min(safeMax.value, Math.max(safeMin.value, Number.isFinite(props.value) ? props.value : safeMin.value)))
const progress = computed(() => safeMax.value === safeMin.value ? 100 : ((safeValue.value - safeMin.value) / (safeMax.value - safeMin.value)) * 100)
const valueText = computed(() => `${safeValue.value}${props.unit}`)
</script>

<style scoped>
.ui-progress { display: grid; width: 100%; gap: 7px; color: var(--ui-text); }
.ui-progress__header { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: var(--ui-control-font-size-sm); font-weight: var(--ui-control-font-weight); }
.ui-progress__label { color: var(--ui-text); }
.ui-progress__value { color: var(--ui-action); font-variant-numeric: tabular-nums; }
.ui-progress__track { overflow: hidden; width: 100%; height: 7px; border-radius: 999px; background: var(--ui-surface-muted); }
.ui-progress__bar { display: block; width: var(--ui-progress-value); height: 100%; border-radius: inherit; background: var(--ui-action); transition: width .24s ease, background-color .24s ease; }
.ui-progress--success .ui-progress__bar { background: var(--ui-success); }
.ui-progress--danger .ui-progress__bar { background: var(--ui-danger); }
.ui-progress--info .ui-progress__bar { background: var(--ui-info, var(--ui-action)); }
.ui-progress--sm .ui-progress__track { height: 5px; }
.ui-progress--lg .ui-progress__track { height: 9px; }
.ui-progress--indeterminate .ui-progress__bar { width: 38%; animation: ui-progress-indeterminate 1.2s ease-in-out infinite; }
@keyframes ui-progress-indeterminate { 0% { transform: translateX(-110%); } 100% { transform: translateX(290%); } }
@media (prefers-reduced-motion: reduce) { .ui-progress__bar { transition: none; animation: none; } }
</style>
