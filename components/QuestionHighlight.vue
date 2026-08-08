<template>
  <div class="term-rich-content">
    <UiPopover
      v-for="anchor in selectedUnmatchedAnchors"
      :key="anchor.key"
      :show="activeAnchorKey === anchor.key"
      trigger="hover"
      placement="top"
      role="dialog"
      :open-delay="0"
      :close-delay="160"
      :panel-class="anchor.edit ? 'p-0' : 'w-[min(25rem,calc(100vw-1.5rem))] p-3'"
      aria-label="正文批注"
      @update:show="setAnchorOpen(anchor.key, $event)"
    >
      <template #trigger>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full bg-[var(--ui-warning-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--ui-warning)]"
          @click.stop="pinAnchor(anchor.key)"
        >
          <template v-if="anchor.edit">修改这句话</template>
          <template v-else-if="anchor.compose">在本节提问</template>
          <template v-else>
            历史批注 · 原文已更新
            <span>{{ anchor.questions.length }}</span>
          </template>
        </button>
      </template>
      <slot v-if="anchor.edit" name="edit-composer" />
      <TermAnnotationCard
        v-else
        :questions="anchor.questions"
        :composer="anchor.compose ? composer : undefined"
        :selected-question-id="selectedQuestionId"
        :term-slug="termSlug"
        :pinned="pinnedAnchorKey === anchor.key"
        @created="$emit('created', $event)"
        @cancel-compose="cancelComposer"
        @close="closeAnchor(anchor.key)"
        @pin="pinAnchor(anchor.key)"
        @convert="(content, nodeId) => $emit('convert', content, nodeId)"
        @changed="$emit('changed')"
      />
    </UiPopover>

    <template v-for="row in renderRows" :key="row.key">
      <slot name="before-block" :position="row.position" />
      <hr v-if="row.kind === 'divider'" class="term-rich-divider">
      <component
        :is="row.kind === 'numbered-list' ? 'ol' : 'ul'"
        v-else-if="row.kind === 'bullet-list' || row.kind === 'numbered-list'"
        :class="['term-rich-list', `term-rich-list--${row.kind === 'numbered-list' ? 'numbered' : 'bullet'}`]"
      >
        <li
          v-for="block in row.blocks"
          :key="block.key"
          :data-term-paragraph-index="block.paragraphIndex"
          class="term-rich-list__item"
        >
          <template v-for="(segment, index) in segments(block)" :key="`${index}-${segment.text}`">
            <UiPopover
              v-if="segment.anchor"
              :show="activeAnchorKey === segment.anchor.key"
              trigger="hover"
              placement="top"
              role="dialog"
              :open-delay="0"
              :close-delay="160"
              :panel-class="segment.anchor.edit ? 'p-0' : 'w-[min(25rem,calc(100vw-1.5rem))] p-3'"
              aria-label="正文批注"
              @update:show="setAnchorOpen(segment.anchor.key, $event)"
            >
              <template #trigger>
                <AnnotationMark :anchor="segment.anchor" :text="segment.text" :marks="segment.marks" />
              </template>
              <slot v-if="segment.anchor.edit" name="edit-composer" />
              <TermAnnotationCard
                v-else
                :questions="segment.anchor.questions"
                :composer="segment.anchor.compose ? composer : undefined"
                :selected-question-id="selectedQuestionId"
                :term-slug="termSlug"
                :pinned="pinnedAnchorKey === segment.anchor.key"
                @created="$emit('created', $event)"
                @cancel-compose="cancelComposer"
                @close="closeAnchor(segment.anchor.key)"
                @pin="pinAnchor(segment.anchor.key)"
                @convert="(content, nodeId) => $emit('convert', content, nodeId)"
                @changed="$emit('changed')"
              />
            </UiPopover>
            <InlineRichMark v-else :text="segment.text" :marks="segment.marks" />
          </template>
        </li>
      </component>
      <component
        :is="blockTag(singleBlock(row))"
        v-else
        :data-term-paragraph-index="singleBlock(row).paragraphIndex"
        :data-rich-type="singleBlock(row).type"
        :data-rich-title="singleBlock(row).attrs?.title || undefined"
        :aria-label="singleBlock(row).type === 'callout' && singleBlock(row).attrs?.title ? `${singleBlock(row).attrs?.title}：${singleBlock(row).text}` : undefined"
        :class="blockClasses(singleBlock(row))"
      >
        <template v-for="(segment, index) in segments(singleBlock(row))" :key="`${index}-${segment.text}`">
        <UiPopover
          v-if="segment.anchor"
          :show="activeAnchorKey === segment.anchor.key"
          trigger="hover"
          placement="top"
          role="dialog"
          :open-delay="0"
          :close-delay="160"
          :panel-class="segment.anchor.edit ? 'p-0' : 'w-[min(25rem,calc(100vw-1.5rem))] p-3'"
          aria-label="正文批注"
          @update:show="setAnchorOpen(segment.anchor.key, $event)"
        >
          <template #trigger>
            <AnnotationMark :anchor="segment.anchor" :text="segment.text" :marks="segment.marks" />
          </template>
          <slot v-if="segment.anchor.edit" name="edit-composer" />
          <TermAnnotationCard
            v-else
            :questions="segment.anchor.questions"
            :composer="segment.anchor.compose ? composer : undefined"
            :selected-question-id="selectedQuestionId"
            :term-slug="termSlug"
            :pinned="pinnedAnchorKey === segment.anchor.key"
            @created="$emit('created', $event)"
            @cancel-compose="cancelComposer"
            @close="closeAnchor(segment.anchor.key)"
            @pin="pinAnchor(segment.anchor.key)"
            @convert="(content, nodeId) => $emit('convert', content, nodeId)"
            @changed="$emit('changed')"
          />
        </UiPopover>
          <InlineRichMark v-else :text="segment.text" :marks="segment.marks" />
        </template>
      </component>
    </template>
    <slot name="before-block" :position="richBlocks.length" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermDocument, TermDocumentBlock, TermDocumentMark } from '~/data/terms'
