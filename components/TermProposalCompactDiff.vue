<template>
  <div class="mt-3 overflow-hidden rounded-[var(--ui-radius-control)] border border-[var(--ui-border)]">
    <div class="bg-[var(--ui-surface-muted)] px-3 py-2 text-[11px] font-semibold text-[var(--ui-text-muted)]">
      {{ operationLabel(unit.operation) }} · {{ unit.after?.title || unit.before?.title || '正文内容' }}
    </div>
    <template v-if="isHtmlCssDemo">
      <TermCssDemoPreview
        flush
        class="!h-[720px] !max-w-none !rounded-none !border-0 !shadow-none md:!h-[500px]"
        :html="afterDemoHtml"
        :css="afterDemoCss"
      />
    </template>
    <template v-else>
      <div class="grid sm:grid-cols-2 sm:divide-x sm:divide-[var(--ui-border)]">
        <div class="min-w-0 p-3">
          <p class="text-[10px] font-bold text-[var(--ui-danger)]">修改前</p>
          <QuestionHighlight
            v-if="showRichDocuments && unit.before?.document"
            class="mt-1"
            :questions="[]"
            fallback-quote=""
            :body="[unit.before.text || '']"
            :document="unit.before.document"
            term-slug=""
          />
          <p v-else class="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-[var(--ui-text-muted)]">
            {{ beforeText || '—' }}
          </p>
        </div>
        <div class="min-w-0 border-t border-[var(--ui-border)] p-3 sm:border-t-0">
          <p class="text-[10px] font-bold text-[var(--ui-success)]">建议内容</p>
          <QuestionHighlight
            v-if="showRichDocuments && unit.after?.document"
            class="mt-1"
            :questions="[]"
            fallback-quote=""
            :body="[unit.after.text || '']"
            :document="unit.after.document"
            term-slug=""
          />
          <p v-else class="mt-1 whitespace-pre-wrap break-words text-xs leading-5">
            {{ afterText || '—' }}
          </p>
        </div>
      </div>
      <ProposalConfigDiff :before="unit.before?.config" :after="unit.after?.config" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermProposalUnit } from '~/types/term-activity'
import { termProposalOperationLabel } from '~/utils/term-proposal'

const props = defineProps<{ unit: TermProposalUnit }>()
const operationLabel = termProposalOperationLabel
const afterConfig = computed(() => props.unit.after?.config || {})
const displayTexts = computed(() => {
  const selectedBefore = props.unit.before?.selectionText
  const selectedAfter = props.unit.after?.selectionText
  if (selectedBefore !== undefined && selectedAfter !== undefined) {
    return {
      before: authoringSourceToPlainText(selectedBefore),
      after: authoringSourceToPlainText(selectedAfter),
    }
  }
  return focusedTextChange(
    authoringSourceToPlainText(props.unit.before?.text || ''),
    authoringSourceToPlainText(props.unit.after?.text || ''),
  )
})
const beforeText = computed(() => displayTexts.value.before)
const afterText = computed(() => displayTexts.value.after)
const afterDemoHtml = computed(() => typeof afterConfig.value.html === 'string' ? afterConfig.value.html : '')
const afterDemoCss = computed(() => typeof afterConfig.value.css === 'string' ? afterConfig.value.css : '')
const isHtmlCssDemo = computed(() =>
  afterConfig.value.renderMode === 'html-css'
  && Boolean(afterDemoHtml.value)
  && Boolean(afterDemoCss.value),
)
const showRichDocuments = computed(() =>
  !props.unit.before?.selectionText
  && !props.unit.after?.selectionText
  && Boolean(props.unit.before?.document || props.unit.after?.document),
)

function authoringSourceToPlainText(value: string) {
  return value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const callout = line.match(/^:::(?:note|tip|warning)\s*(.*)$/i)
      if (callout) return callout[1] || ''
      if (/^:::\s*$/.test(line)) return ''
      return line
        .replace(/^#{1,6}\s+/, '')
        .replace(/^>\s+/, '')
        .replace(/^[-*]\s+/, '• ')
    })
    .join('\n')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/==(.+?)==/g, '$1')
    .replace(/`([^`]+?)`/g, '$1')
    .replace(/\*([^*\n]+?)\*/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function focusedTextChange(before: string, after: string) {
  if (!before || !after || before === after) return { before, after }
  let prefix = 0
  while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix += 1
  let suffix = 0
  while (
    suffix < before.length - prefix
    && suffix < after.length - prefix
    && before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) suffix += 1
  const changedBeforeLength = before.length - prefix - suffix
  const changedAfterLength = after.length - prefix - suffix
  const sharedRatio = (prefix + suffix) / Math.max(1, Math.min(before.length, after.length))
  if (sharedRatio < 0.7 || Math.max(changedBeforeLength, changedAfterLength) > 80) {
    return { before, after }
  }
  const context = 12
  const beforeStart = Math.max(0, prefix - context)
  const afterStart = Math.max(0, prefix - context)
  const beforeEnd = Math.min(before.length, before.length - suffix + context)
  const afterEnd = Math.min(after.length, after.length - suffix + context)
  return {
    before: `${beforeStart ? '…' : ''}${before.slice(beforeStart, beforeEnd)}${beforeEnd < before.length ? '…' : ''}`,
    after: `${afterStart ? '…' : ''}${after.slice(afterStart, afterEnd)}${afterEnd < after.length ? '…' : ''}`,
  }
}
</script>
