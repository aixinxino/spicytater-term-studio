<template>
  <div class="space-y-10 sm:space-y-8">
    <section
      v-for="section in sections"
      :id="`node-${section.nodeId}`"
      :key="section.nodeId"
      class="group relative scroll-mt-24"
      :class="section.level === 2 ? 'ml-3 sm:ml-4' : ''"
      @mouseup="captureSelection($event, section.nodeId)"
      @contextmenu="openContextMenu($event, section)"
    >
      <div class="mb-4 flex items-start justify-between gap-4 sm:mb-3">
        <div>
          <component
            :is="section.level === 2 ? 'h3' : 'h2'"
            class="flex items-baseline gap-2 font-bold"
            :class="section.level === 2 ? 'text-xl' : 'text-2xl'"
          >
            <span class="shrink-0 text-[.72em] font-semibold tabular-nums text-[var(--ui-action)]">
              {{ sectionNumbers.get(section.nodeId) }}
            </span>
            <span>{{ section.title }}</span>
          </component>
        </div>
      </div>
      <ContributionHighlight
        :contributions="section.contributions"
        :highlighted="hasActiveHighlight(section)"
      >
        <QuestionHighlight
          :questions="nodeQuestions(section.nodeId)"
          :fallback-quote="section.title"
          :body="section.body"
          :document="section.document"
          :selected-question-id="selectedQuestionId"
          :term-slug="termSlug"
          :composer="composerNodeId === section.nodeId ? {
            nodeId: section.nodeId,
            excerpt: composerExcerpt || section.title,
            rangeStart: composerRangeStart,
            rangeEnd: composerRangeEnd,
          } : undefined"
          :edit-composer="editNodeId === section.nodeId && editRangeStart !== undefined ? {
            nodeId: section.nodeId,
            excerpt: editExcerpt || section.title,
            rangeStart: editRangeStart,
            rangeEnd: editRangeEnd,
          } : undefined"
          @convert="(content, nodeId) => $emit('convert', content, nodeId)"
          @created="$emit('questionCreated', $event)"
          @cancel-compose="$emit('cancelQuestion')"
          @cancel-edit="$emit('cancelEdit')"
          @changed="$emit('questionChanged')"
        >
          <template #before-block="{ position }">
            <InteractiveDemoShell
              v-for="demo in demosAtPosition(section, Number(position))"
              :key="demo.nodeId"
              :term-slug="termSlug"
              :base-version="baseVersion"
              :demo-node-id="demo.nodeId"
              :title="demo.nodeId === 'component-states-demo' ? undefined : demo.title"
              :intro="demo.intro"
              :config="demo.config"
              :contributions="demo.contributions"
              :proposals="proposals"
              :highlighted-proposal-id="highlightedProposalId"
              @proposal-created="$emit('proposalCreated', $event)"
              @proposal-changed="$emit('proposalChanged')"
            />
          </template>
          <template #edit-composer>
            <div class="w-[min(46rem,calc(100vw-1.5rem))]">
              <div class="flex items-start justify-between gap-4 border-b border-[var(--ui-border)] px-4 py-3">
                <div class="min-w-0">
                  <p class="text-sm font-bold text-[var(--ui-text)]">修改这句话</p>
                  <p class="mt-1 truncate text-xs text-[var(--ui-text-muted)]">“{{ editExcerpt }}”</p>
                </div>
                <UiIconButton
                  label="关闭修改"
                  title="关闭"
                  size="sm"
                  variant="ghost"
                  @click="$emit('cancelEdit')"
                >
                  <X :size="16" aria-hidden="true" />
                </UiIconButton>
              </div>
              <TermInlineEditCard
                class="p-4"
                :term-slug="termSlug"
                :base-version="baseVersion"
                :node-id="section.nodeId"
                :module="section.module"
                :original-title="section.title"
                :original-text="section.editableText || section.body.join('\n\n')"
                :original-source="section.source"
                :original-document="section.document"
                :excerpt="editExcerpt"
                :range-start="editRangeStart"
                :range-end="editRangeEnd"
                :suggested-text="suggestedText"
                :suggested-reason="suggestedReason"
                @created="$emit('proposalCreated', $event)"
              />
            </div>
          </template>
        </QuestionHighlight>
      </ContributionHighlight>
      <aside
        v-if="section.takeaway"
        class="mt-5 rounded-2xl border border-[color-mix(in_srgb,var(--ui-action)_18%,var(--ui-border))] bg-[color-mix(in_srgb,var(--ui-action-soft)_45%,var(--ui-surface))] px-5 py-4 text-[var(--ui-text-secondary)]"
      >
        <p
          v-if="section.eyebrow"
          class="text-xs font-extrabold tracking-[.04em] text-[var(--ui-action)]"
        >
          {{ section.eyebrow }}
        </p>
        <p :class="section.eyebrow ? 'mt-3' : ''" class="font-semibold leading-7">{{ section.takeaway }}</p>
      </aside>
      <TermNodeActions
        :node-id="section.nodeId"
        :proposals="proposals"
        :highlighted-proposal-id="highlightedProposalId"
        :options="sectionOptions(section)"
        menu-label="正文操作"
        @refresh="$emit('proposalChanged')"
        @select="handleMobileAction($event, section)"
      />
      <UiDialog
        :show="editNodeId === section.nodeId && editRangeStart === undefined"
        :title="`修改「${section.title}」`"
        description="提交后进入社区评议，不会立即覆盖当前正文。"
        max-width="1180px"
        @update:show="closeEditDialog"
      >
        <TermInlineEditCard
          v-if="editNodeId === section.nodeId && editRangeStart === undefined"
          :term-slug="termSlug"
          :base-version="baseVersion"
          :node-id="section.nodeId"
          :module="section.module"
          :original-title="section.title"
          :original-text="section.editableText || section.body.join('\n\n')"
          :original-source="section.source"
          :original-document="section.document"
          :excerpt="editExcerpt"
          :range-start="editRangeStart"
          :range-end="editRangeEnd"
          :suggested-text="suggestedText"
          :suggested-reason="suggestedReason"
          @created="$emit('proposalCreated', $event)"
        />
      </UiDialog>
      <TermStructureActions
        v-if="section.module === 'MAIN_CONTENT' && editNodeId !== section.nodeId"
        :term-slug="termSlug"
        :base-version="baseVersion"
        :section="section"
        :sections="sections"
        :mode="structureModes[section.nodeId]"
        @update:mode="structureModes[section.nodeId] = $event"
        @created="$emit('proposalCreated', $event)"
      />
    </section>
    <UiContextMenu
      v-model:open="contextMenu.open"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :options="contextOptions"
      label="词条正文操作"
      @select="handleContextAction"
    />
    <TermSelectionHandle
      :open="selectionHandle.open"
      :x="selectionHandle.x"
      :y="selectionHandle.y"
      @activate="openSelectionMenu"
      @dismiss="selectionHandle.open = false"
    />
  </div>