import type { TermQuestionSummary } from '~/types/term-activity'

type AnnotationState = 'waiting' | 'answered' | 'resolved' | 'compose'
interface AnchorGroup {
  key: string
  quote: string
  rangeStart?: number
  rangeEnd?: number
  questions: TermQuestionSummary[]
  compose?: boolean
  edit?: boolean
  state: AnnotationState
}
interface Segment {
  text: string
  anchor?: AnchorGroup
  marks?: TermDocumentMark[]
}
interface RichBlock {
  key: string
  type: TermDocumentBlock['type']
  text: string
  attrs?: Record<string, string>
  paragraphIndex?: number
  position: number
  markRanges: Array<{ start: number; end: number; marks: TermDocumentMark[] }>
}
type RenderRow =
  | { key: string; kind: 'divider'; position: number; block: RichBlock }
  | { key: string; kind: 'block'; position: number; block: RichBlock }
  | { key: string; kind: 'bullet-list' | 'numbered-list'; position: number; blocks: RichBlock[] }

const props = defineProps<{
  questions: TermQuestionSummary[]
  fallbackQuote: string
  body: string[]
  document?: TermDocument
  selectedQuestionId?: string
  termSlug: string
  composer?: { nodeId: string; excerpt: string; rangeStart?: number; rangeEnd?: number }
  editComposer?: { nodeId: string; excerpt: string; rangeStart?: number; rangeEnd?: number }
}>()
const emit = defineEmits<{
  convert: [content: string, nodeId: string]
  created: [question: TermQuestionSummary]
  'cancel-compose': []
  'cancel-edit': []
  changed: []
}>()

const activeAnchorKey = ref('')
const pinnedAnchorKey = ref('')
const openedComposerKey = ref('')
const composerIdentity = computed(() => props.composer
  ? `${props.composer.nodeId}:${props.composer.rangeStart ?? ''}:${props.composer.rangeEnd ?? ''}:${props.composer.excerpt}`
  : props.editComposer
    ? `edit:${props.editComposer.nodeId}:${props.editComposer.rangeStart ?? ''}:${props.editComposer.rangeEnd ?? ''}:${props.editComposer.excerpt}`
    : '')
