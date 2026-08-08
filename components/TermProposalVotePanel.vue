<template>
  <div class="mt-3">
    <div v-if="showSummary" class="flex items-center justify-between gap-2">
      <strong class="text-xs">为 v{{ proposal.proposalRevision }} 投票</strong>
      <span class="text-[11px] text-[var(--ui-text-muted)]">{{ totalVotes }} 票</span>
    </div>
    <div class="flex flex-wrap gap-2" :class="showSummary ? 'mt-2' : ''">
      <UiButton size="sm" :disabled="Boolean(blockReason)" :loading="voting === 'APPROVE'" @click="$emit('vote', 'APPROVE')">赞成 {{ proposal.votes.approve }}</UiButton>
      <UiButton size="sm" variant="secondary" :disabled="Boolean(blockReason)" :loading="voting === 'ADJUST'" @click="$emit('vote', 'ADJUST')">{{ adjustLabel }} {{ proposal.votes.adjust }}</UiButton>
      <UiButton size="sm" variant="secondary" :disabled="Boolean(blockReason)" :loading="voting === 'REJECT'" @click="$emit('vote', 'REJECT')">{{ rejectLabel }} {{ proposal.votes.reject }}</UiButton>
      <slot />
    </div>
    <p v-if="blockReason" class="mt-2 text-[11px] leading-4 text-[var(--ui-warning)]">{{ blockReason }}</p>
    <p v-else-if="message" class="mt-2 text-[11px] text-[var(--ui-success)]">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermProposalSummary } from '~/types/term-activity'

const props = withDefaults(defineProps<{
  proposal: TermProposalSummary
  blockReason?: string
  voting?: string
  message?: string
  showSummary?: boolean
  adjustLabel?: string
  rejectLabel?: string
}>(), {
  blockReason: '',
  voting: '',
  message: '',
  showSummary: true,
  adjustLabel: '调整',
  rejectLabel: '反对',
})
defineEmits<{ vote: [choice: 'APPROVE' | 'ADJUST' | 'REJECT'] }>()
const totalVotes = computed(() =>
  (props.proposal.votes?.approve || 0)
  + (props.proposal.votes?.adjust || 0)
  + (props.proposal.votes?.reject || 0))
</script>
