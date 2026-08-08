<template>
  <div class="flex min-h-0 max-h-[min(30rem,calc(100vh-4rem))] flex-col overflow-hidden">
    <div v-if="pending" class="grid min-h-48 gap-3 py-2" aria-label="正在加载讨论">
      <UiSkeleton width="38%" height="14px" />
      <UiSkeleton height="54px" />
      <UiSkeleton width="28%" height="14px" />
      <UiSkeleton height="64px" />
      <UiSkeleton width="92px" height="34px" />
    </div>
    <div v-else-if="question" class="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div class="shrink-0 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] px-3 py-2">
        <span class="flex items-center gap-1.5 text-xs font-semibold text-[var(--ui-action)]">
          <MessageCircleQuestion :size="14" aria-hidden="true" />问题
        </span>
        <p class="mt-1 line-clamp-3 text-sm font-semibold leading-6">{{ question.content }}</p>
        <div v-if="!questionIsApproved" class="mt-1 flex items-center gap-2">
          <UiBadge :tone="question.auditStatus === 'PENDING' ? 'info' : 'danger'" size="sm">
            {{ question.auditStatus === 'PENDING' ? '审核中' : '未通过' }}
          </UiBadge>
          <small v-if="question.auditReason" class="text-xs text-[var(--ui-text-muted)]">{{ question.auditReason }}</small>
        </div>
      </div>

      <div class="mt-1 flex shrink-0 items-center gap-1">
        <UiButton
          v-if="questionIsApproved && question.status !== 'RESOLVED' && canChooseBest"
          size="sm"
          variant="ghost"
          @click="resolveWithoutBest"
        ><template #icon><BadgeCheck :size="14" /></template>标记问题已解决</UiButton>
        <UiButton v-if="questionIsApproved" size="sm" variant="ghost" @click="startReport('question', questionId, question.author?.name || '提问者', question.content)">
          <template #icon><Flag :size="14" /></template>举报问题
        </UiButton>
      </div>

      <div
        v-if="question.answers.length"
        ref="answerViewport"
        class="mt-1 min-h-0 max-h-56 flex-1 overflow-y-auto overscroll-contain"
        @wheel.stop
        @touchmove.stop
      >
        <article
          v-for="answer in visibleAnswers"
          :key="answer.publicId"
          class="border-b border-[var(--ui-border)] px-1 py-2 last:border-b-0"
          :class="[
            answer.parentAnswerId ? 'ms-5 rounded-md bg-[var(--ui-surface-muted)] px-2' : '',
            actionTarget?.id === answer.publicId ? 'rounded-lg bg-[var(--ui-action-soft)]' : '',
          ]"
        >
          <CommunityCommentContent
            compact
            :comment="commentAnswer(answer)"
            :is-author="false"
            :active-action="actionTarget?.id === answer.publicId ? actionTarget.mode : ''"
            :interactive="answer.auditStatus === 'APPROVED' || answer.auditStatus === 'MANUAL_APPROVED'"
            @like="like(answer)"
            @reply="startReply(answer)"
            @report="startReport('answer', answer.publicId, answer.author?.name || '匿名用户', answer.content)"
          >
            <template #identity>
              <UiBadge v-if="answer.isBest" tone="success" size="sm">最佳答案</UiBadge>
            </template>
            <template #actions>
              <UiIconButton
                v-if="canChooseBest && !answer.isBest && !answer.parentAnswerId"
                size="sm"
                label="选为最佳"
                @click="chooseBest(answer.publicId)"
              >
                <BadgeCheck :size="14" />
              </UiIconButton>
              <UiIconButton
                v-if="answer.isBest"
                size="sm"
                label="整理进正文"
                @click="$emit('convert', answer.content, question.nodeId)"
              >
                <FilePenLine :size="14" />
              </UiIconButton>
            </template>
          </CommunityCommentContent>
        </article>
        <div v-if="remainingAnswerCount" ref="loadSentinel" class="h-px w-full" aria-hidden="true"></div>
      </div>
      <TermAnswerActionComposer
        v-if="actionTarget"
        v-model="actionText"
        :mode="actionTarget.mode"
        :target-name="actionTarget.targetName"
        :excerpt="actionTarget.excerpt"
        :loading="actionSaving"
        @cancel="closeAction"
        @submit="submitAction"
      />
      <UiFormField
        v-else-if="questionIsApproved && question.status !== 'RESOLVED'"
        class="mt-2 shrink-0"
        label="直接回答"
        :error="message"
      >
        <UiTextarea
          v-model="answerText"
          :rows="2"
          :maxlength="2000"
          :max-height="120"
          placeholder="先回答他卡住的地方…"
        />
      </UiFormField>
      <div v-if="!actionTarget" class="mt-2 flex shrink-0 justify-end gap-2">
        <UiButton size="sm" variant="ghost" @click="$emit('cancel')">取消</UiButton>
        <UiButton v-if="questionIsApproved && question.status !== 'RESOLVED'" size="sm" :disabled="answerText.trim().length < 2" :loading="submitting" @click="answer">
          <template #icon><Send :size="14" /></template>发布
        </UiButton>
      </div>
    </div>
    <p v-else class="py-4 text-center text-xs text-[var(--ui-text-muted)]">问题暂时无法读取。</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BadgeCheck from 'lucide-vue-next/dist/esm/icons/badge-check.js'
