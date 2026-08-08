<template>
  <span v-bind="$attrs" class="ui-icon" :style="iconStyle" aria-hidden="true">
    <component v-if="component" :is="component" />
    <slot v-else />
  </span>
</template>

<script setup>
import { computed } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  component: { type: [Object, Function, String], default: null },
  size: { type: [Number, String], default: null },
  color: { type: String, default: '' },
})

const iconStyle = computed(() => ({
  ...(props.size ? { fontSize: typeof props.size === 'number' ? `${props.size}px` : props.size } : {}),
  ...(props.color ? { color: props.color } : {}),
}))
</script>

<style scoped>
.ui-icon { display: inline-flex; width: 1em; height: 1em; align-items: center; justify-content: center; flex: 0 0 auto; color: currentColor; line-height: 1; vertical-align: -.125em; }
.ui-icon :deep(svg) { display: block; width: 1em; height: 1em; color: currentColor; }
</style>
