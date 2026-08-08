<template>
  <div aria-label="正文修改建议" data-term-context-ignore>
    <p v-if="selectionMode" class="mb-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold text-[var(--ui-action)]">
      {{ richMode ? '已在富文本中定位选中文字，可直接保留或调整原有格式' : '当前只修改选中的文字' }}
    </p>

    <div class="grid gap-3 md:grid-cols-2">
      <div class="min-w-0">
        <UiFormField label="修改前">
          <TermRichTextEditor
            v-if="richMode && originalDocument"
            class="h-[24rem]"
            :document="originalDocument"
            :editable="false"
            :compare-text="richPlainText"
            diff-side="before"
          />
          <div
            v-else
            class="box-border h-[168px] min-h-[168px] w-full overflow-auto whitespace-pre-wrap break-words rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-white px-3 py-[10px] font-[inherit] text-[13px] leading-[1.6] text-[var(--ui-text)]"
          >
            <span
              v-for="(part, index) in beforeDiffParts"
              :key="index"
              :class="part.removed ? 'text-[var(--ui-danger)] line-through decoration-2' : ''"
            >{{ part.value }}</span>
          </div>
        </UiFormField>
      </div>
      <div class="min-w-0">
        <UiFormField label="修改后">
          <TermRichTextEditor
            v-if="richMode && originalDocument"
            class="h-[24rem]"
            :document="originalDocument"
            :editable="true"
            :compare-text="originalText"
            diff-side="after"
            :selected-text="selectionMode ? beforeDisplay : undefined"
            @source="richSource = $event"
            @plain-text="richPlainText = $event"
          />
          <div v-else class="relative h-[168px] min-h-[168px] rounded-[var(--ui-radius-control)] bg-white">
            <div
              ref="diffBackdrop"
              aria-hidden="true"
              class="pointer-events-none absolute inset-px overflow-auto whitespace-pre-wrap break-words px-3 py-[10px] font-[inherit] text-[13px] leading-[1.6] text-transparent"
            >
              <span
                v-for="(part, index) in afterDiffParts"
                :key="index"
                :class="part.added ? 'rounded-[2px] bg-[var(--ui-success-soft)] box-decoration-clone' : ''"
              >{{ part.value }}</span>
            </div>
            <UiTextarea
              v-model="replacementText"
              class="relative z-[1] !h-[168px] !min-h-[168px] !w-full !resize-none !bg-transparent !px-3 !py-[10px] !font-[inherit] !text-[13px] !leading-[1.6]"
              :rows="7"
              :autosize="false"
              @scroll="syncDiffScroll"
            />
          </div>
        </UiFormField>
      </div>
    </div>
    <div v-if="!selectionMode" class="mt-3">
      <UiFormField label="章节标题">
        <UiInput v-model="replacementTitle" />
      </UiFormField>
    </div>

    <TermProposalSubmitRow
      v-model="reason"
      class="mt-4"
      label="为什么这样改？"
      :error="message"
      placeholder="例如：说得更口语，补充一个容易误解的边界"
      :disabled="!canSubmit"
      :loading="submitting"
      @submit="submit"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { diffChars } from 'diff'
import type { TermDocument } from '~/data/terms'

const props = defineProps<{
  termSlug: string
  baseVersion: number
  nodeId: string
  module?: string
  originalTitle: string
  originalText: string
  originalSource?: string
  originalDocument?: TermDocument
  excerpt?: string
  rangeStart?: number
  rangeEnd?: number
  suggestedText?: string
  suggestedReason?: string
}>()
const emit = defineEmits<{
  cancel: []
  created: [publicId: string]
}>()

const { message, submitting, submitProposal } = useTermProposalSubmission(() => props.termSlug)
const replacementText = ref('')
const replacementTitle = ref('')
const reason = ref('')
const richSource = ref('')
const richPlainText = ref('')
const diffBackdrop = ref<HTMLElement>()
const selectionRange = computed(() => resolveSelectionRange(
  props.originalText,
  props.excerpt,
  props.rangeStart,
  props.rangeEnd,
))
const selectionMode = computed(() => Boolean(selectionRange.value))
const richMode = computed(() => !selectionMode.value && Boolean(props.originalDocument?.content?.length))
const sourceMode = computed(() => !richMode.value && !selectionMode.value
  && Boolean(props.originalSource)
  && normalize(props.originalSource || '') !== normalize(props.originalText))
const beforeDisplay = computed(() => selectionMode.value
  ? props.originalText.slice(selectionRange.value!.start, selectionRange.value!.end)
  : sourceMode.value ? props.originalSource! : props.originalText)
