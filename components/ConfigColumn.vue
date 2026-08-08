<template>
  <div class="rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] p-3">
    <p class="mb-2 text-xs font-semibold" :class="tone === 'success' ? 'text-[var(--ui-success)]' : 'text-[var(--ui-text-muted)]'">{{ label }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; tone?: 'success' }>()
</script>
