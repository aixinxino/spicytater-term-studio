<template>
  <div class="term-rich-editor overflow-hidden rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-white">
    <div v-if="editable" class="term-rich-editor__toolbar flex flex-wrap items-center gap-1 border-b border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2">
      <button type="button" title="三级标题" aria-label="三级标题" :data-active="editor?.isActive('heading', { level: 3 })" @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()"><Heading3 :size="16" /></button>
      <button type="button" title="粗体" aria-label="粗体" :data-active="editor?.isActive('bold')" @click="editor?.chain().focus().toggleBold().run()"><Bold :size="16" /></button>
      <button type="button" title="斜体" aria-label="斜体" :data-active="editor?.isActive('italic')" @click="editor?.chain().focus().toggleItalic().run()"><Italic :size="16" /></button>
      <button type="button" title="高亮" aria-label="高亮" :data-active="editor?.isActive('termHighlight')" @click="editor?.chain().focus().toggleMark('termHighlight').run()"><Highlighter :size="16" /></button>
      <span class="mx-1 h-5 w-px bg-[var(--ui-border)]" aria-hidden="true"></span>
      <button type="button" title="编号列表" aria-label="编号列表" :data-active="editor?.isActive('orderedList')" @click="editor?.chain().focus().toggleOrderedList().run()"><ListOrdered :size="16" /></button>
      <button type="button" title="项目列表" aria-label="项目列表" :data-active="editor?.isActive('bulletList')" @click="editor?.chain().focus().toggleBulletList().run()"><List :size="16" /></button>
      <button type="button" title="引用" aria-label="引用" :data-active="editor?.isActive('blockquote')" @click="editor?.chain().focus().toggleBlockquote().run()"><Quote :size="16" /></button>
      <button type="button" title="提示块" aria-label="提示块" :data-active="editor?.isActive('callout')" @click="toggleCallout"><MessageSquareText :size="16" /></button>
      <button type="button" title="分隔线" aria-label="分隔线" @click="editor?.chain().focus().setHorizontalRule().run()"><Minus :size="16" /></button>
      <template v-if="editor?.isActive('callout')">
        <UiInput
          class="ml-1 min-w-40 flex-1"
          :model-value="calloutTitle"
          placeholder="提示块标题"
          @update:model-value="updateCalloutTitle"
        />
        <UiSelect
          class="w-28"
          :model-value="calloutTone"
          :options="calloutToneOptions"
          @update:model-value="updateCalloutTone"
        />
      </template>
    </div>
    <div v-else class="term-rich-editor__toolbar flex items-center border-b border-[var(--ui-border)] bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--ui-text-muted)]">
      当前富文本
    </div>
    <EditorContent class="term-rich-editor__body min-h-0 flex-1 overflow-auto" :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Editor as CoreEditor, Extension, Mark, Node, mergeAttributes } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'
import { Editor as VueEditor, EditorContent } from '@tiptap/vue-3'
import { diffChars } from 'diff'
import Bold from 'lucide-vue-next/dist/esm/icons/bold.js'
import Heading3 from 'lucide-vue-next/dist/esm/icons/heading-3.js'
import Highlighter from 'lucide-vue-next/dist/esm/icons/highlighter.js'
import Italic from 'lucide-vue-next/dist/esm/icons/italic.js'
import List from 'lucide-vue-next/dist/esm/icons/list.js'
import ListOrdered from 'lucide-vue-next/dist/esm/icons/list-ordered.js'
import MessageSquareText from 'lucide-vue-next/dist/esm/icons/message-square-text.js'
import Minus from 'lucide-vue-next/dist/esm/icons/minus.js'
import Quote from 'lucide-vue-next/dist/esm/icons/quote.js'
import type { JSONContent } from '@tiptap/core'
import type { TermDocument, TermDocumentBlock, TermDocumentLeaf } from '~/data/terms'

const props = withDefaults(defineProps<{
  document: TermDocument
  selectedText?: string
  editable?: boolean
  compareText?: string
  diffSide?: 'before' | 'after'
}>(), {
  editable: true,
})
const editable = computed(() => props.editable)
const diffPluginKey = new PluginKey(`term-rich-diff-${useId()}`)
const emit = defineEmits<{
  source: [value: string]
  plainText: [value: string]
}>()

