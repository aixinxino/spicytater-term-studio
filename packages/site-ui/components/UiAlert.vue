<template>
  <aside
    class="ui-alert"
    :class="[`ui-alert--${tone}`, { 'ui-alert--dismissible': dismissible }]"
    :role="role"
    :aria-live="ariaLive"
  >
    <span class="ui-alert__mark" aria-hidden="true"><slot name="icon">!</slot></span>
    <div class="ui-alert__body">
      <strong v-if="title" class="ui-alert__title">{{ title }}</strong>
      <p v-if="message" class="ui-alert__message">{{ message }}</p>
      <div v-if="$slots.default" class="ui-alert__content"><slot /></div>
      <div v-if="$slots.action" class="ui-alert__action"><slot name="action" /></div>
    </div>
    <UiIconButton
      v-if="dismissible"
      class="ui-alert__close"
      type="button"
      label="关闭提示"
      size="sm"
      @click="$emit('dismiss')"
    ><span aria-hidden="true">×</span></UiIconButton>
  </aside>
</template>

<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  tone: { type: String, default: 'warning', validator: value => ['info', 'success', 'warning', 'danger'].includes(value) },
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  role: { type: String, default: 'alert' },
  ariaLive: { type: String, default: 'polite' },
  dismissible: { type: Boolean, default: false },
})

defineEmits(['dismiss'])
</script>

<style scoped>
.ui-alert { --ui-alert-tone: var(--ui-warning); --ui-alert-surface: color-mix(in srgb, var(--ui-warning) 9%, var(--ui-surface)); display: flex; align-items: flex-start; gap: 12px; min-width: 0; padding: 14px 15px; border: 1px solid color-mix(in srgb, var(--ui-alert-tone) 32%, var(--ui-border)); border-radius: var(--ui-radius-control); background: var(--ui-alert-surface); color: var(--ui-text); }
.ui-alert--info { --ui-alert-tone: var(--ui-action); --ui-alert-surface: color-mix(in srgb, var(--ui-action) 8%, var(--ui-surface)); }
.ui-alert--success { --ui-alert-tone: var(--ui-success); --ui-alert-surface: color-mix(in srgb, var(--ui-success) 8%, var(--ui-surface)); }
.ui-alert--danger { --ui-alert-tone: var(--ui-danger); --ui-alert-surface: color-mix(in srgb, var(--ui-danger) 8%, var(--ui-surface)); }
.ui-alert__mark { display: grid; flex: 0 0 auto; width: 24px; height: 24px; place-items: center; border-radius: 50%; background: color-mix(in srgb, var(--ui-alert-tone) 15%, transparent); color: var(--ui-alert-tone); font-weight: 900; line-height: 1; }
.ui-alert__body { display: grid; min-width: 0; gap: 4px; flex: 1 1 auto; }
.ui-alert__title { color: var(--ui-text); font-size: 14px; line-height: 1.35; }
.ui-alert__message, .ui-alert__content { margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.55; }
.ui-alert__action { margin-top: 4px; }
.ui-alert__close { flex: 0 0 auto; color: var(--ui-text-muted); }
</style>