import FilePenLine from 'lucide-vue-next/dist/esm/icons/file-pen-line.js'
import Flag from 'lucide-vue-next/dist/esm/icons/flag.js'
import MessageCircleQuestion from 'lucide-vue-next/dist/esm/icons/message-circle-question-mark.js'
import Send from 'lucide-vue-next/dist/esm/icons/send.js'
import type { TermQuestionAnswer } from '~/types/term-activity'

const props = defineProps<{ questionId: string; compact?: boolean }>()
const emit = defineEmits<{
  convert: [content: string, nodeId: string]
  changed: []
  cancel: []
}>()
const api = useTermsApi()
const questionDetails = useTermQuestionDetails()
const { currentUser } = api
const answerText = ref('')
const submitting = ref(false)
const message = ref('')
interface ActionTarget {
  mode: 'reply' | 'report'
  type: 'question' | 'answer'
  id: string
  targetName: string
  excerpt: string
}
const actionTarget = ref<ActionTarget | null>(null)
const actionText = ref('')
const actionSaving = ref(false)
const answerPageSize = 3
const visibleAnswerCount = ref(answerPageSize)
const answerViewport = ref<HTMLElement>()
const loadSentinel = ref<HTMLElement>()
let answerObserver: IntersectionObserver | null = null
const pending = ref(true)
const question = computed(() => questionDetails.cache.value[props.questionId])
const questionIsApproved = computed(() => question.value?.auditStatus === 'APPROVED' || question.value?.auditStatus === 'MANUAL_APPROVED')
const answerById = computed(() => new Map((question.value?.answers || []).map(answer => [answer.publicId, answer])))
const replyCountById = computed(() => {
  const counts = new Map<string, number>()
  for (const answer of question.value?.answers || []) {
    if (!answer.parentAnswerId) continue
    counts.set(answer.parentAnswerId, (counts.get(answer.parentAnswerId) || 0) + 1)
  }
  return counts
})
const orderedAnswers = computed(() => orderAnswerTree(question.value?.answers || []))
const visibleAnswers = computed(() => orderedAnswers.value.slice(0, visibleAnswerCount.value))
const remainingAnswerCount = computed(() => Math.max(0, (question.value?.answers.length || 0) - visibleAnswerCount.value))
const canChooseBest = computed(() => Boolean(
  question.value?.author?.publicId && question.value.author.publicId === currentUser.value?.id,
))
async function loadQuestion(force = false) {
  if (!force && question.value) {
    pending.value = false
    return
  }
  pending.value = true
  try {
    if (force) await questionDetails.refresh(props.questionId)
    else await questionDetails.prefetch(props.questionId)
  } finally {
    pending.value = false
  }
}
watch(() => props.questionId, () => {
  visibleAnswerCount.value = answerPageSize
  closeAction()
  void loadQuestion()
}, { immediate: true })
watch([remainingAnswerCount, pending], () => nextTick(observeAnswerSentinel), { immediate: true, flush: 'post' })
function rankAnswers(answers: TermQuestionAnswer[]) {
  return [...answers].sort((left, right) =>
    Number(right.isBest) - Number(left.isBest)
    || right.likeCount - left.likeCount
    || left.publicId.localeCompare(right.publicId),
  )
}
function orderAnswerTree(answers: TermQuestionAnswer[]) {
  const ids = new Set(answers.map(answer => answer.publicId))
  const children = new Map<string, TermQuestionAnswer[]>()
  const roots: TermQuestionAnswer[] = []
  for (const answer of answers) {
    if (answer.parentAnswerId && ids.has(answer.parentAnswerId)) {
      children.set(answer.parentAnswerId, [...(children.get(answer.parentAnswerId) || []), answer])
    } else roots.push(answer)
  }
  const ordered: TermQuestionAnswer[] = []
  const visited = new Set<string>()
  const visit = (answer: TermQuestionAnswer) => {
    if (visited.has(answer.publicId)) return
    visited.add(answer.publicId)
    ordered.push(answer)
    const replies = [...(children.get(answer.publicId) || [])]
      .sort((left, right) => String(left.createdAt || '').localeCompare(String(right.createdAt || '')))
    replies.forEach(visit)
  }
  rankAnswers(roots).forEach(visit)
  return ordered
}
function commentAnswer(answer: TermQuestionAnswer) {
  const parent = answer.parentAnswerId ? answerById.value.get(answer.parentAnswerId) : undefined
  return {
    id: answer.publicId,
    content: answer.content,
    likeCount: answer.likeCount,
    hasLiked: Boolean(answer.hasLiked),
    replyCount: replyCountById.value.get(answer.publicId) || 0,
    replyToUsername: parent?.author?.name,
    user: {
      id: answer.author?.publicId,
      username: answer.author?.name || '匿名用户',
      avatar: answer.author?.avatar,
      roles: [],
    },
    referencePosts: {},
    auditStatus: answer.auditStatus,
    auditReason: answer.auditReason,
  }
}
function observeAnswerSentinel() {
  answerObserver?.disconnect()
  if (!import.meta.client || typeof IntersectionObserver === 'undefined') return
  if (!remainingAnswerCount.value || !answerViewport.value || !loadSentinel.value) return
  answerObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    visibleAnswerCount.value += answerPageSize
    nextTick(observeAnswerSentinel)
  }, { root: answerViewport.value, rootMargin: '72px 0px' })
  answerObserver.observe(loadSentinel.value)
}
onBeforeUnmount(() => answerObserver?.disconnect())
onMounted(() => nextTick(observeAnswerSentinel))

