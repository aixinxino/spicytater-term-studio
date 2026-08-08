<template>
  <div
    v-bind="$attrs"
    class="ui-rate"
    :class="[`ui-rate--${size}`, { 'ui-rate--readonly': readonly, 'ui-rate--disabled': disabled }]"
    :data-anatomy-part="part || undefined"
    :aria-label="label"
    :aria-disabled="disabled || undefined"
    :aria-readonly="readonly || undefined"
    role="radiogroup"
  >
    <button
      v-for="score in safeMax"
      :key="score"
      :class="['ui-rate__item', { 'is-filled': score <= safeValue }]"
      type="button"
      role="radio"
      :aria-label="`${score} 星`"
      :aria-checked="safeValue === score"
      :disabled="disabled || readonly"
      :tabindex="readonly || disabled ? -1 : score === activeTabIndex ? 0 : -1"
      @click="setScore(score, $event)"
      @keydown="handleKeydown(score, $event)"
    >
      <Star
        :size="iconSize"
        :stroke-width="1.8"
        :fill="score <= safeValue ? 'currentColor' : 'none'"
        :data-anatomy-part="itemPart || undefined"
        aria-hidden="true"
      />
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Star from 'lucide-vue-next/dist/esm/icons/star.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  max: { type: Number, default: 5 },
  label: { type: String, default: '评分' },
  size: { type: String, default: 'md', validator: value => ['sm', 'md', 'lg'].includes(value) },
  disabled: Boolean,
  readonly: Boolean,
  part: { type: String, default: '' },
  itemPart: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])

const safeMax = computed(() => Math.max(1, Math.min(10, Math.round(props.max || 5))))
const safeValue = computed(() => Math.max(0, Math.min(safeMax.value, Math.round(Number(props.modelValue) || 0))))
const activeTabIndex = computed(() => Math.max(1, safeValue.value))
const iconSize = computed(() => ({ sm: 18, md: 23, lg: 28 })[props.size] || 23)

function setScore(score, event) {
  if (props.disabled || props.readonly) return
  emit('update:modelValue', score)
  emit('change', score, event)
}

function handleKeydown(score, event) {
  if (props.disabled || props.readonly) return
  let next = score
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(safeMax.value, score + 1)
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, score - 1)
  if (event.key === 'Home') next = 1
  if (event.key === 'End') next = safeMax.value
  if (event.key === 'Enter' || event.key === ' ') next = score
  if (next === score && !['Enter', ' '].includes(event.key)) return
  event.preventDefault()
  setScore(next, event)
}
</script>

<style scoped>
.ui-rate {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--ui-text-muted);
}

.ui-rate__item {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--ui-radius-control);
  color: inherit;
  background: transparent;
  cursor: pointer;
  transition: color .16s ease, background-color .16s ease, transform .16s ease;
}

.ui-rate--sm .ui-rate__item { width: 2rem; height: 2rem; }
.ui-rate--lg .ui-rate__item { width: 2.75rem; height: 2.75rem; }
.ui-rate__item.is-filled { color: var(--ui-action); }
.ui-rate__item:hover { color: var(--ui-action); background: var(--ui-action-soft); }
.ui-rate__item:active { transform: scale(.96); }
.ui-rate__item:focus-visible { outline: 3px solid var(--ui-focus-ring); outline-offset: 2px; }
.ui-rate--readonly .ui-rate__item,
.ui-rate--disabled .ui-rate__item { cursor: default; }
.ui-rate--readonly .ui-rate__item:hover,
.ui-rate--disabled .ui-rate__item:hover { color: var(--ui-text-muted); background: transparent; }
.ui-rate--readonly .ui-rate__item.is-filled:hover { color: var(--ui-action); }
.ui-rate--readonly .ui-rate__item.is-filled { color: var(--ui-action); }
.ui-rate--disabled { opacity: var(--ui-control-disabled-opacity); }

@media (prefers-reduced-motion: reduce) {
  .ui-rate__item { transition: none; }
}
</style>