const afterFullText = computed(() => {
  if (sourceMode.value) return replacementText.value
  if (!selectionMode.value) return replacementText.value
  return `${props.originalText.slice(0, selectionRange.value!.start)}${replacementText.value}${props.originalText.slice(selectionRange.value!.end)}`
})
const textDiff = computed(() =>
  diffChars(beforeDisplay.value, replacementText.value, { timeout: 60 }) || [
    { value: beforeDisplay.value, removed: true },
    { value: replacementText.value, added: true },
  ])
const beforeDiffParts = computed(() => textDiff.value
  .filter(part => !part.added)
  .map(part => ({ value: part.value, removed: Boolean(part.removed) })))
const afterDiffParts = computed(() => textDiff.value
    .filter(part => !part.removed)
    .map(part => ({ value: part.value, added: Boolean(part.added) })))
const canSubmit = computed(() => reason.value.trim().length >= 4
  && (richMode.value ? richPlainText.value.trim().length >= 2 : replacementText.value.trim().length >= 2)
  && (
    (richMode.value
      ? normalize(richSource.value) !== normalize(props.originalSource || props.originalText)
      : normalize(afterFullText.value) !== normalize(sourceMode.value ? props.originalSource! : props.originalText))
    || (!selectionMode.value && replacementTitle.value.trim() !== props.originalTitle.trim())
  ))

function reset() {
  replacementText.value = props.suggestedText || beforeDisplay.value
  replacementTitle.value = props.originalTitle
  richSource.value = props.originalSource || props.originalText
  richPlainText.value = props.originalText
  reason.value = props.suggestedReason || ''
  message.value = ''
}
function resolveSelectionRange(text: string, excerpt?: string, start?: number, end?: number) {
  if (Number.isInteger(start) && Number.isInteger(end)
    && Number(start) >= 0 && Number(end) > Number(start) && Number(end) <= text.length
    && (!excerpt || normalize(text.slice(Number(start), Number(end))) === normalize(excerpt))) {
    return { start: Number(start), end: Number(end) }
  }
  const selected = String(excerpt || '').trim()
  if (!selected || (!Number.isInteger(start) && !Number.isInteger(end))) return undefined
  const matches: number[] = []
  let cursor = text.indexOf(selected)
  while (cursor >= 0) {
    matches.push(cursor)
    cursor = text.indexOf(selected, cursor + selected.length)
  }
  if (!matches.length) return undefined
  const expectedStart = Number.isInteger(start) ? Number(start) : undefined
  const locatedStart = expectedStart === undefined
    ? matches[0]!
    : matches.reduce((closest, candidate) =>
        Math.abs(candidate - expectedStart) < Math.abs(closest - expectedStart) ? candidate : closest)
  return { start: locatedStart, end: locatedStart + selected.length }
}
function syncDiffScroll(event: Event) {
  const textarea = event.target as HTMLTextAreaElement
  if (!diffBackdrop.value) return
  diffBackdrop.value.scrollTop = textarea.scrollTop
  diffBackdrop.value.scrollLeft = textarea.scrollLeft
}
async function submit() {
  if (!canSubmit.value) return
  const replacementSource = sourceMode.value
    ? replacementText.value
    : richMode.value ? richSource.value : undefined
  const selectedAfterText = richMode.value && selectionRange.value
    ? richPlainText.value.slice(
        selectionRange.value.start,
        Math.max(selectionRange.value.start, richPlainText.value.length - (props.originalText.length - selectionRange.value.end)),
      )
    : replacementText.value
  const result = await submitProposal({
    baseVersion: props.baseVersion,
    reason: reason.value.trim(),
    units: [{
      operation: 'UPDATE',
      nodeId: props.nodeId,
      module: props.module,
      title: replacementTitle.value.trim(),
      beforeText: props.originalText,
      afterText: richMode.value ? richPlainText.value : sourceMode.value ? props.originalText : afterFullText.value,
      afterSource: replacementSource,
      selectionBeforeText: selectionMode.value ? beforeDisplay.value : undefined,
      selectionAfterText: selectionMode.value ? selectedAfterText : undefined,
    }],
  }, '提交失败，修改内容仍保留在这里。')
  if (result) emit('created', result.publicId)
}
function normalize(value: string) {
  return value.replace(/\r\n/g, '\n').trim()
}
watch(() => [
  props.nodeId,
  props.originalText,
  props.originalSource,
  props.originalDocument,
  props.excerpt,
  props.rangeStart,
  props.rangeEnd,
  props.suggestedText,
  props.suggestedReason,
], reset, { immediate: true })
</script>
