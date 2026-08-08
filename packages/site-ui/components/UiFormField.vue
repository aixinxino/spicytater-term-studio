<template>
  <div class="ui-form-field" :class="{ 'ui-form-field--invalid': invalid, 'ui-form-field--disabled': disabled }">
    <div v-if="label || $slots.label || $slots.meta" class="ui-form-field__head">
      <label v-if="label || $slots.label" class="ui-form-field__label" :for="forId || undefined">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" class="ui-form-field__required" aria-hidden="true">*</span>
        <small v-if="optional">选填</small>
      </label>
      <div v-if="$slots.meta" class="ui-form-field__meta"><slot name="meta" /></div>
    </div>
    <div v-if="hint || $slots.hint" :id="resolvedHintId" class="ui-form-field__hint"><slot name="hint">{{ hint }}</slot></div>
    <div class="ui-form-field__control"><slot :invalid="invalid" :describedby="describedby" /></div>
    <div v-if="error || $slots.error" :id="resolvedErrorId" class="ui-form-field__error" role="alert"><slot name="error">{{ error }}</slot></div>
  </div>
</template>

<script setup>
import { computed, provide, useId, useSlots } from 'vue'
import { uiFormFieldKey } from './formFieldContext'

const props = defineProps({
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  forId: { type: String, default: '' },
  hintId: { type: String, default: '' },
  errorId: { type: String, default: '' },
  required: Boolean,
  optional: Boolean,
  disabled: Boolean,
})

const slots = useSlots()
const invalid = computed(() => Boolean(props.error))
const instanceId = useId()
const resolvedHintId = computed(() => props.hintId || `${instanceId}-hint`)
const resolvedErrorId = computed(() => props.errorId || `${instanceId}-error`)
const describedby = computed(() => [
  (props.hint || Boolean(slots.hint)) && resolvedHintId.value,
  (props.error || Boolean(slots.error)) && resolvedErrorId.value,
].filter(Boolean).join(' ') || undefined)

provide(uiFormFieldKey, { describedby, invalid })
</script>

<style scoped>
.ui-form-field { display: grid; gap: 7px; color: var(--ui-text); font-size: 13px; font-weight: var(--font-weight-semibold); }
.ui-form-field__head, .ui-form-field__label { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ui-form-field__head { width: 100%; }
.ui-form-field__label { flex: 1; }
.ui-form-field__required, .ui-form-field__error { color: var(--ui-danger); }
.ui-form-field__label small, .ui-form-field__hint, .ui-form-field__error { font-size: 10px; font-weight: 400; }
.ui-form-field__label small, .ui-form-field__hint { color: var(--ui-text-muted); }
.ui-form-field__control { min-width: 0; }
.ui-form-field--disabled { opacity: .65; }
</style>