async function answer() {
  submitting.value = true
  message.value = ''
  try {
    const created = await api.answerQuestion(props.questionId, answerText.value)
    answerText.value = ''
    if (question.value && !question.value.answers.some(item => item.publicId === created.publicId)) {
      question.value.answers.push(created)
    }
    emit('changed')
  } catch (error: unknown) {
    message.value = termsApiErrorMessage(error, '回答发布失败，请稍后重试。')
  } finally {
    submitting.value = false
  }
}
async function chooseBest(answerId: string) {
  await runAndRefresh(() => api.chooseBestAnswer(props.questionId, answerId), '暂时无法选择最佳答案。')
}
async function resolveWithoutBest() {
  await runAndRefresh(() => api.resolveQuestion(props.questionId), '暂时无法标记为已解决。')
}
async function like(answer: TermQuestionAnswer) {
  try {
    const result = await api.likeAnswer(answer.publicId)
    answer.likeCount = result.count
    answer.hasLiked = result.active
  } catch (error: unknown) {
    message.value = termsApiErrorMessage(error, '暂时无法点赞。')
  }
}
async function runAndRefresh(action: () => Promise<unknown>, fallback: string) {
  try {
    await action()
    await loadQuestion(true)
    emit('changed')
  } catch (error: unknown) {
    message.value = termsApiErrorMessage(error, fallback)
  }
}
function startReply(answer: TermQuestionAnswer) {
  actionTarget.value = {
    mode: 'reply',
    type: 'answer',
    id: answer.publicId,
    targetName: answer.author?.name || '匿名用户',
    excerpt: answer.content,
  }
  actionText.value = ''
}
function startReport(type: 'question' | 'answer', id: string, targetName: string, excerpt: string) {
  actionTarget.value = { mode: 'report', type, id, targetName, excerpt }
  actionText.value = ''
}
function closeAction() {
  actionTarget.value = null
  actionText.value = ''
}
async function submitAction() {
  if (!actionTarget.value) return
  actionSaving.value = true
  message.value = ''
  try {
    const target = actionTarget.value
    if (target.mode === 'reply') {
      const created = await api.replyAnswer(target.id, actionText.value.trim())
      closeAction()
      if (question.value && !question.value.answers.some(item => item.publicId === created.publicId)) {
        question.value.answers.push(created)
      }
      emit('changed')
    } else {
      if (target.type === 'question') await api.reportQuestion(target.id, '内容不当', actionText.value.trim())
      else await api.reportAnswer(target.id, '内容不当', actionText.value.trim())
      closeAction()
    }
  } catch (error: unknown) {
    message.value = termsApiErrorMessage(error, actionTarget.value?.mode === 'reply' ? '回复发布失败。' : '举报提交失败。')
  } finally {
    actionSaving.value = false
  }
}
</script>
