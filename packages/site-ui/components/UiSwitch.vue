<template>
  <button type="button" class="ui-switch" :class="{ 'ui-switch--checked': modelValue }" role="switch" :aria-checked="modelValue" :disabled="disabled" @click="toggle">
    <span />
  </button>
</template>

<script setup>
const props = defineProps({ modelValue: { type: Boolean, default: false }, disabled: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue', 'change'])

function toggle(event) {
  const value = !props.modelValue
  emit('update:modelValue', value)
  emit('change', value, event)
}
</script>

<style scoped>
.ui-switch {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  width: 46px;
  height: 26px;
  padding: 0;
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ui-text-muted) 16%, var(--ui-surface));
  box-shadow: inset 0 1px 2px color-mix(in srgb, var(--ui-text) 10%, transparent);
  cursor: pointer;
  transition: background .18s ease, border-color .18s ease, box-shadow .18s ease;
}

.ui-switch span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--ui-surface-raised, var(--ui-surface));
  box-shadow: 0 4px 12px color-mix(in srgb, var(--ui-text) 18%, transparent);
  transition: transform .18s ease, box-shadow .18s ease;
}

.ui-switch--checked {
  border-color: color-mix(in srgb, var(--ui-action) 58%, transparent);
  background: var(--ui-action);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 22%, transparent);
}

.ui-switch--checked span {
  transform: translateX(20px);
}

.ui-switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
}

.ui-switch:disabled {
  cursor: not-allowed;
  opacity: .62;
}

@media (prefers-reduced-motion: reduce) {
  .ui-switch,
  .ui-switch span { transition: none; }
}
</style>
