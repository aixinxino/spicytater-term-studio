<template>
  <UiPopover
    trigger="hover"
    placement="top-end"
    tone="raw"
    role="dialog"
    aria-label="已采用的修改历史"
    :open-delay="80"
    :close-delay="120"
  >
    <template #trigger>
      <button
        type="button"
        class="contribution-highlight__marker"
        :aria-label="`查看 ${participantCount} 位贡献者的修改历史`"
      >
        <ContributionParticipantStack :contributions="contributions" />
      </button>
    </template>
    <ContributionFloatingCard :contributions="contributions" />
  </UiPopover>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermContribution } from '~/types/term-activity'
import { uniqueTermContributors } from '~/utils/term-contributors'

const props = defineProps<{ contributions: TermContribution[] }>()
const participants = computed(() => uniqueTermContributors(props.contributions))
const participantCount = computed(() => participants.value.length)
</script>
