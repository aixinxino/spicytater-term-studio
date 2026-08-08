<template>
  <section class="contribution-floating-card grid h-[min(25rem,calc(100vh-1.5rem))] w-[min(44rem,calc(100vw-2rem))] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[var(--ui-radius-card)] bg-[var(--ui-surface)] text-left text-[var(--ui-text)]">
    <header class="flex items-center justify-between gap-4 border-b border-[var(--ui-border)] px-4 py-3">
      <div class="flex min-w-0 items-center gap-3">
        <ContributionParticipantStack
          :contributions="contributions"
          :max="5"
          wide-overlap
          aria-label="参与贡献的用户"
        />
        <span class="min-w-0">
          <strong class="block truncate text-sm">{{ participantLabel }}</strong>
          <small class="block text-xs text-[var(--ui-text-muted)]">{{ versions.length }} 个已采用版本</small>
        </span>
      </div>
      <span class="shrink-0 rounded-full bg-[var(--ui-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--ui-success)]">
        {{ selectedBadgeLabel }}
      </span>
    </header>

    <div class="grid min-h-0 grid-cols-[minmax(0,1fr)_11rem] max-sm:grid-cols-1 max-sm:grid-rows-[minmax(0,1fr)_7rem]">
      <article class="min-h-0 overflow-y-auto overscroll-contain p-4">
        <div class="mb-4 flex flex-wrap items-center gap-2">
          <strong>{{ selected.contributor.name }}</strong>
          <span class="text-xs text-[var(--ui-text-muted)]">{{ formatDate(selected.createdAt) }}</span>
          <span class="rounded-full bg-[var(--ui-canvas-muted)] px-2 py-0.5 text-xs">正文第 {{ selected.revision }} 版</span>
        </div>
        <div class="mb-4 grid overflow-hidden rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] md:grid-cols-2 md:divide-x md:divide-[var(--ui-border)]">
          <div class="min-w-0 bg-[color-mix(in_srgb,var(--ui-danger)_2%,var(--ui-surface))] p-3">
            <small class="block font-semibold text-[var(--ui-danger)]">修改前</small>
            <ProposalDiffText
              v-if="selected.beforeText"
              :before-text="selected.beforeText"
              :after-text="selected.afterText || selected.summary"
              side="before"
            />
            <p v-else class="mt-2 text-sm text-[var(--ui-text-muted)]">—</p>
          </div>
          <div class="min-w-0 border-t border-[var(--ui-border)] bg-[color-mix(in_srgb,var(--ui-success)_2%,var(--ui-surface))] p-3 md:border-t-0">
            <small class="block font-semibold text-[var(--ui-success)]">修改后</small>
            <ProposalDiffText
              :before-text="selected.beforeText || ''"
              :after-text="selected.afterText || selected.summary"
              side="after"
            />
          </div>
        </div>
        <ProposalConfigDiff :before="selected.beforeConfig" :after="selected.afterConfig" />
        <div v-if="selected.reason" class="mb-4 rounded-[var(--ui-radius-control)] border border-[color-mix(in_srgb,var(--ui-action)_22%,var(--ui-border))] bg-[var(--ui-action-soft)] p-3">
          <small class="mb-1 block font-semibold text-[var(--ui-action)]">修改理由</small>
          <p class="text-sm leading-6">{{ selected.reason }}</p>
        </div>
        <div class="rounded-[var(--ui-radius-control)] bg-[var(--ui-canvas-muted)] p-3">
          <strong class="text-xs">这个版本值得推荐吗？</strong>
          <div class="mt-2 flex flex-wrap gap-2">
            <UiButton size="sm" :disabled="Boolean(voteBlockReason)" :loading="voting === 'APPROVE'" @click="submitRecommendationVote('APPROVE')">推荐 {{ selected.votes?.approve || 0 }}</UiButton>
            <UiButton size="sm" variant="secondary" :disabled="Boolean(voteBlockReason)" :loading="voting === 'ADJUST'" @click="submitRecommendationVote('ADJUST')">需调整 {{ selected.votes?.adjust || 0 }}</UiButton>
            <UiButton size="sm" variant="secondary" :disabled="Boolean(voteBlockReason)" :loading="voting === 'REJECT'" @click="submitRecommendationVote('REJECT')">不推荐 {{ selected.votes?.reject || 0 }}</UiButton>
            <UiButton v-if="currentUser && !isOwnContribution" size="sm" variant="ghost" :disabled="Boolean(voting)" @click="withdrawRecommendationVote">撤回</UiButton>
          </div>
          <p v-if="voteBlockReason" class="mt-2 text-[11px] leading-4 text-[var(--ui-warning)]">{{ voteBlockReason }}</p>
          <p v-else-if="voteMessage" class="mt-2 text-[11px] text-[var(--ui-success)]">{{ voteMessage }}</p>
        </div>
      </article>

      <aside class="min-h-0 overflow-y-auto overscroll-contain border-l border-[var(--ui-border)] bg-[color-mix(in_srgb,var(--ui-canvas-muted)_65%,transparent)] px-3 py-4 max-sm:border-l-0 max-sm:border-t" aria-label="修改历史">
        <strong class="mb-3 block text-xs">修改历史</strong>
        <ol class="contribution-history-list">
          <li v-for="version in versions" :key="version.publicId">
            <button
              type="button"
              class="contribution-history-item"
              :class="{ 'contribution-history-item--active': selected.publicId === version.publicId }"
              @click="selectVersion(version.publicId)"
            >
              <span class="contribution-history-item__dot" />
              <strong>{{ shortDate(version.createdAt) }}</strong>
              <small>第 {{ version.revision }} 版 · {{ version.contributor.name }}</small>
              <span v-if="preferred.item.publicId === version.publicId" class="text-[var(--ui-success)]">
                {{ preferredTimelineLabel }}
              </span>
            </button>
          </li>
        </ol>
      </aside>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermContribution } from '~/types/term-activity'
