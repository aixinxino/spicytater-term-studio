<template>
  <div
    class="contribution-highlight"
    :class="{
      'contribution-highlight--attributed': contributions.length,
      'contribution-highlight--faded': !highlighted,
      'contribution-highlight--plain': !contributions.length,
      'contribution-highlight--transparent': transparent,
    }"
  >
    <slot />
    <ContributionHistoryPopover v-if="contributions.length" :contributions="contributions" />
  </div>
</template>

<script setup lang="ts">
import type { TermContribution } from '~/types/term-activity'

withDefaults(defineProps<{ contributions?: TermContribution[]; highlighted?: boolean; transparent?: boolean }>(), {
  contributions: () => [],
  highlighted: false,
  transparent: false,
})
</script>
