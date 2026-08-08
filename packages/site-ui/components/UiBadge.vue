<template>
  <span
    class="ui-badge"
    :class="[
      `ui-badge--${tone}`,
      `ui-badge--${variant}`,
      `ui-badge--${size}`,
    ]"
  >
    <span v-if="dot" class="ui-badge__dot" aria-hidden="true"></span>
    <span v-if="$slots.icon" class="ui-badge__icon" aria-hidden="true"><slot name="icon" /></span>
    <span class="ui-badge__label"><slot /></span>
  </span>
</template>

<script setup>
defineProps({
  tone: {
    type: String,
    default: 'neutral',
    validator: (value) => ['neutral', 'primary', 'info', 'success', 'warning', 'danger', 'accent'].includes(value),
  },
  variant: {
    type: String,
    default: 'soft',
    validator: (value) => ['soft', 'outline', 'solid'].includes(value),
  },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value),
  },
  dot: { type: Boolean, default: false },
})
</script>

<style scoped>
.ui-badge {
  --ui-badge-tone: var(--ui-text-muted);
  --ui-badge-surface: var(--ui-surface-muted);
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  max-width: 100%;
  border: 1px solid transparent;
  border-radius: 999px;
  color: var(--ui-badge-tone);
  background: var(--ui-badge-surface);
  font-family: var(--font-sans);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
  vertical-align: middle;
  white-space: nowrap;
}

.ui-badge--sm { min-height: 20px; padding: 0 7px; font-size: 10px; }
.ui-badge--md { min-height: 24px; padding: 0 10px; font-size: 11px; }
.ui-badge--lg { min-height: 30px; padding: 0 12px; font-size: 12px; }

.ui-badge--neutral { --ui-badge-tone: var(--ui-text-muted); --ui-badge-surface: var(--ui-surface-muted); }
.ui-badge--primary { --ui-badge-tone: var(--ui-action); }
.ui-badge--info { --ui-badge-tone: var(--ui-action); }
.ui-badge--success { --ui-badge-tone: var(--ui-success); }
.ui-badge--warning { --ui-badge-tone: var(--ui-warning); }
.ui-badge--danger { --ui-badge-tone: var(--ui-danger); }
.ui-badge--accent { --ui-badge-tone: var(--ui-action, #8b5cf6); }

.ui-badge--soft:not(.ui-badge--neutral) {
  background: color-mix(in srgb, var(--ui-badge-tone) 10%, var(--ui-surface));
}

.ui-badge--outline {
  border-color: color-mix(in srgb, var(--ui-badge-tone) 32%, transparent);
  background: transparent;
}

.ui-badge--solid {
  border-color: var(--ui-badge-tone);
  background: var(--ui-badge-tone);
  color: #fff;
}

.ui-badge__dot {
  width: 6px;
  height: 6px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 12%, transparent);
}

.ui-badge--solid .ui-badge__dot {
  box-shadow: 0 0 0 3px rgba(255, 255, 255, .2);
}

.ui-badge__icon {
  width: 1em;
  height: 1em;
  display: inline-grid;
  flex: 0 0 auto;
  place-items: center;
  font-size: 1.15em;
}

.ui-badge__icon :deep(svg) { width: 100%; height: 100%; }
.ui-badge__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
</style>
