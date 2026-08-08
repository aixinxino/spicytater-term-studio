<template>
  <div data-term-context-ignore>
    <UiFormField label="题目">
      <UiInput v-model="questionText" />
    </UiFormField>
    <div class="mt-3 grid gap-2">
      <UiFormField
        v-for="(option, index) in options"
        :key="option.id"
        :label="`选项 ${index + 1}`"
      >
        <div class="flex items-center gap-2">
          <UiInput v-model="option.text" class="min-w-0 flex-1" />
          <UiButton
            size="sm"
            :variant="correctOptionId === option.id ? 'primary' : 'ghost'"
            @click="correctOptionId = option.id"
          >{{ correctOptionId === option.id ? '正确答案' : '设为正确' }}</UiButton>
        </div>
      </UiFormField>
    </div>
    <UiFormField class="mt-3" label="答案解释">
      <UiTextarea v-model="explanation" :rows="3" :max-height="180" />
    </UiFormField>
    <TermProposalSubmitRow
      v-model="reason"
      class="mt-3"
      label="为什么这样改？"
      :error="message"
      placeholder="说明原题哪里容易误导，或者新题补上了什么"
      submit-label="提交题目修改"
      :disabled="!canSubmit"
      :loading="submitting"
      @submit="submit"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermQuizQuestion } from '~/data/terms'

const props = defineProps<{
  termSlug: string
  baseVersion: number
  question: TermQuizQuestion
}>()
const emit = defineEmits<{ cancel: []; created: [publicId: string] }>()
const { message, submitting, submitProposal } = useTermProposalSubmission(() => props.termSlug)
const questionText = ref(props.question.question)
const options = ref(props.question.options.map(option => ({ ...option })))
const correctOptionId = ref('')
const explanation = ref(props.question.explanation || '')
const reason = ref('')
const canSubmit = computed(() =>
  questionText.value.trim().length >= 4
  && options.value.length >= 2
  && options.value.every(option => option.text.trim().length >= 1)
  && Boolean(correctOptionId.value)
  && explanation.value.trim().length >= 4
  && reason.value.trim().length >= 4,
)

async function submit() {
  if (!canSubmit.value) return
  const result = await submitProposal({
    baseVersion: props.baseVersion,
    reason: reason.value.trim(),
    units: [{
      operation: 'UPDATE',
      nodeId: props.question.nodeId,
      module: 'UNDERSTANDING_CHECK',
      title: questionText.value.trim(),
      beforeText: props.question.question,
      afterText: questionText.value.trim(),
      config: {
        options: options.value.map(option => ({ id: option.id, text: option.text.trim() })),
        correctOptionId: correctOptionId.value,
        explanation: explanation.value.trim(),
      },
    }],
  }, '提交失败，题目内容仍保留在这里。')
  if (result) emit('created', result.publicId)
}
</script>
