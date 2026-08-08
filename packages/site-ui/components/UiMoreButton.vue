<template>
  <button
    ref="button"
    v-bind="$attrs"
    class="ui-more-button"
    :class="[`ui-more-button--${size}`, { 'is-active': active || expanded }]"
    type="button"
    :aria-label="label"
    :aria-expanded="expanded === null ? undefined : expanded"
    :disabled="disabled"
  >
    <slot>
      <UiIcon>
        <Ellipsis v-if="orientation === 'horizontal'" />
        <EllipsisVertical v-else />
      </UiIcon>
    </slot>
  </button>
</template>

<script setup>
import { ref } from 'vue'
import Ellipsis from 'lucide-vue-next/dist/esm/icons/ellipsis.js'
import EllipsisVertical from 'lucide-vue-next/dist/esm/icons/ellipsis-vertical.js'
import UiIcon from './UiIcon.vue'

defineOptions({ inheritAttrs: false })

defineProps({
  orientation: { type: String, default: 'vertical', validator: (value) => ['horizontal', 'vertical'].includes(value) },
  size: { type: String, default: 'md', validator: (value) => ['sm', 'md', 'lg'].includes(value) },
  label: { type: String, default: '更多' },
  active: { type: Boolean, default: false },
  expanded: { type: Boolean, default: null },
  disabled: { type: Boolean, default: false },
})

const button = ref(null)
defineExpose({ getElement: () => button.value })
</script>

<style scoped>
.ui-more-button {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  place-items: center;
  padding: 0;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: color-mix(in srgb, var(--ui-surface) 92%, var(--ui-surface-muted));
  color: var(--ui-text-secondary);
  font: inherit;
  font-size: 19px;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(15, 23, 42, .03);
  transition: border-color .18s ease, background .18s ease, color .18s ease, box-shadow .18s ease, transform .18s ease;
}
.ui-more-button:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--ui-action) 35%, var(--ui-border));
  color: var(--ui-text);
  box-shadow: 0 5px 14px rgba(15, 23, 42, .08);
}
.ui-more-button.is-active {
  border-color: color-mix(in srgb, var(--ui-action) 48%, var(--ui-border));
  background: color-mix(in srgb, var(--ui-action) 9%, var(--ui-surface));
  color: var(--ui-action);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 10%, transparent);
}
.ui-more-button:active:not(:disabled) { transform: translateY(1px); }
.ui-more-button:focus-visible { outline: 3px solid color-mix(in srgb, var(--ui-action) 18%, transparent); outline-offset: 2px; }
.ui-more-button:disabled { cursor: not-allowed; opacity: .45; }
.ui-more-button--sm { width: 32px; height: 32px; font-size: 18px; }
.ui-more-button--lg { width: 46px; height: 46px; font-size: 22px; }
@media (prefers-reduced-motion: reduce) { .ui-more-button { transition: none; } }
</style>
