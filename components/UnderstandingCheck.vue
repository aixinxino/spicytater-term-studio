<template>
  <section id="understanding-check" class="my-10 scroll-mt-24" aria-labelledby="quiz-title">
    <h2 id="quiz-title" class="flex items-baseline gap-2 text-2xl font-bold">
      <span class="shrink-0 text-[.72em] font-semibold tabular-nums text-[var(--ui-action)]">{{ sectionNumber }}</span>
      <span>不用背，看看你能不能判断</span>
    </h2>
    <p class="mt-2 text-sm text-[var(--ui-text-muted)]">选择答案后自动进入下一题，完成最后一题后自动查看结果。</p>

    <div class="mt-5 rounded-2xl bg-[var(--ui-action-soft)] px-4 py-2">
      <UiStepper
        class="mx-auto !mb-0 max-w-4xl"
        variant="progress"
        :aria-label="`理解测试题目导航，已完成 ${answeredCount} / ${quiz.length}`"
        :steps="questionSteps"
        :active-index="activeQuestionIndex"
        :done-keys="answeredQuestionKeys"
        :invalid-keys="incorrectQuestionKeys"
        :infer-done-from-active="false"
        :disabled="submitting"
        @update:active-index="navigateQuestion"
      />
    </div>

    <p
      v-if="submitted && incorrectQuestionKeys.length"
      class="mt-3 text-center text-xs text-[var(--ui-text-muted)]"
    >
      已自动定位到第一道错题，可点击红色题号回看。
    </p>

    <div ref="questionCard" class="mt-6 scroll-mt-28">
      <ContributionHighlight
        v-if="activeQuestion"
        :key="activeQuestion.nodeId"
        :contributions="contributionsFor(activeQuestion.nodeId)"
        :highlighted="hasActiveHighlight(activeQuestion.nodeId)"
      >
        <UiSurface compact>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <span class="rounded-full bg-[var(--ui-action-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ui-action)]">单选题</span>
              <span class="text-xs tabular-nums text-[var(--ui-text-muted)]">
                {{ activeQuestionIndex + 1 }} / {{ quiz.length }}
              </span>
            </div>
            <span v-if="hasAnswer(activeQuestionIndex)" class="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--ui-success)]">
              <CircleCheck :size="15" aria-hidden="true" />
              已选择
            </span>
          </div>
          <div class="mx-auto mt-4 max-w-4xl rounded-xl bg-[color-mix(in_srgb,var(--ui-action-soft)_58%,var(--ui-surface))] px-5 py-4">
            <p class="text-center text-lg font-bold leading-7">{{ activeQuestion.question }}</p>
            <p class="mt-1 text-center text-xs text-[var(--ui-text-muted)]">请选择一个最符合题意的答案</p>
          </div>
          <div
            class="mx-auto mt-5 grid w-full max-w-3xl gap-3"
            role="radiogroup"
            :aria-label="activeQuestion.question"
          >
            <button
              v-for="(option, optionIndex) in activeQuestion.options"
              :key="option.id"
              type="button"
              role="radio"
              :aria-checked="answers[activeQuestionIndex] === option.id"
              class="flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left transition"
              :class="answerClass(activeQuestionIndex, option.id)"
              @click="select(activeQuestionIndex, option.id)"
            >
              <span class="grid size-5 shrink-0 place-items-center rounded-full border text-xs font-black" :class="markerClass(activeQuestionIndex, option.id)">
                {{ marker(activeQuestionIndex, option.id, optionIndex) }}
              </span>
              <span>{{ option.text }}</span>
            </button>
          </div>
          <div v-if="resultFor(activeQuestion.nodeId)" class="mt-4 rounded-xl bg-[var(--ui-surface-muted)] p-4 text-sm leading-6">
            <strong :class="resultFor(activeQuestion.nodeId)?.correct ? 'text-[var(--ui-success)]' : 'text-[var(--ui-danger)]'">
              {{ resultFor(activeQuestion.nodeId)?.correct
                ? '回答正确'
                : `正确答案：${optionText(activeQuestion, resultFor(activeQuestion.nodeId)?.correctOptionId)}` }}
            </strong>
            <p class="mt-1 text-[var(--ui-text-muted)]">{{ resultFor(activeQuestion.nodeId)?.explanation }}</p>
          </div>
          <div class="quiz-navigation mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-[var(--ui-border)] pt-4">
            <UiButton
              class="quiz-navigation__button"
              size="sm"
              variant="secondary"
              :disabled="activeQuestionIndex === 0"
              @click="navigateQuestion(activeQuestionIndex - 1)"
            >
              <template #icon><ChevronLeft :size="15" /></template>
              上一题
            </UiButton>
            <div class="quiz-navigation__center flex min-w-0 flex-col items-center gap-2 text-center">
              <span class="quiz-navigation__hint text-xs text-[var(--ui-text-muted)]">选择答案后自动进入下一题</span>
              <UiButton class="quiz-navigation__button" size="sm" :disabled="!allAnswered || submitting" @click="submit">
                {{ submitting ? '正在判分…' : submitted ? '重新判分' : '查看结果' }}
              </UiButton>
            </div>
            <UiButton
              class="quiz-navigation__button"
              size="sm"
              variant="secondary"
              :disabled="activeQuestionIndex >= quiz.length - 1"
              @click="navigateQuestion(activeQuestionIndex + 1)"
            >
              下一题
              <template #trailing><ChevronRight :size="15" /></template>
            </UiButton>
          </div>
          <TermNodeActions
            :node-id="activeQuestion.nodeId"
            :proposals="proposals"
            :highlighted-proposal-id="highlightedProposalId"
            :options="[{ key: 'edit', label: '修改题目' }]"
            menu-label="理解题操作"
            @select="editingQuestionId = activeQuestion.nodeId"
            @refresh="$emit('proposalChanged')"
          />
        </UiSurface>
      </ContributionHighlight>
    </div>
    <UiDialog
      :show="Boolean(editingQuestion)"
      title="修改理解题"
      description="提交后进入社区评议，不会立即覆盖当前题目。"
      max-width="760px"
      @update:show="editingQuestionId = $event ? editingQuestionId : ''"
    >
      <TermQuizEditor
        v-if="editingQuestion"
        :term-slug="slug"
        :base-version="baseVersion"
        :question="editingQuestion"
        @created="handleProposalCreated"
      />
    </UiDialog>

    <p v-if="submitted" class="mt-5 font-semibold">{{ score }} / {{ quiz.length }}，{{ score >= 2 ? '你已经抓到重点了。' : '再动一次演示会更清楚。' }}</p>
    <p v-if="recordMessage" class="mt-3 text-sm text-[var(--ui-text-muted)]">{{ recordMessage }}</p>
    <ClientOnly>
      <QuizConfetti :trigger="confettiTrigger" />
    </ClientOnly>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ChevronLeft from 'lucide-vue-next/dist/esm/icons/chevron-left.js'
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'
import CircleCheck from 'lucide-vue-next/dist/esm/icons/circle-check.js'
import type { TermQuizQuestion } from '~/data/terms'
import type { TermContribution, TermProposalSummary } from '~/types/term-activity'