const TermHighlight = Mark.create({
  name: 'termHighlight',
  parseHTML: () => [{ tag: 'mark' }],
  renderHTML: ({ HTMLAttributes }) => ['mark', mergeAttributes(HTMLAttributes), 0],
})
const TermUnderline = Mark.create({
  name: 'underline',
  parseHTML: () => [{ tag: 'u' }],
  renderHTML: ({ HTMLAttributes }) => ['u', mergeAttributes(HTMLAttributes), 0],
})
const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,
  addAttributes: () => ({
    tone: { default: 'note' },
    title: { default: '' },
  }),
  parseHTML: () => [{ tag: 'aside[data-term-callout]' }],
  renderHTML: ({ HTMLAttributes }) => ['aside', mergeAttributes(HTMLAttributes, {
    'data-term-callout': HTMLAttributes.tone,
    'data-title': HTMLAttributes.title,
  }), 0],
})
const DiffDecorations = Extension.create({
  name: 'termDiffDecorations',
  addProseMirrorPlugins() {
    return [new Plugin({
      key: diffPluginKey,
      props: {
        decorations: state => buildDiffDecorations(state.doc),
      },
    })]
  },
})
const calloutToneOptions = [
  { label: '说明', value: 'note' },
  { label: '建议', value: 'tip' },
  { label: '警告', value: 'warning' },
]
const editor = shallowRef<VueEditor>()
const calloutTitle = computed(() => String(editor.value?.getAttributes('callout').title || ''))
const calloutTone = computed(() => String(editor.value?.getAttributes('callout').tone || 'note'))

onMounted(() => {
  editor.value = new VueEditor({
    extensions: [StarterKit, TermHighlight, TermUnderline, Callout, DiffDecorations],
    content: termDocumentToTiptap(props.document),
    editable: editable.value,
    editorProps: {
      attributes: {
        class: 'term-rich-editor__content',
        'aria-label': '富文本正文编辑器',
      },
    },
    onCreate: ({ editor: instance }) => locateSelectedText(instance, props.selectedText),
    onUpdate: ({ editor: instance }) => emitEditorValue(instance),
  })
  emitEditorValue(editor.value)
})
watch(() => props.document, (document) => {
  if (!editor.value || editor.value.isFocused) return
  editor.value.commands.setContent(termDocumentToTiptap(document), { emitUpdate: false })
  emitEditorValue(editor.value)
})
watch(() => [props.compareText, props.diffSide], () => {
  if (!editor.value) return
  editor.value.view.dispatch(editor.value.state.tr.setMeta(diffPluginKey, 'refresh'))
})
onBeforeUnmount(() => editor.value?.destroy())