const bodyText = computed(() => props.body.join('\n\n'))
const richBlocks = computed<RichBlock[]>(() => {
  if (!props.document?.content?.length) {
    return props.body.map((text, paragraphIndex) => ({
      key: `paragraph-${paragraphIndex}`,
      type: 'paragraph',
      text,
      position: paragraphIndex,
      paragraphIndex,
      markRanges: [],
    }))
  }
  let paragraphIndex = 0
  return props.document.content.map((block, index) => {
    if (block.type === 'divider') {
      return { key: `divider-${index}`, type: block.type, text: '', attrs: block.attrs, position: index, markRanges: [] }
    }
    let cursor = 0
    const markRanges = (block.content || []).map((leaf) => {
      const start = cursor
      cursor += leaf.text.length
      return {
        start,
        end: cursor,
        marks: leaf.marks || [],
      }
    })
    const value = {
      key: `${block.type}-${index}`,
      type: block.type,
      text: (block.content || []).map(leaf => leaf.text).join(''),
      attrs: block.attrs,
      position: index,
      paragraphIndex,
      markRanges,
    }
    paragraphIndex += 1
    return value
  })
})
const renderRows = computed<RenderRow[]>(() => {
  const rows: RenderRow[] = []
  for (const block of richBlocks.value) {
    if (block.type === 'divider') {
      rows.push({ key: block.key, kind: 'divider', position: block.position, block })
      continue
    }
    if (block.type !== 'bullet' && block.type !== 'numbered') {
      rows.push({ key: block.key, kind: 'block', position: block.position, block })
      continue
    }
    const kind = block.type === 'numbered' ? 'numbered-list' : 'bullet-list'
    const previous = rows.at(-1)
    if (previous?.kind === kind) previous.blocks.push(block)
    else rows.push({ key: `list-${block.key}`, kind, position: block.position, blocks: [block] })
  }
  return rows
})
const groups = computed<AnchorGroup[]>(() => {
  const values = new Map<string, TermQuestionSummary[]>()
  for (const question of props.questions) {
    const quote = String(question.quoteSnapshot || props.fallbackQuote).trim()
    const key = validRange(question.rangeStart, question.rangeEnd, quote)
      ? `range:${question.rangeStart}:${question.rangeEnd}`
      : `quote:${quote}`
    values.set(key, [...(values.get(key) || []), question])
  }
  return [...values.entries()].map(([key, questions]) => {
    const first = questions[0]!
    const quote = String(first.quoteSnapshot || props.fallbackQuote).trim()
    const ranged = validRange(first.rangeStart, first.rangeEnd, quote)
    return {
      key,
      quote,
      rangeStart: ranged ? first.rangeStart : undefined,
      rangeEnd: ranged ? first.rangeEnd : undefined,
      questions,
      state: annotationState(questions),
    }
  })
})
const anchors = computed<AnchorGroup[]>(() => {
  const values = groups.value.map(group => ({ ...group }))
  const activeComposer = props.composer || props.editComposer
  if (!activeComposer) return values
  const editing = Boolean(props.editComposer)
  const ranged = validRange(activeComposer.rangeStart, activeComposer.rangeEnd, activeComposer.excerpt)
  const match = values.find(group => ranged
    ? group.rangeStart === activeComposer.rangeStart && group.rangeEnd === activeComposer.rangeEnd
    : group.quote === activeComposer.excerpt)
  if (match) {
    if (editing) match.edit = true
    else match.compose = true
    match.state = 'compose'
    return values
  }
  return [...values, {
    key: editing ? '__edit-composer' : '__question-composer',
    quote: activeComposer.excerpt,
    rangeStart: ranged ? activeComposer.rangeStart : undefined,
    rangeEnd: ranged ? activeComposer.rangeEnd : undefined,
    questions: [],
    compose: !editing,
    edit: editing,
    state: 'compose',
  }]
})
const unmatchedAnchors = computed(() => anchors.value.filter(anchor =>
  !validRange(anchor.rangeStart, anchor.rangeEnd, anchor.quote) && !bodyText.value.includes(anchor.quote)))
const selectedUnmatchedAnchors = computed(() => {
  return unmatchedAnchors.value.filter(anchor =>
    anchor.compose || anchor.edit
    || Boolean(props.selectedQuestionId
      && anchor.questions.some(question => question.publicId === props.selectedQuestionId)))
})

