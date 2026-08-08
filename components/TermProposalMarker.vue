<template>
  <UiPopover
    v-model:show="open"
    placement="top-end"
    role="dialog"
    aria-label="修改建议与投票"
    :panel-class="panelClass"
  >
    <template #trigger>
      <TermProposalTrigger :proposals="proposals" :highlighted="hasFreshProposal" />
    </template>

    <div
      v-if="selected"
      :class="proposals.length > 1
        ? 'grid min-h-0 sm:grid-cols-[minmax(0,1fr)_11rem]'
        : ''"
    >
      <div class="min-w-0">
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 items-center gap-2.5">
            <span class="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--ui-action-soft)] text-xs font-bold text-[var(--ui-action)]">
              <img v-if="avatar(selected)" :src="avatar(selected)" class="size-full object-cover" alt="" />
              <span v-else>{{ selected.author.name.slice(0, 1) }}</span>
            </span>
            <div class="min-w-0">
              <strong class="block truncate text-sm">{{ selected.author.name }}</strong>
              <p class="mt-0.5 text-[11px] text-[var(--ui-text-muted)]">建议 v{{ selected.proposalRevision }} · 基于正文 v{{ selected.baseRevision }}</p>
            </div>
          </div>
          <UiBadge :tone="proposalTone(selected)">{{ proposalLabel(selected) }}</UiBadge>
        </div>

        <p class="mt-3 text-xs leading-5 text-[var(--ui-text-secondary)]">
          <strong>理由：</strong>{{ selected.reason }}
        </p>
        <p
          v-if="selected.auditStatus === 'REJECTED'"
          class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-danger-soft)] px-3 py-2 text-xs leading-5 text-[var(--ui-danger)]"
        >
          审核未通过：{{ selected.auditReason || '请调整内容后重新提交。' }}
        </p>
        <p
          v-else-if="selected.auditStatus === 'PENDING'"
          class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs leading-5 text-[var(--ui-action)]"
        >
          AI 正在进行安全审核，通过后才会进入社区投票。
        </p>
        <p
          v-else-if="selected.auditStatus === 'ERROR'"
          class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-danger-soft)] px-3 py-2 text-xs leading-5 text-[var(--ui-danger)]"
        >
          AI 审核暂时失败，请稍后重试或联系管理员处理。
        </p>

        <TermProposalCompactDiff v-if="selectedUnit" :unit="selectedUnit" />
        <TermProposalVotePanel
          v-if="selected.status === 'VOTING' && ['APPROVED', 'MANUAL_APPROVED'].includes(selected.auditStatus || 'APPROVED')"
          :proposal="selected"
          :block-reason="voteBlockReason"
          :voting="voting"
          :message="message"
          @vote="submitVote"
        />
        <UiButton
          v-if="selected.auditStatus === 'REJECTED'"
          class="mt-3"
          size="sm"
          @click="openRevision"
        >
          修改并重新提交
        </UiButton>
      </div>

      <aside
        v-if="proposals.length > 1"
        class="order-first mb-4 border-b border-[var(--ui-border)] bg-[color-mix(in_srgb,var(--ui-canvas-muted)_65%,transparent)] px-3 py-4 sm:order-none sm:mb-0 sm:border-b-0 sm:border-l"
        aria-label="建议记录"
      >
        <strong class="mb-3 block text-xs">建议记录</strong>
        <ol class="contribution-history-list">
          <li v-for="proposal in proposalHistory" :key="proposal.publicId">
            <button
              type="button"
              class="contribution-history-item"
              :class="{ 'contribution-history-item--active': selectedId === proposal.publicId }"
              @click="selectedId = proposal.publicId"
            >
              <span class="contribution-history-item__dot" />
              <strong>{{ proposal.author.name }}</strong>
              <small>{{ historyDate(proposal.createdAt) }} · 建议 v{{ proposal.proposalRevision }}</small>
              <span :class="selectedId === proposal.publicId ? 'text-[var(--ui-success)]' : ''">
                {{ proposalLabel(proposal) }}
              </span>
            </button>
          </li>
        </ol>
      </aside>
    </div>
  </UiPopover>

  <UiDialog
    :show="revisionOpen"
    title="修改建议并重新提交"
    description="修改后的内容会重新进入 AI 安全审核，通过前不会进入社区投票。"
    @update:show="revisionOpen = $event"
  >
    <div class="grid gap-4">
      <UiFormField label="修改理由">
        <UiInput v-model="revisionReason" />
      </UiFormField>
      <UiFormField v-if="selectedUnit?.operation !== 'ARCHIVE'" label="建议内容">
        <UiTextarea v-model="revisionText" :rows="7" />
      </UiFormField>
    </div>
    <template #footer>
      <UiButton variant="secondary" @click="revisionOpen = false">取消</UiButton>
      <UiButton :loading="revisionSaving" :disabled="revisionReason.trim().length < 4" @click="submitRevision">
        重新提交审核
      </UiButton>
    </template>
  </UiDialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermProposalStatus, TermProposalSummary } from '~/types/term-activity'
