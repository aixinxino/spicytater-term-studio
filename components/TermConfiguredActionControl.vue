<template>
  <UiLink
    v-if="kind === 'link'"
    :href="href"
    :variant="linkVariant"
    :disabled="disabled || loading"
    @click.prevent="emit('activate')"
  >
    {{ label }}
    <template #trailing>
      <component :is="configuredDemoIcon(icon || 'arrow-right')" :size="16" aria-hidden="true" />
    </template>
  </UiLink>
  <UiButton
    v-else
    :variant="buttonVariant"
    :block="block"
    :loading="loading"
    :disabled="disabled"
    @click="emit('activate')"
  >
    <template #icon v-if="!loading && icon">
      <component :is="configuredDemoIcon(icon)" :size="16" aria-hidden="true" />
    </template>
    {{ label }}
  </UiButton>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = withDefaults(defineProps<{
  kind: 'button' | 'link'
  label: string
  icon?: string
  href?: string
  buttonVariant?: 'primary' | 'danger'
  linkVariant?: 'inline' | 'subtle' | 'current' | 'external'
  block?: boolean
  loading?: boolean
  disabled?: boolean
}>(), {
  href: '#configured-action',
  buttonVariant: 'primary',
  linkVariant: 'inline',
  block: false,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{ activate: [] }>()
const kind = computed(() => props.kind)
</script>