const AnnotationMark = defineComponent({
  props: {
    anchor: { type: Object as PropType<AnchorGroup>, required: true },
    text: { type: String, required: true },
    marks: { type: Array as PropType<TermDocumentMark[]>, default: () => [] },
  },
  setup(componentProps) {
    const answerCount = computed(() => componentProps.anchor.questions.reduce((sum, question) => sum + question.answerCount, 0))
    const pinText = computed(() => componentProps.anchor.edit
      ? '✎'
      : componentProps.anchor.compose ? '+' : String(answerCount.value || componentProps.anchor.questions.length))
    const label = computed(() => componentProps.anchor.edit
      ? '修改这句话'
      : componentProps.anchor.compose
        ? '写下针对这句话的问题'
        : `查看 ${componentProps.anchor.questions.length} 个问题`)
    return () => h('span', {
      class: 'question-hover-anchor',
      onClick: (event: MouseEvent) => {
        event.stopPropagation()
        pinAnchor(componentProps.anchor.key)
      },
    }, [
      h('mark', { class: ['question-anchor', `question-anchor--${componentProps.anchor.state}`] }, [
        h(InlineRichMark, { text: componentProps.text, marks: componentProps.marks }),
      ]),
      h('button', {
        type: 'button',
        class: ['question-pin', `question-pin--${componentProps.anchor.state}`],
        'aria-label': label.value,
        onClick: (event: MouseEvent) => {
          event.stopPropagation()
          pinAnchor(componentProps.anchor.key)
        },
      }, pinText.value),
    ])
  },
})

const InlineRichMark = defineComponent({
  props: {
    text: { type: String, required: true },
    marks: { type: Array as PropType<TermDocumentMark[]>, default: () => [] },
  },
  setup(componentProps) {
    return () => {
      const slug = termLinkSlug(componentProps.marks)
      if (slug) {
        return h(resolveComponent('NuxtLink'), {
          to: `/${slug}`,
          class: ['term-rich-mark--term-link', ...markClasses(componentProps.marks)],
          onClick: (event: MouseEvent) => event.stopPropagation(),
        }, () => componentProps.text)
      }
      return h('span', { class: markClasses(componentProps.marks) }, componentProps.text)
    }
  },
})