const props = defineProps<{
  sectionNumber?: string
  quiz: TermQuizQuestion[]
  quizRevision: number
  baseVersion: number
  slug: string
  nodeContributions?: Record<string, TermContribution[]>
  proposals?: TermProposalSummary[]
  highlightedProposalId?: string
}>()
const emit = defineEmits<{
  completed: [score: number]
  proposalCreated: [publicId: string]
  proposalChanged: []
}>()
interface QuizResult {
  questionId: string
  selectedOptionId: string
  correctOptionId: string
  correct: boolean
  explanation: string
}
const answers = ref<string[]>(props.quiz.map(() => ''))
const results = ref<QuizResult[]>([])
const submitted = ref(false)
const submitting = ref(false)
const confettiTrigger = ref(0)
const editingQuestionId = ref('')
const editingQuestion = computed(() => props.quiz.find(item => item.nodeId === editingQuestionId.value))
const recordMessage = ref('')
const questionCard = ref<HTMLElement>()
const activeQuestionIndex = ref(0)
const activeQuestion = computed(() => props.quiz[activeQuestionIndex.value])
const answeredCount = computed(() => answers.value.filter(Boolean).length)
const unansweredCount = computed(() => answers.value.filter(answer => !answer).length)
const allAnswered = computed(() => unansweredCount.value === 0)
const score = computed(() => results.value.filter(result => result.correct).length)
const questionSteps = computed(() => props.quiz.map((question, index) => ({
  key: question.nodeId,
  title: `第 ${index + 1} 题`,
})))
const answeredQuestionKeys = computed(() => props.quiz
  .filter((_, index) => Boolean(answers.value[index]))
  .map(question => question.nodeId))
const incorrectQuestionKeys = computed(() => results.value
  .filter(result => !result.correct)
  .map(result => result.questionId))
function contributionsFor(nodeId: string) {
  return props.nodeContributions?.[nodeId] || []
}
function hasActiveHighlight(nodeId: string) {
  return contributionsFor(nodeId).some(item => new Date(item.highlightUntil).getTime() > Date.now())
}

