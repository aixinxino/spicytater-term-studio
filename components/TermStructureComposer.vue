<template>
  <form data-term-context-ignore @submit.prevent="submit">
    <UiFormField label="新章节标题" :for-id="`${fieldPrefix}-title`">
      <UiInput :id="`${fieldPrefix}-title`" v-model="title" autofocus placeholder="一句话说清这一节解决什么" />
    </UiFormField>
    <UiFormField class="mt-3" label="章节内容" :for-id="`${fieldPrefix}-content`">
      <UiTextarea
        :id="`${fieldPrefix}-content`"
        v-model="text"
        :rows="6"
        :max-height="320"
        placeholder="先用人话写清楚，再补充真实映射和边界。"
      />
    </UiFormField>
    <TermProposalSubmitRow
      v-model="reason"
      class="mt-3"
      label="为什么值得新增？"
      :error="message"
      placeholder="说明它补上了哪块缺失内容"
      submit-label="提交新增建议"
      :disabled="!canSubmit"
      :loading="submitting"
      @submit="submit"
    >
      <template #before-submit>
      <UiButton variant="secondary" :disabled="submitting" @click="$emit('cancel')">取消</UiButton>
      </template>
    </TermProposalSubmitRow>
  </form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{
  termSlug: string
  baseVersion: number
  mode: 'MAJOR' | 'CHILD'
  anchorNodeId: string
  anchorTitle: string
}>()
const emit = defineEmits<{ cancel: []; created: [publicId: string] }>()
const { message, submitting, submitProposal } = useTermProposalSubmission(() => props.termSlug)
const fieldPrefix = useId()
const title = ref('')
const text = ref('')
const reason = ref('')
const canSubmit = computed(() =>
  title.value.trim().length >= 2
  && text.value.trim().length >= 8
  && reason.value.trim().length >= 4,
)

async function submit() {
  if (!canSubmit.value) return
  const child = props.mode === 'CHILD'
  const result = await submitProposal({
    baseVersion: props.baseVersion,
    reason: reason.value.trim(),
    units: [{
      operation: 'INSERT',
      module: 'MAIN_CONTENT',
      nodeType: 'section',
      level: child ? 2 : 1,
      title: title.value.trim(),
      afterText: text.value.trim(),
      position: child
        ? { parentNodeId: props.anchorNodeId }
        : { afterNodeId: props.anchorNodeId },
    }],
  }, '提交失败，填写的内容仍保留在这里。')
  if (result) emit('created', result.publicId)
}
</script>