</template><script setup lang="ts">
import { computed } from 'vue'
import X from 'lucide-vue-next/dist/esm/icons/x.js'
import type { TermSection } from '~/data/terms'
import type { TermProposalSummary, TermQuestionSummary } from '~/types/term-activity'
import { termContentNumbers } from '~/utils/term-section-numbering'
const emit = defineEmits<{
  question: [nodeId: string, excerpt: string, rangeStart?: number, rangeEnd?: number]
  edit: [nodeId: string, excerpt: string, rangeStart?: number, rangeEnd?: number]
  convert: [content: string, nodeId: string]
  questionCreated: [question: TermQuestionSummary]
  cancelQuestion: []
  questionChanged: []; proposalChanged: []
  proposalCreated: [publicId: string]
  cancelEdit: []
}>()
const props = defineProps<{
  sections: TermSection[]
  questions: TermQuestionSummary[]
  proposals: TermProposalSummary[]
  selectedQuestionId?: string
  termSlug: string
  composerNodeId?: string
  composerExcerpt?: string
  composerRangeStart?: number
  composerRangeEnd?: number
  baseVersion: number
  highlightedProposalId?: string
  editNodeId?: string
  editExcerpt?: string
  editRangeStart?: number
  editRangeEnd?: number
  suggestedText?: string
  suggestedReason?: string
}>()
const structureModes = reactive<Record<string, 'MAJOR' | 'CHILD' | 'MOVE' | 'ARCHIVE' | undefined>>({})
const sectionNumbers = computed(() => termContentNumbers(props.sections))
const {
  selectedText,
  contextMenu,
  selectionHandle,
  contextOptions,
  captureSelection,
  openContextMenu,
  openSelectionMenu,
  handleContextAction,
  defaultExcerpt,
} = useTermSectionSelection({
  sections: () => props.sections,
  onQuestion: selection => emit(
    'question',
    selection.nodeId,
    selection.excerpt,
    selection.rangeStart,
    selection.rangeEnd,
  ),
  onEdit: selection => emit(
    'edit',
    selection.nodeId,
    selection.excerpt,
    selection.rangeStart,
    selection.rangeEnd,
  ),
})
function sectionOptions(section: TermSection) {
  const options: Array<{ key: string; label?: string; type?: string }> = [
    { key: 'question', label: '提问这一节' },
    { key: 'edit', label: '修改这一节' },
  ]
  if (section.module !== 'MAIN_CONTENT') return options
  options.push({ type: 'divider', key: 'structure-divider' })
  if (section.level !== 2) {
    options.push(
      { key: 'add-child', label: '新增小章节' },
      { key: 'add-major', label: '在后面新增大章节' },
    )
  }
  if (moveTargets(section).length) options.push({ key: 'move', label: '调整位置' })
  if (canArchiveSection(section)) options.push({ key: 'archive', label: '建议归档' })
  return options
}
function nodeQuestions(nodeId: string) {
  return props.questions.filter(item => item.nodeId === nodeId)
}
function demosAtPosition(section: TermSection, position: number) {
  return (section.demos || []).filter(demo => Number(demo.position || 0) === position)
}
function hasActiveHighlight(section: TermSection) {
  return Boolean(section.contributions?.some(item => new Date(item.highlightUntil).getTime() > Date.now()))
}
function handleMobileAction(key: string, section: TermSection) {
  const selected = selectedText.value?.nodeId === section.nodeId ? selectedText.value : undefined
  if (key === 'question') {
    emit('question', section.nodeId, selected?.excerpt || defaultExcerpt(section), selected?.rangeStart, selected?.rangeEnd)
  } else if (key === 'edit') {
    emit('edit', section.nodeId, selected?.excerpt || section.body.join('\n\n'), selected?.rangeStart, selected?.rangeEnd)
  } else if (key === 'add-child') {
    structureModes[section.nodeId] = 'CHILD'
  } else if (key === 'add-major') {
    structureModes[section.nodeId] = 'MAJOR'
  } else if (key === 'move') {
    structureModes[section.nodeId] = 'MOVE'
  } else if (key === 'archive') {
    structureModes[section.nodeId] = 'ARCHIVE'
  }
}
function closeEditDialog(show: boolean) {
  if (!show) emit('cancelEdit')
}
function moveTargets(section: TermSection) {
  return props.sections.filter(item =>
    item.level !== 2
    && item.nodeId !== section.nodeId
    && item.nodeId !== section.parentNodeId)
}
function canArchiveSection(section: TermSection) {
  return section.level === 2
    || props.sections.some(item =>
      item.level !== 2
      && item.nodeId !== section.nodeId)
}
</script>
