<template>
  <div data-term-context-ignore>
    <p class="rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2 text-sm leading-6 text-[var(--ui-text-secondary)]">
      按住带手柄的章节，将它拖到目录中的新位置。
    </p>

    <UiFormField class="mt-4" label="拖动章节到新位置" :error="message">
      <div class="overflow-hidden rounded-[var(--ui-radius-control)] border border-[var(--ui-border)]">
        <div class="flex items-center gap-2 border-b border-[var(--ui-border)] bg-[var(--ui-surface-muted)] px-4 py-3">
          <UiIcon class="text-[var(--ui-action)]"><ListTree /></UiIcon>
          <strong class="text-sm">本文目录</strong>
          <small class="ml-auto text-xs text-[var(--ui-text-muted)]">拖到目标章节的上方或下方</small>
        </div>
        <TransitionGroup
          name="term-move"
          tag="div"
          class="grid max-h-72 gap-1 overflow-y-auto p-2"
          aria-label="可拖动的本文目录"
        >
          <div
            v-for="entry in directoryEntries"
            :key="entry.section.nodeId"
            :draggable="entry.current"
            :aria-disabled="entry.dropDisabled || undefined"
            class="grid min-h-11 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-[var(--ui-radius-control)] px-3 py-2 text-left transition"
            :class="[
              entry.section.level === 2 ? 'ml-6' : '',
              entry.current
                ? 'cursor-grab bg-[var(--ui-action-soft)] text-[var(--ui-action)] active:cursor-grabbing'
                : entry.dropDisabled
                  ? 'bg-[var(--ui-surface-muted)] text-[var(--ui-text-muted)] opacity-55'
                  : 'relative hover:bg-[var(--ui-surface-muted)]',
            ]"
            @dragstart="startDrag($event, entry)"
            @dragover.prevent="updateDropTarget($event, entry)"
            @drop.prevent="finishDrop(entry)"
            @dragend="endDrag()"
          >
            <span
              v-if="dropIndicator?.nodeId === entry.section.nodeId && dropIndicator.edge === 'before'"
              class="pointer-events-none absolute inset-x-2 top-0 h-0.5 -translate-y-1/2 bg-[var(--ui-action)]"
            ></span>
            <span class="text-right text-xs tabular-nums text-[var(--ui-text-muted)]">{{ entry.number }}</span>
            <strong class="min-w-0 truncate text-sm">{{ entry.section.title }}</strong>
            <span v-if="entry.current" class="flex items-center gap-1">
              <UiBadge tone="primary">当前位置</UiBadge>
              <UiIcon><GripVertical /></UiIcon>
            </span>
            <UiIcon v-else-if="!entry.dropDisabled" class="shrink-0 text-[var(--ui-text-muted)]"><MoveVertical /></UiIcon>
            <span
              v-if="dropIndicator?.nodeId === entry.section.nodeId && dropIndicator.edge === 'after'"
              class="pointer-events-none absolute inset-x-2 bottom-0 h-0.5 translate-y-1/2 bg-[var(--ui-action)]"
            ></span>
          </div>
        </TransitionGroup>
      </div>
    </UiFormField>

    <div
      v-if="selectedDrop"
      class="mt-4 rounded-[var(--ui-radius-control)] bg-[var(--ui-success-soft)] px-4 py-3 text-sm leading-6 text-[var(--ui-text-secondary)]"
    >
      调整后：<strong class="text-[var(--ui-text)]">{{ selectedDrop.preview }}</strong>
    </div>

    <div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <UiButton variant="secondary" :disabled="submitting" @click="$emit('cancel')">取消</UiButton>
      <UiButton :disabled="!selectedDrop" :loading="submitting" @click="submit">
        {{ selectedDrop ? '提交位置建议' : '先拖动到新位置' }}
      </UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import GripVertical from 'lucide-vue-next/dist/esm/icons/grip-vertical.js'
import ListTree from 'lucide-vue-next/dist/esm/icons/list-tree.js'
import MoveVertical from 'lucide-vue-next/dist/esm/icons/move-vertical.js'
import type { TermSection } from '~/data/terms'
import { termContentNumbers } from '~/utils/term-section-numbering'

const props = defineProps<{
  termSlug: string
  baseVersion: number
  section: TermSection
  sections: TermSection[]
}>()
const emit = defineEmits<{ cancel: []; created: [publicId: string] }>()
const { message, submitting, submitProposal } = useTermProposalSubmission(() => props.termSlug)
const child = computed(() => props.section.level === 2)
const activeDropChoice = computed(() => {
  if (!dragging.value || !dropIndicator.value) return selectedDrop.value
  const target = props.sections.find(section => section.nodeId === dropIndicator.value?.nodeId)
  return target ? dropChoice(target, dropIndicator.value.edge) : selectedDrop.value
})
const previewSections = computed(() => reorderedSections(activeDropChoice.value))
const sectionNumbers = computed(() => termContentNumbers(previewSections.value))
const directoryEntries = computed(() => previewSections.value.map(section => ({
  section,
  number: sectionNumbers.value.get(section.nodeId) || '',
  current: section.nodeId === props.section.nodeId,
  dropDisabled: section.nodeId === props.section.nodeId
    || (!child.value && (section.level === 2 || section.parentNodeId === props.section.nodeId)),
})))

interface DirectoryEntry {
  section: TermSection
  current: boolean
  dropDisabled: boolean
}
interface DropChoice {
  nodeId: string
  edge: 'before' | 'after'
  position: { parentNodeId?: string; beforeNodeId?: string; afterNodeId?: string }
  preview: string
}
const dragging = ref(false)
const dropIndicator = ref<{ nodeId: string; edge: 'before' | 'after' }>()
const selectedDrop = ref<DropChoice>()

