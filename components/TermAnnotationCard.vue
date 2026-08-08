<template>
  <div v-if="composer">
    <strong class="text-sm">在这里提问</strong>
    <p class="mt-2 line-clamp-2 text-xs leading-5 text-[var(--ui-text-muted)]">{{ composer.excerpt }}</p>
    <UiFormField class="mt-3" label="哪里没看懂？" :error="message">
      <UiTextarea
        v-model="questionText"
        :rows="2"
        :maxlength="500"
        :max-height="120"
        placeholder="直接说你卡住的地方…"
      />
    </UiFormField>
    <div class="mt-3 flex justify-end gap-2">
      <UiButton size="sm" variant="ghost" @click="$emit('cancel-compose')">取消</UiButton>
      <UiButton size="sm" :disabled="questionText.trim().length < 6" :loading="submitting" @click="submitQuestion">发布</UiButton>
    </div>
  </div>

  <div
    v-else-if="questions.length"
    class="relative flex max-h-[min(32rem,calc(100vh-2rem))] flex-col overflow-hidden"
  >
    <div
      v-if="!activeQuestionId"
      class="max-h-56 shrink-0 divide-y divide-[var(--ui-border)] overflow-y-auto"
    >
      <button
        v-for="question in displayedQuestions"
        :key="question.publicId"
        type="button"
        class="grid w-full grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2 py-2 text-left"
        @click="toggleQuestion(question.publicId)"
      >
        <strong class="truncate text-sm leading-5">{{ question.title }}</strong>
        <UiBadge v-if="question.auditStatus === 'PENDING'" tone="info" size="sm">审核中</UiBadge>
        <UiBadge v-else-if="question.auditStatus === 'REJECTED' || question.auditStatus === 'ERROR'" tone="danger" size="sm">未通过</UiBadge>
        <small class="shrink-0 text-xs text-[var(--ui-text-muted)]">{{ question.answerCount || 0 }} 个回答</small>
        <UiIcon class="shrink-0 text-[var(--ui-text-muted)]">
          <ChevronUp v-if="activeQuestionId === question.publicId" :size="15" />
          <ChevronRight v-else :size="15" />
        </UiIcon>
      </button>
    </div>
    <TermQuestionThread
      v-else
      class="min-h-0"
      compact
      :question-id="activeQuestionId"
      @convert="(content, nodeId) => $emit('convert', content, nodeId)"
      @changed="$emit('changed')"
      @cancel="$emit('close')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'
import ChevronUp from 'lucide-vue-next/dist/esm/icons/chevron-up.js'
import type { TermQuestionSummary } from '~/types/term-activity'

const props = defineProps<{
  questions: TermQuestionSummary[]
  composer?: { nodeId: string; excerpt: string; rangeStart?: number; rangeEnd?: number }
  selectedQuestionId?: string
  termSlug: string
  pinned?: boolean
}>()
const emit = defineEmits<{
  convert: [content: string, nodeId: string]
  created: [question: TermQuestionSummary]
  'cancel-compose': []
  changed: []
  close: []
  pin: []
}>()

const api = useTermsApi()
const { goToLogin } = useSiteNavigation()
const activeQuestionId = ref('')
const questionText = ref('')
const submitting = ref(false)
const message = ref('')
const displayedQuestions = computed(() => activeQuestionId.value
  ? props.questions.filter(question => question.publicId === activeQuestionId.value)
  : props.questions)
function toggleQuestion(publicId: string) {
  emit('pin')
  activeQuestionId.value = activeQuestionId.value === publicId ? '' : publicId
}
async function submitQuestion() {
  if (!props.composer) return
  if (!api.isAuthenticated.value) return goToLogin()
  submitting.value = true
  message.value = ''
  try {
    const result = await api.createQuestion(props.termSlug, {
      nodeId: props.composer.nodeId,
      quoteSnapshot: props.composer.excerpt,
      rangeStart: props.composer.rangeStart,
      rangeEnd: props.composer.rangeEnd,
      content: questionText.value.trim(),
    })
    questionText.value = ''
    emit('created', result)
  } catch (error: unknown) {
    message.value = termsApiErrorMessage(error, '问题发布失败，输入仍保留在这里。')
  } finally {
    submitting.value = false
  }
}
watch(() => props.selectedQuestionId, publicId => {
  if (publicId && props.questions.some(question => question.publicId === publicId)) activeQuestionId.value = publicId
}, { immediate: true })
</script>