function segments(block: RichBlock): Segment[] {
  const paragraph = block.text
  const paragraphIndex = block.paragraphIndex || 0
  const paragraphStart = props.body.slice(0, paragraphIndex).reduce((total, value) => total + value.length + 2, 0)
  const candidates = anchors.value.flatMap(anchor => {
    if (validRange(anchor.rangeStart, anchor.rangeEnd, anchor.quote)) {
      const start = Math.max(0, anchor.rangeStart! - paragraphStart)
      const end = Math.min(paragraph.length, anchor.rangeEnd! - paragraphStart)
      return start < end ? [{ start, end, anchor }] : []
    }
    const start = paragraph.indexOf(anchor.quote)
    return start >= 0 ? [{ start, end: start + anchor.quote.length, anchor }] : []
  }).sort((a, b) => a.start - b.start || b.end - a.end)
  const boundaries = new Set<number>([0, paragraph.length])
  for (const candidate of candidates) {
    boundaries.add(candidate.start)
    boundaries.add(candidate.end)
  }
  for (const range of block.markRanges) {
    boundaries.add(range.start)
    boundaries.add(range.end)
  }
  const points = [...boundaries].filter(value => value >= 0 && value <= paragraph.length).sort((a, b) => a - b)
  const result: Segment[] = []
  for (let index = 0; index < points.length - 1; index++) {
    const start = points[index]!
    const end = points[index + 1]!
    if (start === end) continue
    const anchor = candidates.find(candidate => candidate.start <= start && candidate.end >= end)?.anchor
    const marks = block.markRanges.find(range => range.start <= start && range.end >= end)?.marks || []
    result.push({ text: paragraph.slice(start, end), anchor, marks })
  }
  return result.length ? result : [{ text: paragraph }]
}
function blockTag(block: RichBlock) {
  if (block.type === 'heading') return Number(block.attrs?.level || 3) >= 4 ? 'h4' : 'h3'
  if (block.type === 'quote') return 'blockquote'
  if (block.type === 'callout') return 'aside'
  return 'p'
}
function singleBlock(row: RenderRow) {
  return 'block' in row ? row.block : row.blocks[0]!
}
function blockClasses(block: RichBlock) {
  return [
    'term-rich-block',
    `term-rich-block--${block.type}`,
    block.type === 'callout' ? `term-rich-block--${block.attrs?.tone || 'note'}` : '',
    block.type === 'quote' && block.attrs?.variant === 'agent-prompt' ? 'term-rich-block--agent-prompt' : '',
  ]
}
function markClasses(marks: TermDocumentMark[] = []) {
  return marks.filter(mark => mark.type !== 'term-link').map(mark => `term-rich-mark--${mark.type}`)
}
function termLinkSlug(marks: TermDocumentMark[] = []) {
  const slug = marks.find(mark => mark.type === 'term-link')?.attrs?.slug?.trim() || ''
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : ''
}
function validRange(start?: number, end?: number, quote?: string) {
  const valid = Number.isInteger(start) && Number.isInteger(end) && Number(start) >= 0
    && Number(end) > Number(start) && Number(end) <= bodyText.value.length
  if (!valid || !quote) return valid
  return bodyText.value.slice(Number(start), Number(end)).trim() === quote.trim()
}
function annotationState(questions: TermQuestionSummary[]): AnnotationState {
  if (questions.length && questions.every(question => question.status === 'RESOLVED')) return 'resolved'
  if (questions.some(question => question.answerCount > 0)) return 'answered'
  return 'waiting'
}
function setAnchorOpen(key: string, open: boolean) {
  if (pinnedAnchorKey.value) {
    if (open && key === pinnedAnchorKey.value) activeAnchorKey.value = key
    return
  }
  if (open) activeAnchorKey.value = key
  else if (activeAnchorKey.value === key) activeAnchorKey.value = ''
}
function pinAnchor(key: string) {
  pinnedAnchorKey.value = key
  activeAnchorKey.value = key
}
function closeAnchor(key: string) {
  if (activeAnchorKey.value === key) activeAnchorKey.value = ''
  if (pinnedAnchorKey.value === key) pinnedAnchorKey.value = ''
}
function cancelComposer() {
  activeAnchorKey.value = ''
  pinnedAnchorKey.value = ''
  emit('cancel-compose')
}
function revealSelectedQuestion(publicId?: string) {
  if (!publicId) return
  const group = groups.value.find(item => item.questions.some(question => question.publicId === publicId))
  if (group) pinAnchor(group.key)
}
function revealComposer() {
  if (!props.composer && !props.editComposer) return
  const anchor = anchors.value.find(item => item.compose || item.edit)
  if (!anchor) return
  openedComposerKey.value = anchor.key
  pinAnchor(anchor.key)
}
watch(() => props.selectedQuestionId, revealSelectedQuestion, { immediate: true })
watch(composerIdentity, identity => {
  if (!identity) {
    if (activeAnchorKey.value === openedComposerKey.value) activeAnchorKey.value = ''
    if (pinnedAnchorKey.value === openedComposerKey.value) pinnedAnchorKey.value = ''
    openedComposerKey.value = ''
    return
  }
  activeAnchorKey.value = ''
  pinnedAnchorKey.value = ''
  nextTick(revealComposer)
}, { immediate: true })
</script>

<style scoped>
.term-rich-content {
  display: flow-root;
}

.term-rich-block {
  margin: 0;
  color: var(--ui-text-secondary);
  font-size: 1.02rem;
  line-height: 1.75;
  text-wrap: pretty;
}

.term-rich-block + .term-rich-block {
  margin-top: .75rem;
}

.term-rich-block--heading {
  margin-top: 2rem;
  color: var(--ui-text);
  font-size: clamp(1.14rem, 1.6vw, 1.35rem);
  font-weight: 750;
  letter-spacing: -.02em;
  line-height: 1.45;
}

.term-rich-block--heading + .term-rich-block {
  margin-top: .65rem;
}

.term-rich-list {
  margin: .8rem 0;
  padding-left: 1.45rem;
  color: var(--ui-text-secondary);
  font-size: 1.02rem;
  line-height: 1.75;
}

.term-rich-list--bullet {
  list-style: disc;
}

.term-rich-list--numbered {
  list-style: decimal;
}

.term-rich-list__item {
  padding-left: .15rem;
}

.term-rich-list__item + .term-rich-list__item {
  margin-top: .4rem;
}

