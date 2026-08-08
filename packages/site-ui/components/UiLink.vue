<template>
  <component
    :is="to ? RouterLink : 'a'"
    :to="to || undefined"
    :href="to ? undefined : href"
    :target="target || undefined"
    :rel="rel || undefined"
    :aria-current="ariaCurrent || undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :tabindex="disabled ? -1 : undefined"
    :class="classes"
    @click="guardDisabledAction"
  >
    <span class="ui-link__label"><slot /></span>
    <span v-if="$slots.trailing" class="ui-link__trailing"><slot name="trailing" /></span>
  </component>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  href: { type: String, default: '#' },
  to: { type: [String, Object], default: '' },
  target: { type: String, default: '' },
  rel: { type: String, default: '' },
  ariaCurrent: { type: [String, Boolean], default: '' },
  variant: { type: String, default: 'inline' },
  disabled: Boolean,
})

const classes = computed(() => [
  'ui-link',
  `ui-link--${props.variant}`,
  { 'ui-link--disabled': props.disabled },
])

function guardDisabledAction(event) {
  if (!props.disabled) return
  event.preventDefault()
  event.stopImmediatePropagation?.()
}
</script>

<style scoped>
.ui-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: var(--ui-action);
  font-size: inherit;
  font-weight: 650;
  line-height: 1.4;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
  transition: color .16s ease, background-color .16s ease, outline-color .16s ease;
}

.ui-link:hover { color: var(--ui-action-strong, var(--ui-action)); }
.ui-link:focus-visible { outline: 3px solid color-mix(in srgb, var(--ui-action) 30%, transparent); outline-offset: 3px; }
.ui-link--subtle { text-decoration: none; }
.ui-link--current { color: var(--ui-text); text-decoration-thickness: 2px; }
.ui-link--external { text-decoration-thickness: 2px; }
.ui-link--disabled { cursor: not-allowed; opacity: .58; pointer-events: none; }
.ui-link__label, .ui-link__trailing { min-width: 0; }
.ui-link__trailing { display: inline-flex; align-items: center; }
</style>