function toggleCallout() {
  if (!editor.value) return
  if (editor.value.isActive('callout')) editor.value.chain().focus().lift('callout').run()
  else editor.value.chain().focus().wrapIn('callout', { tone: 'note', title: '提示' }).run()
}
function updateCalloutTitle(value: string | number | null) {
  editor.value?.chain().focus().updateAttributes('callout', { title: String(value || '') }).run()
}
function updateCalloutTone(value: string | number | null) {
  editor.value?.chain().focus().updateAttributes('callout', { tone: String(value || 'note') }).run()
}
function emitEditorValue(instance: CoreEditor) {
  const json = instance.getJSON()
  emit('source', tiptapToSource(json))
  emit('plainText', tiptapToPlainText(json))
}
function buildDiffDecorations(document: CoreEditor['state']['doc']) {
  if (!props.diffSide || props.compareText === undefined) return DecorationSet.empty
  const mapped = mapDocumentText(document)
  const original = props.diffSide === 'before' ? mapped.text : props.compareText
  const updated = props.diffSide === 'before' ? props.compareText : mapped.text
  const changes = diffChars(original, updated, { timeout: 60 }) || []
  const ranges: Array<{ start: number; end: number }> = []
  let beforeCursor = 0
  let afterCursor = 0
  for (const change of changes) {
    const length = change.value.length
    if (props.diffSide === 'before' && change.removed) {
      ranges.push({ start: beforeCursor, end: beforeCursor + length })
    }
    if (props.diffSide === 'after' && change.added) {
      ranges.push({ start: afterCursor, end: afterCursor + length })
    }
    if (!change.added) beforeCursor += length
    if (!change.removed) afterCursor += length
  }
  const className = props.diffSide === 'before'
    ? 'term-rich-diff term-rich-diff--removed'
    : 'term-rich-diff term-rich-diff--added'
  const decorations = ranges.flatMap(range => mapped.segments.flatMap((segment) => {
    const start = Math.max(range.start, segment.start)
    const end = Math.min(range.end, segment.end)
    if (start >= end) return []
    return [Decoration.inline(
      segment.position + (start - segment.start),
      segment.position + (end - segment.start),
      { class: className },
    )]
  }))
  return DecorationSet.create(document, decorations)
}
function mapDocumentText(document: CoreEditor['state']['doc']) {
  const segments: Array<{ start: number; end: number; position: number }> = []
  let text = ''
  let blockCount = 0
  let blockOffset = 0
  document.descendants((node, position) => {
    if (node.isTextblock) {
      if (!node.textContent) return false
      if (blockCount > 0) text += '\n\n'
      blockCount += 1
      blockOffset = text.length
      return true
    }
    if (!node.isText || !node.text) return
    const start = blockOffset
    text += node.text
    segments.push({
      start,
      end: start + node.text.length,
      position,
    })
    blockOffset += node.text.length
  })
  return { text: text.trim(), segments }
}
function locateSelectedText(instance: CoreEditor, selected?: string) {
  const target = String(selected || '').trim()
  if (!target) return
  let located = false
  instance.state.doc.descendants((node, position) => {
    if (located || !node.isText || !node.text) return
    const index = node.text.indexOf(target)
    if (index < 0) return
    located = true
    instance.commands.setTextSelection({ from: position + index, to: position + index + target.length })
    instance.commands.focus()
    return false
  })
}
function termDocumentToTiptap(document: TermDocument): JSONContent {
  const content: JSONContent[] = []
  for (let index = 0; index < document.content.length; index += 1) {
    const block = document.content[index]!
    if (block.type === 'bullet' || block.type === 'numbered') {
      const type = block.type
      const items: JSONContent[] = []
      while (document.content[index]?.type === type) {
        items.push({ type: 'listItem', content: [{ type: 'paragraph', content: leaves(document.content[index]!.content) }] })
        index += 1
      }
      index -= 1
      content.push({
        type: type === 'numbered' ? 'orderedList' : 'bulletList',
        attrs: type === 'numbered' ? { start: Number(block.attrs?.number || 1) } : undefined,
        content: items,
      })
      continue
    }
    content.push(blockToNode(block))
  }
  return { type: 'doc', content }
}
function blockToNode(block: TermDocumentBlock): JSONContent {
  const paragraph = { type: 'paragraph', content: leaves(block.content) }
  if (block.type === 'heading') return { type: 'heading', attrs: { level: Number(block.attrs?.level || 3) }, content: leaves(block.content) }
  if (block.type === 'quote') return { type: 'blockquote', content: [paragraph] }
  if (block.type === 'callout') return { type: 'callout', attrs: { tone: block.attrs?.tone || 'note', title: block.attrs?.title || '' }, content: [paragraph] }
  if (block.type === 'divider') return { type: 'horizontalRule' }
  return paragraph
}
function leaves(content: TermDocumentLeaf[] = []): JSONContent[] {
  return content.map(leaf => ({
    type: 'text',
    text: leaf.text,
    marks: leaf.marks?.map(mark => ({ type: mark.type === 'highlight' ? 'termHighlight' : mark.type })),
  }))
}
function tiptapToSource(document: JSONContent) {
  return (document.content || []).flatMap(nodeToSource).filter(Boolean).join('\n\n').trim()
}
function nodeToSource(node: JSONContent): string[] {
  if (node.type === 'heading') return [`${'#'.repeat(Number(node.attrs?.level || 3))} ${inlineSource(node.content)}`]
  if (node.type === 'bulletList') return (node.content || []).map(item => `- ${inlineSource(item.content?.[0]?.content)}`)
  if (node.type === 'orderedList') {
    const start = Number(node.attrs?.start || 1)
    return (node.content || []).map((item, index) => `${start + index}. ${inlineSource(item.content?.[0]?.content)}`)
  }
  if (node.type === 'blockquote') {
    return [(node.content || []).map(block => `> ${inlineSource(block.content)}`).join('\n')]
  }
  if (node.type === 'callout') {
    const tone = String(node.attrs?.tone || 'note')
    const title = String(node.attrs?.title || '')
    const content = (node.content || []).map(block => inlineSource(block.content)).join('\n')
    return [`:::${tone}${title ? ` ${title}` : ''}\n${content}\n:::`]
  }
  if (node.type === 'horizontalRule') return ['---']
  return [inlineSource(node.content)]
}
function inlineSource(content: JSONContent[] = []) {
  return content.map((node) => {
    let value = node.text || ''
    for (const mark of node.marks || []) {
      if (mark.type === 'bold') value = `**${value}**`
      else if (mark.type === 'italic') value = `*${value}*`
      else if (mark.type === 'underline') value = `<u>${value}</u>`
      else if (mark.type === 'strike') value = `~~${value}~~`
      else if (mark.type === 'code') value = `\`${value}\``
      else if (mark.type === 'termHighlight') value = `==${value}==`
    }
    return value
  }).join('')
}
function tiptapToPlainText(document: JSONContent) {
  return (document.content || []).flatMap((node) => {
    if (node.type === 'bulletList' || node.type === 'orderedList') {
      return (node.content || []).map(item => inlineText(item.content?.[0]?.content))
    }
    if (node.type === 'blockquote' || node.type === 'callout') {
      return (node.content || []).map(block => inlineText(block.content))
    }
    if (node.type === 'horizontalRule') return []
    return [inlineText(node.content)]
  }).filter(Boolean).join('\n\n').trim()
}
function inlineText(content: JSONContent[] = []) {
  return content.map(node => node.text || '').join('')
}
</script>
