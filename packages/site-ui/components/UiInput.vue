<template>
  <input
    ref="inputRef"
    v-bind="$attrs"
    :id="id || undefined"
    class="ui-input"
    :class="[`ui-input--${normalizedSize}`, { 'ui-input--invalid': resolvedInvalid }]"
    :value="modelValue"
    :type="type"
    :name="name || undefined"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="maxlength ?? undefined"
    :autocomplete="autocomplete || undefined"
    :aria-invalid="resolvedInvalid || undefined"
    :aria-describedby="resolvedDescribedby"
    @input="handleInput"
    @change="$emit('change', $event)"
    @focus="$emit('focus', $event)"
    @blur="$emit('blur', $event)"
  />
</template>

<script setup>
import { computed, inject, ref, useAttrs } from 'vue'
import { uiFormFieldKey } from './formFieldContext'
defineOptions({ inheritAttrs: false })
const inputRef = ref(null)
const attrs = useAttrs()
const formField = inject(uiFormFieldKey, null)

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  id: { type: String, default: '' },
  name: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  invalid: Boolean,
  maxlength: { type: [Number, String], default: null },
  autocomplete: { type: String, default: '' },
  size: { type: String, default: 'default', validator: value => ['sm', 'md', 'lg', 'small', 'default', 'large'].includes(value) },
})

const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])
const normalizedSize = computed(() => ({ small: 'sm', default: 'md', large: 'lg' })[props.size] || props.size)
const resolvedInvalid = computed(() => props.invalid || formField?.invalid.value || false)
const resolvedDescribedby = computed(() => attrs['aria-describedby'] || formField?.describedby.value)

function handleInput(event) {
  emit('update:modelValue', event.target.value)
  emit('input', event)
}
defineExpose({ focus: options => inputRef.value?.focus(options), select: () => inputRef.value?.select(), getElement: () => inputRef.value })
</script>

<style scoped>
.ui-input {
  box-sizing: border-box;
  width: 100%;
  min-height: var(--ui-control-height-md);
  padding: 0 var(--ui-control-padding-md);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface);
  color: var(--ui-text);
  font: inherit;
  font-size: var(--ui-control-font-size-md);
  font-weight: var(--ui-control-font-weight);
  outline: 0;
  transition: border-color .18s ease, box-shadow .18s ease, background .18s ease;
}
.ui-input::placeholder { color: var(--ui-text-muted); }
.ui-input:hover:not(:disabled):not(:read-only) { border-color: var(--ui-border-strong); }
.ui-input:focus { border-color: var(--ui-action); }
.ui-input:focus-visible { box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-input--invalid { border-color: var(--ui-danger); }
.ui-input--invalid:focus { border-color: var(--ui-danger); }
.ui-input--invalid:focus-visible { box-shadow: 0 0 0 3px var(--ui-danger-focus-ring); }
.ui-input--sm { min-height: var(--ui-control-height-sm); padding-inline: var(--ui-control-padding-sm); font-size: var(--ui-control-font-size-sm); }
.ui-input--lg { min-height: var(--ui-control-height-lg); padding-inline: var(--ui-control-padding-lg); font-size: var(--ui-control-font-size-lg); }
.ui-input:disabled { cursor: not-allowed; opacity: var(--ui-control-disabled-opacity); }
.ui-input:read-only { cursor: default; background: var(--ui-surface-muted); }
@media (prefers-reduced-motion: reduce) { .ui-input { transition: none; } }
</style>
