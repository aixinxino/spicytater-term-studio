<template>
  <component
    :is="as"
    ref="root"
    v-bind="attrs"
    :class="rootClasses"
    :role="interactiveRole"
    :tabindex="interactiveTabindex"
    @keydown.enter.prevent="activate"
    @keydown.space.prevent="activate"
  >
    <slot />
  </component>
</template>

<script setup>
import { computed, ref, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  as: { type: [String, Object], default: 'section' },
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'soft', 'solid'].includes(value),
  },
  compact: { type: Boolean, default: false },
  interactive: { type: Boolean, default: false },
  flush: { type: Boolean, default: false },
  classPrefix: { type: String, default: 'ui-surface' },
})
const root = ref(null)
const attrs = useAttrs()
const nativeInteractiveTags = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary'])
const addsInteractiveSemantics = computed(() => props.interactive && !nativeInteractiveTags.has(props.as))
const interactiveRole = computed(() => attrs.role || (addsInteractiveSemantics.value ? 'button' : undefined))
const interactiveTabindex = computed(() => attrs.tabindex ?? (addsInteractiveSemantics.value ? 0 : undefined))

function activate() {
  if (addsInteractiveSemantics.value) root.value?.click()
}

function withPrefix(suffix = '') {
  return suffix ? `${props.classPrefix}--${suffix}` : props.classPrefix
}

const rootClasses = computed(() => [
  'ui-surface',
  props.classPrefix !== 'ui-surface' ? props.classPrefix : '',
  `ui-surface--${props.variant}`,
  withPrefix(props.variant),
  {
    'ui-surface--compact': props.compact,
    'ui-surface--interactive': props.interactive,
    'ui-surface--flush': props.flush,
    [withPrefix('compact')]: props.compact,
    [withPrefix('interactive')]: props.interactive,
    [withPrefix('flush')]: props.flush,
  },
])
</script>

<style scoped>
.ui-surface {
  width: 100%;
  margin-bottom: 20px;
  padding: 20px;
  box-sizing: border-box;
  border: 1px solid rgba(15, 23, 42, 0.055);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.035);
  transition: background .24s ease, border-color .24s ease, box-shadow .24s ease, transform .24s ease;
}

.ui-surface--compact {
  padding: 18px 20px;
  background: var(--ui-surface);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.032);
}

.ui-surface--soft {
  background: var(--ui-surface-muted);
}

.ui-surface--solid {
  background: var(--ui-surface);
}

.ui-surface--flush {
  margin-bottom: 0;
  padding: 0;
}

.ui-surface--interactive {
  cursor: pointer;
}

.ui-surface--interactive:hover {
  border-color: color-mix(in srgb, var(--ui-action) 18%, rgba(15, 23, 42, 0.055));
  box-shadow: 0 16px 34px rgba(37, 99, 235, 0.08);
  transform: translateY(-1px);
}

.ui-surface--interactive:focus-visible {
  border-color: var(--ui-action);
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
  outline: none;
}

[data-theme='dark'] .ui-surface {
  border-color: var(--ui-border);
  background: var(--ui-surface);
  box-shadow: var(--shadow-xs);
}

@media (max-width: 860px) {
  .ui-surface,
  .ui-surface--compact {
    padding: 16px;
  }

  .ui-surface--flush {
    padding: 0;
  }
}
</style>