function startDrag(event: DragEvent, entry: DirectoryEntry) {
  if (!entry.current) return
  dragging.value = true
  selectedDrop.value = undefined
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', props.section.nodeId)
  }
}
function updateDropTarget(event: DragEvent, entry: DirectoryEntry) {
  if (!dragging.value) {
    dropIndicator.value = undefined
    return
  }
  // 实时重排后，被拖章节可能移动到指针下方。此时保留最后一个有效
  // 插入点，避免浏览器转而向当前章节派发 dragover 后目录立即弹回。
  if (entry.current || entry.dropDisabled) return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const edge = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
  dropIndicator.value = { nodeId: entry.section.nodeId, edge }
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
}
function finishDrop(entry: DirectoryEntry) {
  const indicator = dropIndicator.value
  if (!dragging.value || !indicator) return endDrag()
  const target = entry.current || entry.dropDisabled
    ? props.sections.find(section => section.nodeId === indicator.nodeId)
    : entry.section
  if (!target) return endDrag()
  selectedDrop.value = dropChoice(target, indicator.edge)
  endDrag(false)
}
function endDrag(clearSelection = false) {
  dragging.value = false
  dropIndicator.value = undefined
  if (clearSelection) selectedDrop.value = undefined
}
function dropChoice(target: TermSection, edge: 'before' | 'after'): DropChoice {
  if (!child.value) {
    return {
      nodeId: target.nodeId,
      edge,
      position: edge === 'before' ? { beforeNodeId: target.nodeId } : { afterNodeId: target.nodeId },
      preview: `「${props.section.title}」将移动到「${target.title}」${edge === 'before' ? '之前' : '之后'}`,
    }
  }
  if (target.level === 2) {
    const parent = props.sections.find(item => item.nodeId === target.parentNodeId)
    return {
      nodeId: target.nodeId,
      edge,
      position: {
        parentNodeId: target.parentNodeId,
        ...(edge === 'before' ? { beforeNodeId: target.nodeId } : { afterNodeId: target.nodeId }),
      },
      preview: `「${props.section.title}」将放到「${target.title}」${edge === 'before' ? '之前' : '之后'}${parent ? `，归入「${parent.title}」` : ''}`,
    }
  }
  const siblings = props.sections.filter(item =>
    item.level === 2
    && item.parentNodeId === target.nodeId
    && item.nodeId !== props.section.nodeId)
  const reference = edge === 'before' ? siblings[0] : siblings.at(-1)
  return {
    nodeId: target.nodeId,
    edge,
    position: {
      parentNodeId: target.nodeId,
      ...(reference
        ? edge === 'before'
          ? { beforeNodeId: reference.nodeId }
          : { afterNodeId: reference.nodeId }
        : {}),
    },
    preview: `「${props.section.title}」将放到大章节「${target.title}」的${edge === 'before' ? '开头' : '末尾'}`,
  }
}

function reorderedSections(choice?: DropChoice) {
  if (!choice) return props.sections
  const source = props.sections.find(item => item.nodeId === props.section.nodeId)
  const target = props.sections.find(item => item.nodeId === choice.nodeId)
  if (!source || !target) return props.sections

  if (!child.value) {
    const sourceGroup = props.sections.filter(item =>
      item.nodeId === source.nodeId || item.parentNodeId === source.nodeId)
    const sourceIds = new Set(sourceGroup.map(item => item.nodeId))
    const remaining = props.sections.filter(item => !sourceIds.has(item.nodeId))
    const targetIndex = remaining.findIndex(item => item.nodeId === target.nodeId)
    if (targetIndex < 0) return props.sections
    let insertIndex = targetIndex
    if (choice.edge === 'after') {
      insertIndex += 1
      while (insertIndex < remaining.length && remaining[insertIndex]?.parentNodeId === target.nodeId) {
        insertIndex += 1
      }
    }
    return [
      ...remaining.slice(0, insertIndex),
      ...sourceGroup,
      ...remaining.slice(insertIndex),
    ]
  }

  const remaining = props.sections.filter(item => item.nodeId !== source.nodeId)
  const moved = {
    ...source,
    parentNodeId: target.level === 2 ? target.parentNodeId : target.nodeId,
    level: 2,
  }
  const targetIndex = remaining.findIndex(item => item.nodeId === target.nodeId)
  if (targetIndex < 0) return props.sections

  let insertIndex = targetIndex
  if (target.level === 2) {
    if (choice.edge === 'after') insertIndex += 1
  } else {
    insertIndex += 1
    if (choice.edge === 'after') {
      while (insertIndex < remaining.length && remaining[insertIndex]?.parentNodeId === target.nodeId) {
        insertIndex += 1
      }
    }
  }
  return [
    ...remaining.slice(0, insertIndex),
    moved,
    ...remaining.slice(insertIndex),
  ]
}

async function submit() {
  if (!selectedDrop.value) return
  const result = await submitProposal({
    baseVersion: props.baseVersion,
    reason: `根据目录拖拽调整「${props.section.title}」的位置：${selectedDrop.value.preview}。`,
    units: [{
      operation: 'MOVE',
      nodeId: props.section.nodeId,
      position: selectedDrop.value.position,
    }],
  }, '提交失败，请刷新目录后重试。')
  if (result) emit('created', result.publicId)
}
</script>