import { preferredContribution } from '~/utils/contribution-ranking'
import { uniqueTermContributors } from '~/utils/term-contributors'

const props = defineProps<{ contributions: TermContribution[] }>()
const voteOverrides = reactive<Record<string, { approve: number; adjust: number; reject: number }>>({})
const versions = computed(() => props.contributions
  .map(item => ({ ...item, votes: voteOverrides[item.publicId] || item.votes }))
  .sort((a, b) =>
    b.revision - a.revision || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
const preferred = computed(() => preferredContribution(versions.value))
const selectedId = ref('')
const selected = computed(() => versions.value.find(item => item.publicId === selectedId.value) || versions.value[0]!)
const currentVersion = computed(() => versions.value[0])
let previousPreferredId = ''
const api = useTermsApi()
const { currentUser } = api
const route = useRoute()
const voting = ref('')
const voteMessage = ref('')
const isOwnContribution = computed(() => Boolean(
  currentUser.value?.id && selected.value.contributor.publicId === currentUser.value.id,
))
const voteBlockReason = computed(() => {
  if (!currentUser.value) return '登录后才能参与版本推荐。'
  if (isOwnContribution.value) return '不能推荐自己提交的版本。'
  if (currentUser.value.emailVerified === false) return '验证邮箱后才能参与版本推荐。'
  return ''
})
const selectedBadgeLabel = computed(() => {
  if (selected.value.publicId === preferred.value.item.publicId && preferred.value.hasConsensus) {
    return selected.value.publicId === currentVersion.value?.publicId ? '最新推荐' : '社区推荐'
  }
  if (selected.value.publicId === currentVersion.value?.publicId) return '当前版本'
  return '历史版本'
})
const preferredTimelineLabel = computed(() => {
  if (!preferred.value.hasConsensus) return '当前'
  return preferred.value.item.publicId === currentVersion.value?.publicId ? '最新推荐' : '社区推荐'
})
const participants = computed(() => uniqueTermContributors(versions.value))
const participantLabel = computed(() => participants.value.length > 1
  ? `${participants.value.length} 人共同完善`
  : `${participants.value[0]?.contributor.name || '社区用户'} 完善`)
watch(preferred, value => {
  const nextPreferredId = value.item.publicId
  if (!selectedId.value || selectedId.value === previousPreferredId) {
    selectedId.value = nextPreferredId
  }
  previousPreferredId = nextPreferredId
}, { immediate: true })
function selectVersion(publicId: string) {
  selectedId.value = publicId
}
async function submitRecommendationVote(choice: string) {
  if (voteBlockReason.value || voting.value) return
  voting.value = choice
  voteMessage.value = ''
  try {
    const result = await api.vote(selected.value.proposalId, choice)
    voteOverrides[selected.value.publicId] = result.votes
    await refreshNuxtData(`term-page-${String(route.params.slug)}`)
    voteMessage.value = result.effective ? '你的表态已计入推荐结果。' : '表态已记录，复核期间暂不计入有效票。'
  } catch (error: unknown) {
    voteMessage.value = termsApiErrorMessage(error, '暂时无法提交表态。')
  } finally {
    voting.value = ''
  }
}
async function withdrawRecommendationVote() {
  if (voting.value) return
  voting.value = 'WITHDRAW'
  voteMessage.value = ''
  try {
    const result = await api.deleteVote(selected.value.proposalId)
    voteOverrides[selected.value.publicId] = result.votes
    await refreshNuxtData(`term-page-${String(route.params.slug)}`)
    voteMessage.value = result.removed ? '你的表态已撤回。' : '当前没有可撤回的表态。'
  } catch (error: unknown) {
    voteMessage.value = termsApiErrorMessage(error, '撤回失败，请稍后重试。')
  } finally {
    voting.value = ''
  }
}
function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(new Date(value))
}
function shortDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(new Date(value))
}
</script>
