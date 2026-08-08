<template>
  <span
    class="flex"
    :class="wideOverlap ? '-space-x-2' : '-space-x-1.5'"
    :aria-label="ariaLabel || undefined"
    :aria-hidden="ariaLabel ? undefined : true"
  >
    <span
      v-for="contribution in visibleParticipants"
      :key="contribution.contributor.publicId"
      class="grid size-7 place-items-center overflow-hidden rounded-full bg-[var(--ui-success)] text-[.65rem] font-bold text-[var(--ui-surface)] ring-2 ring-[var(--ui-surface)]"
    >
      <img
        v-if="termAvatarUrl(contribution.contributor.avatar)"
        :src="termAvatarUrl(contribution.contributor.avatar)"
        class="size-full object-cover"
        alt=""
      />
      <span v-else>{{ contribution.contributor.name.slice(0, 1) }}</span>
    </span>
    <span
      v-if="remainingCount"
      class="grid size-7 place-items-center rounded-full bg-[var(--ui-canvas-muted)] text-[.6rem] font-bold text-[var(--ui-text-muted)] ring-2 ring-[var(--ui-surface)]"
    >
      +{{ remainingCount }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermContribution } from '~/types/term-activity'
import { termAvatarUrl, uniqueTermContributors } from '~/utils/term-contributors'

const props = withDefaults(defineProps<{
  contributions: TermContribution[]
  max?: number
  ariaLabel?: string
  wideOverlap?: boolean
}>(), {
  max: 3,
  ariaLabel: '',
  wideOverlap: false,
})

const participants = computed(() => uniqueTermContributors(props.contributions))
const visibleParticipants = computed(() => participants.value.slice(0, props.max))
const remainingCount = computed(() => Math.max(0, participants.value.length - visibleParticipants.value.length))
</script>
