<template>
  <component
    :is="to ? RouterLink : tag"
    :to="to || undefined"
    :type="isNativeButton ? type : undefined"
    :disabled="isNativeButton ? blocked : undefined"
    :aria-disabled="!isNativeButton && blocked ? 'true' : undefined"
    :aria-busy="loading || undefined"
    :tabindex="!isNativeButton && blocked ? -1 : undefined"
    :class="classes"
    @click="guardBlockedAction"
  >
    <span v-if="loading" class="ui-button__spinner" aria-hidden="true"></span>
    <span v-if="$slots.icon" class="ui-button__icon"><slot name="icon" /></span>
    <span><slot /></span>
    <span v-if="$slots.trailing" class="ui-button__icon"><slot name="trailing" /></span>
  </component>
</template>
<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
const props = defineProps({
  tag: { type: String, default: 'button' },
  type: { type: String, default: 'button' },
  to: { type: [String, Object], default: '' },
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md', validator: value => ['sm', 'md', 'lg', 'small', 'default', 'large'].includes(value) },
  disabled: Boolean,
  loading: Boolean,
  block: Boolean,
})
const normalizedSize = computed(() => ({ small: 'sm', default: 'md', large: 'lg' })[props.size] || props.size)
const blocked = computed(() => props.disabled || props.loading)
const isNativeButton = computed(() => !props.to && props.tag === 'button')
const classes = computed(() => ['ui-button', `ui-button--${props.variant}`, `ui-button--${normalizedSize.value}`, { 'ui-button--block': props.block, 'ui-button--loading': props.loading, 'ui-button--disabled': blocked.value }])
function guardBlockedAction(event) {
  if (!blocked.value) return
  event.preventDefault()
  event.stopImmediatePropagation?.()
}
</script>