.term-rich-list::marker,
.term-rich-list__item::marker {
  color: var(--ui-text-muted);
}

.term-rich-block + .term-rich-list,
.term-rich-list + .term-rich-block {
  margin-top: .75rem;
}

.term-rich-block--quote {
  margin-block: .8rem;
  padding: .2rem 0 .2rem 1rem;
  border-left: 3px solid var(--ui-action);
  border-radius: 0;
  background: transparent;
  color: var(--ui-text-secondary);
  font-size: 1.02rem;
  font-weight: 400;
  line-height: 1.75;
}

.term-rich-block--agent-prompt {
  position: relative;
  margin-block: 1rem 1.6rem;
  padding: 1.25rem 1.4rem 1.25rem 2.45rem;
  border: 1px solid var(--ui-border);
  border-radius: 1rem;
  background: var(--ui-surface);
  box-shadow: var(--ui-shadow-panel);
  color: var(--ui-text);
}

.term-rich-block--agent-prompt::before {
  position: absolute;
  top: .35rem;
  left: 1rem;
  color: var(--ui-action);
  content: '“';
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
}

.term-rich-block--agent-prompt::after {
  position: absolute;
  bottom: -.48rem;
  left: 1.6rem;
  width: .9rem;
  height: .9rem;
  border-right: 1px solid var(--ui-border);
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-surface);
  content: '';
  transform: rotate(45deg);
}

.term-rich-block--callout {
  position: relative;
  margin-block: 1.4rem;
  padding: 2.9rem 1.25rem 1.15rem;
  border: 1px solid color-mix(in srgb, var(--ui-action) 18%, var(--ui-border));
  border-radius: 1rem;
  background: color-mix(in srgb, var(--ui-action-soft) 45%, var(--ui-surface));
  color: var(--ui-text-secondary);
}

.term-rich-block--callout::before {
  position: absolute;
  top: 1rem;
  left: 1.25rem;
  color: var(--ui-action);
  content: attr(data-rich-title);
  font-size: .76rem;
  font-weight: 800;
  letter-spacing: .04em;
}

.term-rich-block--tip {
  border-color: color-mix(in srgb, var(--ui-success) 28%, var(--ui-border));
  background: color-mix(in srgb, var(--ui-success) 7%, var(--ui-surface));
}

.term-rich-block--tip::before {
  color: var(--ui-success);
}

.term-rich-block--warning {
  border-color: color-mix(in srgb, var(--ui-warning) 28%, var(--ui-border));
  background: color-mix(in srgb, var(--ui-warning) 8%, var(--ui-surface));
}

.term-rich-block--warning::before {
  color: var(--ui-warning);
}

.term-rich-block--tip {
  border-color: color-mix(in srgb, var(--ui-action) 20%, var(--ui-border));
  background: color-mix(in srgb, var(--ui-action-soft) 34%, var(--ui-surface));
}

.term-rich-block--tip::before {
  color: var(--ui-action);
}

.term-rich-divider {
  margin: 2rem 0;
  border: 0;
  border-top: 1px solid var(--ui-border);
}

.term-rich-mark--bold {
  color: var(--ui-text);
  font-weight: 750;
}

.term-rich-mark--italic {
  color: var(--ui-text);
  font-style: italic;
}

.term-rich-mark--underline {
  text-decoration: underline;
  text-underline-offset: .16em;
}

.term-rich-mark--strike {
  text-decoration: line-through;
}

.term-rich-mark--highlight {
  margin-inline: .08em;
  padding: .08em .25em;
  border-radius: .3em;
  background: var(--ui-action-soft);
  color: var(--ui-action);
  font-weight: 700;
}

.term-rich-mark--code {
  padding: .12em .34em;
  border: 1px solid var(--ui-border);
  border-radius: .35em;
  background: var(--ui-surface-muted);
  color: var(--ui-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: .88em;
}

.term-rich-mark--term-link {
  color: var(--ui-action);
  font-weight: 700;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--ui-action) 35%, transparent);
  text-underline-offset: .18em;
}

@media (max-width: 640px) {
  .term-rich-block {
    font-size: .98rem;
    line-height: 1.72;
  }
  .term-rich-list {
    font-size: .98rem;
    line-height: 1.72;
  }
  .term-rich-block--callout {
    padding-inline: 1rem;
  }
}
</style>
