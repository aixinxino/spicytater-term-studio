import { computed } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { TermSection } from '~/data/terms'

interface SelectedTermText {
  nodeId: string
  excerpt: string
  rangeStart?: number
  rangeEnd?: number
  wholeSection?: boolean
}

interface TermSectionSelectionOptions {
  sections: MaybeRefOrGetter<TermSection[]>
  onQuestion: (selection: SelectedTermText) => void
  onEdit: (selection: SelectedTermText) => void
}

export function useTermSectionSelection(options: TermSectionSelectionOptions) {
  const selectedText = ref<SelectedTermText>()
  const contextTarget = ref<SelectedTermText>()
  const contextMenu = reactive({ open: false, x: 0, y: 0 })
  const selectionHandle = reactive({ open: false, x: 0, y: 0 })
  const contextOptions = computed(() => {
    const target = contextTarget.value
    const scope = target?.wholeSection ? '这一节' : target?.rangeStart !== undefined ? '这句话' : '这一段'
    return [
      { key: 'question', label: `提问${scope}` },
      { key: 'edit', label: `修改${scope}` },
      { type: 'divider', key: 'divider' },
      { key: 'copy', label: `复制${scope}` },
    ]
  })

  function captureSelection(event: MouseEvent, nodeId: string) {
    if (usesNativeContextMenu(event.target)) return
    const selection = window.getSelection()
    const excerpt = selection?.toString().trim()
    const sectionElement = document.getElementById(`node-${nodeId}`)
    if (!selection || !excerpt || !sectionElement || selection.rangeCount === 0) {
      selectedText.value = undefined
      selectionHandle.open = false
      return
    }
    const range = selection.getRangeAt(0)
    if (!sectionElement.contains(range.startContainer) || !sectionElement.contains(range.endContainer)) return
    const startParagraph = parentElement(range.startContainer)?.closest<HTMLElement>('[data-term-paragraph-index]')
    const endParagraph = parentElement(range.endContainer)?.closest<HTMLElement>('[data-term-paragraph-index]')
    const section = toValue(options.sections).find(item => item.nodeId === nodeId)
    if (!startParagraph || !endParagraph || !section) {
      selectedText.value = { nodeId, excerpt }
      showSelectionHandle(range)
      event.preventDefault()
      return
    }
    const startIndex = Number(startParagraph.dataset.termParagraphIndex)
    const endIndex = Number(endParagraph.dataset.termParagraphIndex)
    const rangeStart = paragraphBaseOffset(section, startIndex)
      + textOffset(startParagraph, range.startContainer, range.startOffset)
    const rangeEnd = paragraphBaseOffset(section, endIndex)
      + textOffset(endParagraph, range.endContainer, range.endOffset)
    selectedText.value = { nodeId, excerpt, rangeStart, rangeEnd }
    showSelectionHandle(range)
    event.preventDefault()
  }

  function openContextMenu(event: MouseEvent, section: TermSection) {
    if (usesNativeContextMenu(event.target)) return
    event.preventDefault()
    captureSelection(event, section.nodeId)
    contextTarget.value = selectedText.value?.nodeId === section.nodeId
      ? selectedText.value
      : targetAtPointer(event, section)
    contextMenu.x = event.clientX
    contextMenu.y = event.clientY
    contextMenu.open = true
    selectionHandle.open = false
  }

  function openSelectionMenu() {
    if (!selectedText.value) return
    contextTarget.value = selectedText.value
    contextMenu.x = selectionHandle.x
    contextMenu.y = selectionHandle.y + 36
    contextMenu.open = true
    selectionHandle.open = false
  }

  async function handleContextAction(key: string) {
    const target = contextTarget.value
    const section = toValue(options.sections).find(item => item.nodeId === target?.nodeId)
    if (!target || !section) return
    if (key === 'question') {
      options.onQuestion({
        ...target,
        excerpt: target.wholeSection ? defaultExcerpt(section) : target.excerpt,
      })
    } else if (key === 'edit') {
      options.onEdit(target)
    } else if (key === 'copy') {
      await copyText(target.excerpt)
    }
  }

  function showSelectionHandle(range: Range) {
    const rects = range.getClientRects()
    const rect = rects[rects.length - 1] || range.getBoundingClientRect()
    selectionHandle.x = Math.max(8, Math.min(window.innerWidth - 42, rect.right - 17))
    selectionHandle.y = rect.top >= 50 ? rect.top - 42 : Math.min(window.innerHeight - 42, rect.bottom + 6)
    selectionHandle.open = true
  }

  return {
    selectedText,
    contextMenu,
    selectionHandle,
    contextOptions,
    captureSelection,
    openContextMenu,
    openSelectionMenu,
    handleContextAction,
    defaultExcerpt,
  }
}

function defaultExcerpt(section: TermSection) {
  const paragraph = section.body[0] || section.title
  return paragraph.match(/^.*?[。！？；]/)?.[0] || paragraph.slice(0, 48)
}

function targetAtPointer(event: MouseEvent, section: TermSection): SelectedTermText {
  const paragraph = (event.target as Element | null)?.closest<HTMLElement>('[data-term-paragraph-index]')
  const paragraphIndex = Number(paragraph?.dataset.termParagraphIndex)
  if (paragraph && Number.isInteger(paragraphIndex) && section.body[paragraphIndex] !== undefined) {
    const excerpt = section.body[paragraphIndex]!
    const rangeStart = paragraphBaseOffset(section, paragraphIndex)
    return { nodeId: section.nodeId, excerpt, rangeStart, rangeEnd: rangeStart + excerpt.length }
  }
  return { nodeId: section.nodeId, excerpt: section.body.join('\n\n'), wholeSection: true }
}

function usesNativeContextMenu(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest(
    'input, textarea, select, option, a, button, pre, code, [contenteditable="true"], [role="textbox"], [data-term-context-ignore]',
  ))
}

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return
    } catch {}
  }
  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

function parentElement(node: Node) {
  return node instanceof Element ? node : node.parentElement
}

function paragraphBaseOffset(section: TermSection, paragraphIndex: number) {
  return section.body.slice(0, paragraphIndex).reduce((total, paragraph) => total + paragraph.length + 2, 0)
}

function textOffset(paragraph: HTMLElement, container: Node, offset: number) {
  if (container instanceof Text) {
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
    let total = 0
    let current = walker.nextNode()
    while (current) {
      const text = current as Text
      if (!text.parentElement?.closest('.question-pin')) {
        if (text === container) return total + Math.min(offset, text.length)
        total += text.length
      }
      current = walker.nextNode()
    }
  }
  const prefix = document.createRange()
  prefix.selectNodeContents(paragraph)
  prefix.setEnd(container, offset)
  return prefix.toString().length
}
