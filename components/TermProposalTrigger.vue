<template>
  <button
    type="button"
    class="flex h-8 items-center rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] pl-1 pr-2 shadow-sm transition hover:border-[var(--ui-action)] hover:shadow-[var(--ui-shadow-hover)]"
    :class="highlighted ? 'ring-2 ring-[var(--ui-success-soft)]' : ''"
    :aria-label="`${proposals.length} 条修改建议，点击查看版本和投票`"
  >
    <span class="flex -space-x-2">
      <span
        v-for="proposal in proposals.slice(0, 3)"
        :key="proposal.publicId"
        class="grid size-7 place-items-center overflow-hidden rounded-full border-2 border-[var(--ui-surface)] bg-[var(--ui-action-soft)] text-[10px] font-bold text-[var(--ui-action)]"
      >
        <img v-if="avatar(proposal)" :src="avatar(proposal)" class="size-full object-cover" alt="" />
        <span v-else>{{ proposal.author.name.slice(0, 1) }}</span>
      </span>
    </span>
    <span class="ml-2 text-xs font-semibold text-[var(--ui-text-secondary)]">
      {{ proposals.length }} 条建议
    </span>
    <span v-if="highlighted" class="ml-1.5 size-2 rounded-full bg-[var(--ui-success)]" aria-label="刚刚提交"></span>
  </button>
</template>

<script setup lang="ts">
import type { TermProposalSummary } from '~/types/term-activity'

defineProps<{
  proposals: TermProposalSummary[]
  highlighted?: boolean
}>()

function avatar(proposal: TermProposalSummary) {
  const source = String(proposal.author.avatar || '').trim()
  if (!source || /^(?:https?:|data:|blob:)/i.test(source)) return source
  return source.startsWith('/') ? source : `/${source}`
}
</script>
