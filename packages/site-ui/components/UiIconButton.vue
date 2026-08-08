<template>
  <button
    :type="type"
    class="ui-icon-button"
    :class="[`ui-icon-button--${variant}`, `ui-icon-button--${size}`]"
    :aria-label="label"
    :title="title || label"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="ui-icon-button__spinner" aria-hidden="true"></span>
    <slot v-else />
  </button>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  title: { type: String, default: '' },
  type: { type: String, default: 'button' },
  variant: { type: String, default: 'ghost' },
  size: { type: String, default: 'md' },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})
</script>

<style scoped>
.ui-icon-button { display: inline-grid; flex: 0 0 auto; place-items: center; padding: 0; border: 1px solid transparent; border-radius: var(--ui-radius-control); background: transparent; color: var(--ui-text-muted); cursor: pointer; transition: color .18s ease, background .18s ease, border-color .18s ease; }
:where(.ui-icon-button--sm) { width: 34px; height: 34px; }
:where(.ui-icon-button--md) { width: 40px; height: 40px; }
:where(.ui-icon-button--lg) { width: 46px; height: 46px; }
.ui-icon-button--secondary { border-color: var(--ui-border); background: var(--ui-surface); }
.ui-icon-button--danger { color: var(--ui-danger); }
.ui-icon-button:hover:not(:disabled) { border-color: var(--ui-border-strong); background: var(--ui-surface-muted); color: var(--ui-text); }
.ui-icon-button:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-icon-button:disabled { opacity: .42; cursor: not-allowed; }
.ui-icon-button :deep(svg) { display: block; }
.ui-icon-button__spinner { width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: ui-spin .7s linear infinite; }
</style>