function select(question: number, option: string) {
  answers.value = answers.value.map((answer, index) => index === question ? option : answer)
  submitted.value = false
  results.value = []
  window.setTimeout(() => {
    if (activeQuestionIndex.value !== question || answers.value[question] !== option) return
    const nextUnanswered = answers.value.findIndex((answer, index) => index > question && !answer)
    const remainingUnanswered = nextUnanswered >= 0
      ? nextUnanswered
      : answers.value.findIndex(answer => !answer)
    if (remainingUnanswered >= 0) {
      activeQuestionIndex.value = remainingUnanswered
      return
    }
    void submit()
  }, 220)
}

function hasAnswer(question: number) {
  return Boolean(answers.value[question])
}

function answerClass(question: number, option: string) {
  const selected = answers.value[question] === option
  const result = resultFor(props.quiz[question]?.nodeId)
  if (result && option === result.correctOptionId) return 'border-[var(--ui-success)] bg-[var(--ui-success-soft)]'
  if (result && selected) return 'border-[var(--ui-danger)] bg-[var(--ui-danger-soft)]'
  if (selected) return 'border-[var(--ui-action)] bg-[var(--ui-action-soft)] text-[var(--ui-text)] ring-2 ring-[var(--ui-focus-ring)]'
  return 'border-[var(--ui-border)] hover:border-[var(--ui-border-strong)] hover:bg-[var(--ui-surface-muted)]'
}

function markerClass(question: number, option: string) {
  const selected = answers.value[question] === option
  const result = resultFor(props.quiz[question]?.nodeId)
  if (result && option === result.correctOptionId) return 'border-[var(--ui-success)] bg-[var(--ui-success)] text-white'
  if (result && selected) return 'border-[var(--ui-danger)] bg-[var(--ui-danger)] text-white'
  if (selected) return 'border-[var(--ui-action)] bg-[var(--ui-action)] text-white'
  return 'border-[var(--ui-border-strong)] text-[var(--ui-text-muted)]'
}

function marker(question: number, option: string, optionIndex: number) {
  const result = resultFor(props.quiz[question]?.nodeId)
  if (result && option === result.correctOptionId) return '✓'
  if (result && answers.value[question] === option) return '×'
  return String.fromCharCode(65 + optionIndex)
}

function resultFor(questionId?: string) {
  return results.value.find(result => result.questionId === questionId)
}

function optionText(item: TermQuizQuestion, optionId?: string) {
  return item.options.find(option => option.id === optionId)?.text || '请刷新后查看'
}
function navigateQuestion(index: number) {
  if (index < 0 || index >= props.quiz.length) return
  activeQuestionIndex.value = index
  nextTick(() => questionCard.value?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
}
function handleProposalCreated(publicId: string) {
  editingQuestionId.value = ''
  emit('proposalCreated', publicId)
}

async function submit() {
  if (!allAnswered.value || submitting.value) return
  submitting.value = true
  recordMessage.value = ''
  try {
    const response = await useTermsApi().submitUnderstanding(
      props.slug,
      props.quizRevision,
      props.quiz.map((question, index) => ({
        questionId: question.nodeId,
        optionId: answers.value[index] || '',
      })),
    )
    results.value = response.results
    submitted.value = true
    confettiTrigger.value += 1
    const firstIncorrectIndex = props.quiz.findIndex(question =>
      response.results.some(result => result.questionId === question.nodeId && !result.correct))
    activeQuestionIndex.value = firstIncorrectIndex >= 0
      ? firstIncorrectIndex
      : Math.max(0, props.quiz.length - 1)
    nextTick(() => questionCard.value?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    emit('completed', response.correct)
    recordMessage.value = response.eligibleForVote
      ? '结果已保存，你现在具备参与本词条投票的理解条件。'
      : '结果已保存；答对至少 2 道后可以参与投票。'
  } catch (error: unknown) {
    const status = Number((error as { statusCode?: number; status?: number })?.statusCode || (error as { status?: number })?.status || 0)
    recordMessage.value = status === 401
      ? '登录后才能由服务器判分并记录投票资格。'
      : termsApiErrorMessage(error, '暂时无法判分，请稍后再试。')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
@media (max-width: 639px) {
  .quiz-navigation {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: .45rem;
  }
  .quiz-navigation__center { display: contents; }
  .quiz-navigation__hint { display: none; }
  .quiz-navigation__button { width: 100%; min-width: 0; padding-inline: .45rem; }
}
</style>
