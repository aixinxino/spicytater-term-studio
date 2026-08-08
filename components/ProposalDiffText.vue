<template>
  <p class="mt-2 whitespace-pre-wrap break-words text-sm leading-7">
    <template v-for="(part, index) in visibleParts" :key="index">
      <span
        v-if="part.changed"
        class="rounded-sm px-0.5 py-0.5"
        :class="side === 'before'
          ? 'bg-[var(--ui-danger-soft)] text-[var(--ui-danger)] line-through decoration-2'
          : 'bg-[var(--ui-success-soft)] font-medium text-[var(--ui-success)]'"
      >{{ part.value }}</span>
      <span v-else :class="side === 'before' ? 'text-[var(--ui-text-muted)]' : 'text-[var(--ui-text)]'">{{ part.value }}</span>
    </template>
  </p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { diffWordsWithSpace } from 'diff'

const props = defineProps<{
  beforeText: string
  afterText: string
  side: 'before' | 'after'
}>()

const visibleParts = computed(() => {
  const before = props.beforeText || ''
  const after = props.afterText || ''
  const parts = diffWordsWithSpace(before, after, { timeout: 60 }) || [
    { value: before, removed: true },
    { value: after, added: true },
  ]
  return parts.flatMap((part) => {
    if (props.side === 'before' && part.added) return []
    if (props.side === 'after' && part.removed) return []
    return [{
      value: part.value,
      changed: props.side === 'before' ? Boolean(part.removed) : Boolean(part.added),
    }]
  })
})
</script>
