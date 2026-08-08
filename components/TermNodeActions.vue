<template>
  <div v-if="nodeId" class="term-node-actions mt-2 flex items-center justify-end gap-2 opacity-45 transition-opacity hover:opacity-100 focus-within:opacity-100" data-term-context-ignore>
    <TermProposalMarker
      v-if="reviewProposals.length"
      :proposals="reviewProposals"
      :highlighted-proposal-id="highlightedProposalId"
      @refresh="$emit('refresh')"
    />
    <UiActionMenu
      :options="options"
      :label="menuLabel"
      size="sm"
      @select="$emit('select', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermProposalSummary } from '~/types/term-activity'

const props = withDefaults(defineProps<{
  nodeId?: string
  proposals?: TermProposalSummary[]
  highlightedProposalId?: string
  options?: Array<{ key: string; label?: string; type?: string }>
  menuLabel?: string
}>(), {
  proposals: () => [],
  options: () => [{ key: 'edit', label: '修改内容' }],
  menuLabel: '内容操作',
})

defineEmits<{
  select: [key: string]
  refresh: []
}>()

const reviewProposals = computed(() => props.proposals.filter(item =>
  !['WITHDRAWN', 'ADOPTED', 'REJECTED'].includes(item.status)
  && item.units.some(unit =>
    unit.nodeId === props.nodeId
    || (unit.operation === 'INSERT'
      && (unit.afterPosition?.parentNodeId === props.nodeId
        || unit.afterPosition?.afterNodeId === props.nodeId)))))
</script>
