<template>
  <section
    v-if="text"
    id="key-takeaway"
    class="my-8 scroll-mt-24"
    aria-labelledby="key-takeaway-title"
  >
    <div class="mb-4">
      <div>
        <h2 id="key-takeaway-title" class="flex items-baseline gap-2 text-2xl font-bold">
          <span class="shrink-0 text-[.72em] font-semibold tabular-nums text-[var(--ui-action)]">{{ sectionNumber }}</span>
          <span>{{ title || '先记住这一句话' }}</span>
        </h2>
      </div>
    </div>
    <ContributionHighlight :contributions="contributions" :highlighted="hasActiveHighlight">
      <div class="rounded-2xl bg-[var(--ui-action-soft)] px-5 py-5 font-semibold leading-7">
        {{ text }}
      </div>
    </ContributionHighlight>
    <TermNodeActions
      :node-id="nodeId"
      :proposals="proposals"
      :highlighted-proposal-id="highlightedProposalId"
      :options="[{ key: 'edit', label: '修改重点提示' }]"
      menu-label="重点提示操作"
      @select="editing = true"
      @refresh="$emit('proposalChanged')"
    />
    <UiDialog
      :show="editing && Boolean(nodeId)"
      title="修改重点提示"
      description="提交后进入社区评议，不会立即覆盖当前内容。"
      max-width="780px"
      @update:show="editing = $event"
    >
      <TermInlineEditCard
        v-if="nodeId"
        :term-slug="termSlug"
        :base-version="baseVersion"
        :node-id="nodeId"
        module="KEY_TAKEAWAY"
        :original-title="title || '先记住这一句话'"
        :original-text="text"
        :excerpt="text"
        @created="handleCreated"
      />
    </UiDialog>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermContribution, TermProposalSummary } from '~/types/term-activity'

const props = defineProps<{
  sectionNumber?: string
  termSlug: string
  baseVersion: number
  nodeId?: string
  title?: string
  text?: string
  contributions?: TermContribution[]
  proposals?: TermProposalSummary[]
  highlightedProposalId?: string
}>()
const emit = defineEmits<{ proposalCreated: [publicId: string]; proposalChanged: [] }>()
const editing = ref(false)
const hasActiveHighlight = computed(() => Boolean(
  props.contributions?.some(item => new Date(item.highlightUntil).getTime() > Date.now()),
))
function handleCreated(publicId: string) {
  editing.value = false
  emit('proposalCreated', publicId)
}
</script>