import { termAvatarUrl } from '~/utils/term-contributors'

const props = defineProps<{
  proposals: TermProposalSummary[]
  highlightedProposalId?: string
}>()
const emit = defineEmits<{ refresh: [] }>()
const api = useTermsApi()
const appMessage = useAppMessage()
const open = ref(false)
const revisionOpen = ref(false)
const revisionSaving = ref(false)
const revisionReason = ref('')
const revisionText = ref('')
const selectedId = ref(props.highlightedProposalId || props.proposals[0]?.publicId || '')
let auditRefreshTimer: ReturnType<typeof setInterval> | undefined
const selected = computed(() => props.proposals.find(item => item.publicId === selectedId.value) || props.proposals[0])
const proposalHistory = computed(() => [...props.proposals].sort((left, right) =>
  new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()))
const panelClass = computed(() => [
  props.proposals.length > 1
    ? 'w-[min(54rem,calc(100vw-1.25rem))]'
    : 'w-[min(46rem,calc(100vw-1.25rem))]',
  'max-h-[min(34rem,calc(100dvh-1.25rem))] overflow-y-auto overscroll-contain p-4',
].join(' '))
const {
  voteBlockReason,
  voting,
  message,
  submitVote,
} = useTermProposalVoting(selected, () => emit('refresh'))
const selectedUnit = computed(() => selected.value?.units[0])
const hasFreshProposal = computed(() => props.proposals.some(item => item.publicId === props.highlightedProposalId))

watch(() => props.highlightedProposalId, (value) => {
  if (value && props.proposals.some(item => item.publicId === value)) selectedId.value = value
})
watch(
  [open, () => selected.value?.auditStatus, selectedId],
  ([isOpen, auditStatus]) => {
    stopAuditRefresh()
    if (!isOpen || auditStatus !== 'PENDING') return
    emit('refresh')
    auditRefreshTimer = setInterval(() => emit('refresh'), 2500)
  },
)

function avatar(proposal: TermProposalSummary) {
  return termAvatarUrl(proposal.author.avatar)
}
function openRevision() {
  revisionReason.value = selected.value?.reason || ''
  revisionText.value = selectedUnit.value?.after?.text || ''
  revisionOpen.value = true
}
async function submitRevision() {
  if (!selected.value || !selectedUnit.value || revisionReason.value.trim().length < 4) return
  revisionSaving.value = true
  const unit = selectedUnit.value
  const after = unit.after || {}
  try {
    await api.reviseProposal(selected.value.publicId, {
      baseVersion: selected.value.baseRevision,
      reason: revisionReason.value.trim(),
      units: [{
        operation: unit.operation || 'UPDATE',
        nodeId: unit.nodeId,
        module: unit.module,
        nodeType: (after as Record<string, unknown>).nodeType,
        level: after.level,
        title: after.title,
        eyebrow: (after as Record<string, unknown>).eyebrow,
        beforeText: unit.before?.text || '',
        afterText: unit.operation === 'ARCHIVE' ? '' : revisionText.value.trim(),
        takeaway: after.takeaway,
        config: after.config,
        position: unit.afterPosition,
      }],
    })
    revisionOpen.value = false
    open.value = false
    appMessage.success('修改建议已重新提交审核')
    emit('refresh')
  } catch (error: unknown) {
    appMessage.error(termsApiErrorMessage(error, '重新提交失败，请检查正文是否已经更新。'))
  } finally {
    revisionSaving.value = false
  }
}
function historyDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}
function statusLabel(status: TermProposalStatus) {
  return ({
    VOTING: '投票中',
    DISCUSSING: '讨论中',
    ADMIN_REVIEW: '管理员复核中',
    NEEDS_ADJUSTMENT: '需调整',
    ADOPTED: '已进入正文',
    REJECTED: '未采用',
    WITHDRAWN: '已撤回',
  })[status]
}
function statusTone(status: TermProposalStatus) {
  return ({
    VOTING: 'warning',
    DISCUSSING: 'info',
    ADMIN_REVIEW: 'info',
    NEEDS_ADJUSTMENT: 'warning',
    ADOPTED: 'success',
    REJECTED: 'danger',
    WITHDRAWN: 'muted',
  })[status] as 'warning' | 'info' | 'success' | 'danger' | 'muted'
}
function proposalLabel(proposal: TermProposalSummary) {
  if (proposal.auditStatus === 'PENDING') return 'AI 审核中'
  if (proposal.auditStatus === 'REJECTED') return '审核未通过'
  if (proposal.auditStatus === 'ERROR') return '审核异常'
  return statusLabel(proposal.status)
}
function proposalTone(proposal: TermProposalSummary) {
  if (proposal.auditStatus === 'PENDING') return 'info'
  if (proposal.auditStatus === 'REJECTED' || proposal.auditStatus === 'ERROR') return 'danger'
  return statusTone(proposal.status)
}
function stopAuditRefresh() {
  if (auditRefreshTimer) clearInterval(auditRefreshTimer)
  auditRefreshTimer = undefined
}
onBeforeUnmount(stopAuditRefresh)
</script>
