<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ObjectDirective } from 'vue'

interface TermDocumentLeaf {
  type: 'text'
  text: string
  marks?: Array<{ type: 'bold' | 'italic' | 'underline' | 'strike' | 'code' | 'highlight' | 'term-link'; attrs?: { slug?: string } }>
}
interface TermDocumentBlock {
  type: 'paragraph' | 'heading' | 'bullet' | 'numbered' | 'quote' | 'callout' | 'divider'
  attrs?: Record<string, string>
  content?: TermDocumentLeaf[]
}
interface TermDocument {
  type: 'doc'
  content: TermDocumentBlock[]
  text: string
  source?: string
}
interface CanvasDemo {
  nodeId?: string
  position?: number
  enabled: boolean
  engineKey?: string
  schemaVersion?: number
  templateKey?: string
  eyebrow?: string
  title: string
  description?: string
  completionLabel?: string
  renderMode?: string
  componentKey?: string
  playbackMode?: string
  effectLogic?: Record<string, unknown>
  scenarioCount?: number
  canvasLayout?: 'content' | 'subject-fill'
  html?: string
  css?: string
  preview?: { kind: string; label: string }
  parts?: Array<{ key: string; number: number; title: string; english?: string; description: string; placement?: 'top' | 'right' | 'bottom' | 'left' }>
  actors: Array<{ key: string; label: string; shortLabel?: string; description?: string }>
  steps: Array<{ title: string; actor: string; description: string }>
  config?: Record<string, unknown>
}
interface CanvasSection {
  nodeId?: string
  title: string
  eyebrow?: string
  role?: 'hero' | 'confusion' | 'anatomy' | 'variants' | 'behavior-scenarios' | 'usage-scenarios' | 'agent-brief'
  content: string
  document?: TermDocument
  demos?: CanvasDemo[]
  demo?: CanvasDemo
  editorBlocks?: string[]
}
interface CanvasDraft {
  slug: string
  title: string
  plainTitle: string
  summary: string
  categoryId: string
  subcategoryId: string
  minutes: number
  editingPublished: boolean
  sections: CanvasSection[]
  takeaway?: string
  questions: Array<{ nodeId?: string; question: string; options: string[]; correct: number; explanation: string }>
}
interface CanvasCategory {
  publicId: string
  title: string
}
interface CanvasSubcategory {
  publicId: string
  title: string
  category: { publicId: string }
}

const draft = defineModel<CanvasDraft>({ required: true })
const props = defineProps<{ categories: CanvasCategory[]; subcategories: CanvasSubcategory[] }>()
const emit = defineEmits<{ formatChange: [state: Record<string, boolean>] }>()
const activeEditor = ref<HTMLElement>()
let savedRange: Range | undefined
const configuredDemoConfigDrafts = ref<Record<string, string>>({})
const configuredDemoConfigErrors = ref<Record<string, string>>({})
const sectionRoleOptions = [
  { value: '', label: '普通章节（兼容）' },
  { value: 'hero', label: 'Hero 顶部演示' },
  { value: 'confusion', label: '混淆对比' },
  { value: 'anatomy', label: 'Anatomy 组成结构' },
  { value: 'variants', label: 'Variants 组件变体' },
  { value: 'behavior-scenarios', label: 'Behavior Scenarios 行为场景' },
  { value: 'usage-scenarios', label: 'Usage Scenarios 使用场景' },
  { value: 'agent-brief', label: 'Agent 使用提示' },
]
const selectedCategoryTitle = computed(() =>
  props.categories.find(item => item.publicId === draft.value.categoryId)?.title || '未选择分类',
)
const visibleSubcategories = computed(() =>
  props.subcategories.filter(item => item.category.publicId === draft.value.categoryId),
)

watch(() => draft.value.categoryId, () => {
  if (!visibleSubcategories.value.some(item => item.publicId === draft.value.subcategoryId)) {
    draft.value.subcategoryId = visibleSubcategories.value[0]?.publicId || ''
  }
})

function isEditingElement(element: HTMLElement) {
  return element === document.activeElement || element.contains(document.activeElement)
}

const vEditableText: ObjectDirective<HTMLElement, string | undefined> = {
  mounted(element, binding) {
    element.textContent = binding.value || ''
  },
  updated(element, binding) {
    if (!isEditingElement(element) && element.textContent !== (binding.value || '')) {
      element.textContent = binding.value || ''
    }
  },
}

const vEditableHtml: ObjectDirective<HTMLElement, string> = {
  mounted(element, binding) {
    element.innerHTML = binding.value
  },
  updated(element, binding) {
    if (!isEditingElement(element) && element.innerHTML !== binding.value) {
      element.innerHTML = binding.value
    }
  },
}

function editableText(event: Event) {
  return (event.currentTarget as HTMLElement).innerText.replace(/\n+/g, ' ').trim()
}

function rememberSelection() {
  const selection = window.getSelection()
  if (!activeEditor.value || !selection?.rangeCount || !selection.anchorNode || !activeEditor.value.contains(selection.anchorNode)) {
    activeEditor.value = undefined
    savedRange = undefined
    emit('formatChange', {})
    return
  }
  savedRange = selection.getRangeAt(0).cloneRange()
  updateFormatState()
}

function restoreSelection() {
  activeEditor.value?.focus()
  if (!savedRange) return
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(savedRange)
}

function runCommand(command: string, value?: string) {
  restoreSelection()
  document.execCommand(command, false, value)
  activeEditor.value?.dispatchEvent(new Event('input', { bubbles: true }))
  rememberSelection()
}

function applyFormat(action: string) {
  const commands: Record<string, [string, string?]> = {
    undo: ['undo'],
    redo: ['redo'],
    paragraph: ['formatBlock', 'p'],
    heading2: ['formatBlock', 'h2'],
    heading3: ['formatBlock', 'h3'],
    bold: ['bold'],
    italic: ['italic'],
    underline: ['underline'],
    strike: ['strikeThrough'],
    code: ['formatBlock', 'pre'],
    bulletList: ['insertUnorderedList'],
    orderedList: ['insertOrderedList'],
    quote: ['formatBlock', 'blockquote'],
    divider: ['insertHorizontalRule'],
    clear: ['removeFormat'],
  }
  if (action === 'callout') {
    restoreSelection()
    document.execCommand('insertHTML', false, '<aside data-tone="note" data-title="提示"><p>在这里输入提示内容</p></aside><p><br></p>')
    activeEditor.value?.dispatchEvent(new Event('input', { bubbles: true }))
    rememberSelection()
    return
  }
  if (action === 'highlight') {
    runCommand('hiliteColor', '#fff1a8')
    return
  }
  const command = commands[action]
  if (command) runCommand(command[0], command[1])
}

function updateFormatState() {
  const selection = window.getSelection()
  const anchor = selection?.anchorNode
  if (!activeEditor.value || !anchor || !activeEditor.value.contains(anchor)) {
    emit('formatChange', {})
    return
  }
  const element = anchor.nodeType === Node.ELEMENT_NODE ? anchor as Element : anchor.parentElement
  const closest = (selector: string) => Boolean(element?.closest(selector))
  const block = String(document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, '')
  emit('formatChange', {
    editor: true,
    paragraph: block === 'p' || block === 'div',
    heading2: block === 'h2',
    heading3: block === 'h3',
    bold: document.queryCommandState('bold') || closest('strong,b'),
    italic: document.queryCommandState('italic') || closest('em,i'),
    underline: document.queryCommandState('underline') || closest('u'),
    strike: document.queryCommandState('strikeThrough') || closest('s,strike,del'),
    highlight: closest('mark,[style*="background-color"]'),
    code: block === 'pre' || closest('code,pre'),
    bulletList: document.queryCommandState('insertUnorderedList') || closest('ul'),
    orderedList: document.queryCommandState('insertOrderedList') || closest('ol'),
    quote: block === 'blockquote' || closest('blockquote'),
    callout: closest('aside[data-tone]'),
  })
}

function documentToHtml(section: CanvasSection) {
  if (!section.document?.content?.length) return sourceToHtml(section.content)
  const output: string[] = []
  let listType = ''
  for (const block of section.document.content) {
    const nextList = block.type === 'bullet' ? 'ul' : block.type === 'numbered' ? 'ol' : ''
    if (listType && listType !== nextList) {
      output.push(`</${listType}>`)
      listType = ''
    }
    if (nextList) {
      if (!listType) {
        listType = nextList
        output.push(`<${listType}>`)
      }
      output.push(`<li>${leavesToHtml(block.content)}</li>`)
      continue
    }
    if (block.type === 'heading') output.push(`<h3>${leavesToHtml(block.content)}</h3>`)
    else if (block.type === 'quote') output.push(`<blockquote${block.attrs?.variant === 'agent-prompt' ? ' data-variant="agent-prompt"' : ''}>${leavesToHtml(block.content)}</blockquote>`)
    else if (block.type === 'callout') {
      output.push(`<aside data-tone="${escapeHtml(block.attrs?.tone || 'note')}" data-title="${escapeHtml(block.attrs?.title || '提示')}"><p>${leavesToHtml(block.content)}</p></aside>`)
    } else if (block.type === 'divider') output.push('<hr>')
    else output.push(`<p>${leavesToHtml(block.content)}</p>`)
  }
  if (listType) output.push(`</${listType}>`)
  return output.join('')
}

function initializeEditorBlocks(section: CanvasSection) {
  if (section.editorBlocks?.length) return
  if (typeof document === 'undefined') {
    section.editorBlocks = ['<p>点击这里输入正文</p>']
    return
  }
  const template = document.createElement('template')
  template.innerHTML = documentToHtml(section)
  section.editorBlocks = Array.from(template.content.children).map(element => element.outerHTML)
  if (!section.editorBlocks.length) section.editorBlocks = ['<p>点击这里输入正文</p>']
  const maxPosition = section.editorBlocks.length
  for (const demo of section.demos || []) {
    demo.position = Math.min(Math.max(Number(demo.position || 0), 0), maxPosition)
  }
}

function updateSectionFromBlocks(section: CanvasSection) {
  if (typeof document === 'undefined') return
  const root = document.createElement('div')
  root.innerHTML = (section.editorBlocks || []).join('')
  section.content = htmlToSource(root)
  section.document = undefined
}

function setSectionBlockContent(section: CanvasSection, blockIndex: number, event: Event) {
  activeEditor.value = event.currentTarget as HTMLElement
  section.editorBlocks ||= []
  section.editorBlocks[blockIndex] = activeEditor.value.innerHTML
  updateSectionFromBlocks(section)
  updateFormatState()
}

function sourceToHtml(source: string) {
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n')
  const output: string[] = []
  for (let index = 0; index < lines.length;) {
    const line = lines[index]?.trim() || ''
    if (!line) {
      index += 1
      continue
    }
    const callout = line.match(/^:::(note|tip|warning)(?:\s+(.+))?$/)
    if (callout) {
      const body: string[] = []
      index += 1
      while (index < lines.length && lines[index]?.trim() !== ':::') {
        body.push(lines[index] || '')
        index += 1
      }
      output.push(`<aside data-tone="${callout[1]}" data-title="${escapeHtml(callout[2] || '提示')}"><p>${inlineMarkdown(body.join('\n'))}</p></aside>`)
      index += 1
      continue
    }
    if (/^#{1,4}\s+/.test(line)) output.push(`<h3>${inlineMarkdown(line.replace(/^#{1,4}\s+/, ''))}</h3>`)
    else if (/^>\s?/.test(line)) {
      const quote = line.replace(/^>\s?/, '')
      const agentPrompt = quote.startsWith('[agent] ')
      output.push(`<blockquote${agentPrompt ? ' data-variant="agent-prompt"' : ''}>${inlineMarkdown(agentPrompt ? quote.slice(8) : quote)}</blockquote>`)
    }
    else if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^[-*]\s+/.test(lines[index]?.trim() || '')) {
        items.push(`<li>${inlineMarkdown((lines[index]?.trim() || '').replace(/^[-*]\s+/, ''))}</li>`)
        index += 1
      }
      output.push(`<ul>${items.join('')}</ul>`)
      continue
    } else if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\d+\.\s+/.test(lines[index]?.trim() || '')) {
        items.push(`<li>${inlineMarkdown((lines[index]?.trim() || '').replace(/^\d+\.\s+/, ''))}</li>`)
        index += 1
      }
      output.push(`<ol>${items.join('')}</ol>`)
      continue
    } else if (line === '---') output.push('<hr>')
    else output.push(`<p>${inlineMarkdown(line)}</p>`)
    index += 1
  }
  return output.join('') || '<p>点击这里输入正文</p>'
}

function inlineMarkdown(value: string) {
  return escapeHtml(value)
    .replace(/\[\[([^\]|]+)\|([a-z0-9]+(?:-[a-z0-9]+)*)\]\]/g, '<a data-term-slug="$2" href="/$2">$1</a>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/~~([^~]+)~~/g, '<s>$1</s>')
    .replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g, '<u>$1</u>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/==([^=]+)==/g, '<mark>$1</mark>')
    .replace(/\n/g, '<br>')
}

function leavesToHtml(leaves: TermDocumentLeaf[] = []) {
  return leaves.map((leaf) => {
    let value = escapeHtml(leaf.text)
    for (const mark of leaf.marks || []) {
      if (mark.type === 'bold') value = `<strong>${value}</strong>`
      else if (mark.type === 'italic') value = `<em>${value}</em>`
      else if (mark.type === 'underline') value = `<u>${value}</u>`
      else if (mark.type === 'strike') value = `<s>${value}</s>`
      else if (mark.type === 'code') value = `<code>${value}</code>`
      else if (mark.type === 'highlight') value = `<mark>${value}</mark>`
      else if (mark.type === 'term-link' && mark.attrs?.slug) value = `<a data-term-slug="${escapeHtml(mark.attrs.slug)}" href="/${escapeHtml(mark.attrs.slug)}">${value}</a>`
    }
    return value
  }).join('')
}

function htmlToSource(root: HTMLElement) {
  return Array.from(root.children).map((element) => {
    const tag = element.tagName.toLowerCase()
    if (tag === 'h1') return `# ${inlineSource(element)}`
    if (tag === 'h2') return `## ${inlineSource(element)}`
    if (tag === 'h3') return `### ${inlineSource(element)}`
    if (tag === 'ul') return Array.from(element.children).map(item => `- ${inlineSource(item)}`).join('\n')
    if (tag === 'ol') return Array.from(element.children).map((item, index) => `${index + 1}. ${inlineSource(item)}`).join('\n')
    if (tag === 'blockquote') return `> ${element.getAttribute('data-variant') === 'agent-prompt' ? '[agent] ' : ''}${inlineSource(element)}`
    if (tag === 'pre') return `\`${inlineSource(element)}\``
    if (tag === 'aside') {
      const tone = element.getAttribute('data-tone') || 'note'
      const title = element.getAttribute('data-title') || ''
      return `:::${tone}${title ? ` ${title}` : ''}\n${inlineSource(element)}\n:::`
    }
    if (tag === 'hr') return '---'
    return inlineSource(element)
  }).filter(Boolean).join('\n\n').trim()
}

function inlineSource(node: Element): string {
  return Array.from(node.childNodes).map((child) => {
    if (child.nodeType === Node.TEXT_NODE) return child.textContent || ''
    const element = child as HTMLElement
    const value = inlineSource(element)
    const tag = element.tagName.toLowerCase()
    if (tag === 'strong' || tag === 'b') return `**${value}**`
    if (tag === 'em' || tag === 'i') return `*${value}*`
    if (tag === 'u') return `<u>${value}</u>`
    if (tag === 's' || tag === 'strike' || tag === 'del') return `~~${value}~~`
    if (tag === 'code' || tag === 'pre') return `\`${value}\``
    if (tag === 'mark') return `==${value}==`
    if (tag === 'a' && element.dataset.termSlug) return `[[${value}|${element.dataset.termSlug}]]`
    if (tag === 'span' && element.style.backgroundColor) return `==${value}==`
    if (tag === 'br') return '\n'
    return value
  }).join('').trim()
}

function demoDocument(demo: CanvasDemo) {
  const css = String(demo.css || '').replace(/<\/style/gi, '<\\/style')
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;font-family:Arial,sans-serif}${css}</style></head><body>${demo.html || ''}</body></html>`
}

function createDemo(sectionTitle = '', position = 0): CanvasDemo {
  return {
    enabled: true,
    position,
    renderMode: 'html-css',
    eyebrow: '',
    title: sectionTitle ? `${sectionTitle}动画` : '新动画',
    description: '',
    completionLabel: '',
    html: '<section class="demo-card"><strong>在这里制作动画</strong><p>修改下方 HTML 和 CSS，画布会立即更新。</p></section>',
    css: '.demo-card{display:grid;min-height:320px;place-content:center;gap:12px;padding:32px;text-align:center;color:#182230;background:#f6f8ff}.demo-card strong{font-size:28px}.demo-card p{margin:0;color:#667085}',
    actors: [],
    steps: [],
  }
}

function configuredDemoKey(demo: CanvasDemo) {
  return demo.nodeId || `${demo.title}-${demo.position || 0}`
}

function configuredDemoConfig(demo: CanvasDemo) {
  const source = demo.config && typeof demo.config === 'object' && !Array.isArray(demo.config)
    ? { ...demo.config }
    : {}
  if (!source.engineKey && demo.engineKey) source.engineKey = demo.engineKey
  if (!source.renderMode) source.renderMode = demo.renderMode || 'configured-demo'
  if (!source.schemaVersion && demo.schemaVersion) source.schemaVersion = demo.schemaVersion
  if (!source.templateKey && demo.templateKey) source.templateKey = demo.templateKey
  if (demo.eyebrow !== undefined) source.eyebrow = demo.eyebrow
  if (demo.title) source.title = demo.title
  if (demo.description !== undefined) source.description = demo.description
  if (demo.playbackMode) source.playbackMode = demo.playbackMode
  if (demo.canvasLayout) source.canvasLayout = demo.canvasLayout
  if (demo.effectLogic) source.effectLogic = demo.effectLogic
  return source
}

function configuredDemoConfigText(demo: CanvasDemo) {
  const key = configuredDemoKey(demo)
  return configuredDemoConfigDrafts.value[key] || JSON.stringify(configuredDemoConfig(demo), null, 2)
}

function cacheConfiguredDemoConfigText(demo: CanvasDemo, event: Event) {
  configuredDemoConfigDrafts.value[configuredDemoKey(demo)] = (event.currentTarget as HTMLTextAreaElement).value
}

function applyConfiguredDemoConfig(demo: CanvasDemo) {
  const key = configuredDemoKey(demo)
  const source = configuredDemoConfigDrafts.value[key]
  if (!source) return
  try {
    const parsed = JSON.parse(source) as Record<string, unknown>
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw new Error('配置必须是 JSON 对象')
    demo.config = parsed
    demo.engineKey = typeof parsed.engineKey === 'string' ? parsed.engineKey : undefined
    demo.schemaVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : undefined
    demo.templateKey = typeof parsed.templateKey === 'string' ? parsed.templateKey : undefined
    demo.renderMode = typeof parsed.renderMode === 'string' ? parsed.renderMode : 'configured-demo'
    demo.eyebrow = typeof parsed.eyebrow === 'string' ? parsed.eyebrow : ''
    demo.title = typeof parsed.title === 'string' ? parsed.title : demo.title
    demo.description = typeof parsed.description === 'string' ? parsed.description : ''
    demo.playbackMode = typeof parsed.playbackMode === 'string' ? parsed.playbackMode : undefined
    demo.canvasLayout = typeof parsed.canvasLayout === 'string' ? parsed.canvasLayout as CanvasDemo['canvasLayout'] : undefined
    demo.effectLogic = parsed.effectLogic && typeof parsed.effectLogic === 'object' && !Array.isArray(parsed.effectLogic)
      ? parsed.effectLogic as Record<string, unknown>
      : undefined
    if (Array.isArray(parsed.parts)) demo.parts = parsed.parts as CanvasDemo['parts']
    if (parsed.preview && typeof parsed.preview === 'object' && !Array.isArray(parsed.preview)) {
      demo.preview = parsed.preview as CanvasDemo['preview']
    }
    delete configuredDemoConfigErrors.value[key]
  } catch (error) {
    configuredDemoConfigErrors.value[key] = error instanceof Error ? error.message : '配置 JSON 无法解析'
  }
}

function addDemo(section: CanvasSection, position: number) {
  section.demos ||= []
  section.demos.push(createDemo(section.title, position))
}

function setAnatomyPreviewLabel(demo: CanvasDemo, event: Event) {
  demo.preview ||= { kind: 'button', label: '保存资料' }
  demo.preview.label = (event.currentTarget as HTMLInputElement).value
}

function addAnatomyPart(demo: CanvasDemo) {
  demo.parts ||= []
  const number = demo.parts.length + 1
  demo.parts.push({ key: `part-${number}`, number, title: '新标注', description: '说明这个部分负责什么。', placement: 'top' })
}

function demosAtPosition(section: CanvasSection, position: number) {
  return (section.demos || []).filter(demo => Number(demo.position || 0) === position)
}

function moveDemoPosition(section: CanvasSection, demo: CanvasDemo, offset: number) {
  initializeEditorBlocks(section)
  demo.position = Math.min(
    Math.max(Number(demo.position || 0) + offset, 0),
    section.editorBlocks?.length || 0,
  )
}

function addQuestionOption(question: CanvasDraft['questions'][number]) {
  if (question.options.length < 5) question.options.push('新选项')
}

function removeQuestionOption(question: CanvasDraft['questions'][number], index: number) {
  if (question.options.length <= 2) return
  question.options.splice(index, 1)
  if (question.correct === index) question.correct = 0
  else if (question.correct > index) question.correct -= 1
}

function addSection() {
  draft.value.sections.push({
    title: '新章节',
    eyebrow: '',
    content: '',
    document: { type: 'doc', content: [{ type: 'paragraph', content: [] }], text: '', source: '' },
    demos: [],
    editorBlocks: ['<p>点击这里输入正文</p>'],
  })
}

function moveSection(index: number, offset: number) {
  const target = index + offset
  if (target < 0 || target >= draft.value.sections.length) return
  const [section] = draft.value.sections.splice(index, 1)
  if (section) draft.value.sections.splice(target, 0, section)
}

function escapeHtml(value: string) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character] || character)
}

onMounted(() => document.addEventListener('selectionchange', rememberSelection))
onBeforeUnmount(() => document.removeEventListener('selectionchange', rememberSelection))

watch(
  () => draft.value.sections,
  sections => sections.forEach(initializeEditorBlocks),
  { immediate: true },
)

defineExpose({ applyFormat })
</script>

<template>
  <main class="mx-auto max-w-1180px bg-white px-20px py-24px text-gray-900 sm:px-32px">
    <nav class="mb-18px flex flex-wrap items-center gap-8px text-12px text-gray-500">
      <span>表达指南</span><span>/</span><strong>{{ selectedCategoryTitle }}</strong><span>/</span><span>{{ draft.title }}</span>
    </nav>

    <section class="rounded-20px border border-gray-200 bg-white px-28px py-28px">
      <div
        v-editable-text="draft.title"
        class="min-h-56px outline-none text-46px font-900 leading-tight focus:bg-blue-50"
        contenteditable="true"
        data-field="title"
        @input="draft.title = editableText($event)"
      ></div>
      <div
        v-editable-text="draft.plainTitle"
        class="mt-8px min-h-34px outline-none text-22px font-700 leading-34px focus:bg-blue-50"
        contenteditable="true"
        @input="draft.plainTitle = editableText($event)"
      ></div>
      <div
        v-if="draft.sections[0]"
        v-editable-text="draft.sections[0].eyebrow"
        class="mt-16px min-h-28px max-w-3xl outline-none text-16px leading-7 text-gray-500 focus:bg-blue-50"
        contenteditable="true"
        @input="draft.sections[0].eyebrow = editableText($event)"
      ></div>
      <div class="mt-22px flex flex-wrap items-center gap-12px text-14px">
        <label class="flex items-center gap-6px text-gray-500">
          大分类
          <select v-model="draft.categoryId" class="rounded-full border border-gray-200 bg-blue-50 px-14px py-8px text-blue-600 outline-none">
            <option v-for="category in categories" :key="category.publicId" :value="category.publicId">{{ category.title }}</option>
          </select>
        </label>
        <label class="flex items-center gap-6px text-gray-500">
          二级菜单
          <select v-model="draft.subcategoryId" class="rounded-full border border-gray-200 bg-white px-14px py-8px text-gray-700 outline-none">
            <option value="" disabled>{{ visibleSubcategories.length ? '请选择二级菜单' : '当前大分类暂无二级菜单' }}</option>
            <option v-for="subcategory in visibleSubcategories" :key="subcategory.publicId" :value="subcategory.publicId">{{ subcategory.title }}</option>
          </select>
        </label>
        <label class="flex items-center gap-6px text-gray-500">约 <input v-model.number="draft.minutes" type="number" min="1" class="w-56px border-0 border-b border-gray-200 bg-transparent text-center outline-none"> 分钟</label>
        <label class="flex items-center gap-6px text-gray-500">网址标识 <input v-model="draft.slug" :disabled="draft.editingPublished" class="w-150px border-0 border-b border-gray-200 bg-transparent font-mono outline-none disabled:opacity-60"></label>
      </div>
      <details class="mt-16px border-t border-gray-100 pt-12px">
        <summary class="cursor-pointer text-12px text-gray-400">搜索摘要（前台正文不展示）</summary>
        <textarea v-model="draft.summary" rows="2" class="mt-8px block w-full resize-none rounded-8px border border-gray-200 bg-gray-50 px-10px py-8px text-13px text-gray-600 outline-none focus:border-blue-400" aria-label="搜索摘要"></textarea>
      </details>
    </section>

    <section v-for="(section, index) in draft.sections" :key="section.nodeId || index" class="group mt-34px">
      <div class="mb-14px flex items-start gap-10px">
        <span class="mt-5px text-18px font-700 text-blue-600">{{ index + 1 }}</span>
        <div class="min-w-0 flex-1">
          <div v-editable-text="section.title" class="min-h-36px outline-none text-26px font-800 focus:bg-blue-50" contenteditable="true" @input="section.title = editableText($event)"></div>
        </div>
        <label class="mt-4px grid shrink-0 gap-4px text-11px text-gray-500">
          章节角色
          <select v-model="section.role" class="max-w-180px rounded-7px border border-gray-200 bg-white px-8px py-6px text-12px text-gray-700 outline-none focus:border-blue-400">
            <option v-for="role in sectionRoleOptions" :key="role.value" :value="role.value">{{ role.label }}</option>
          </select>
        </label>
        <div class="invisible flex gap-4px group-hover:visible group-focus-within:visible">
          <button class="rounded-6px bg-transparent! px-8px py-5px text-12px hover:bg-gray-100!" :disabled="index === 0" @click="moveSection(index, -1)">上移</button>
          <button class="rounded-6px bg-transparent! px-8px py-5px text-12px hover:bg-gray-100!" :disabled="index === draft.sections.length - 1" @click="moveSection(index, 1)">下移</button>
          <button class="rounded-6px bg-transparent! px-8px py-5px text-12px text-red-500 hover:bg-red-50!" :disabled="draft.sections.length === 1" @click="draft.sections.splice(index, 1)">删除</button>
        </div>
      </div>

      <div class="rounded-18px border border-gray-200 bg-white px-20px py-12px">
        <template v-for="position in (section.editorBlocks?.length || 0) + 1" :key="`${section.nodeId || index}-position-${position - 1}`">
          <button
            class="my-6px w-full border-0 border-y border-dashed border-transparent bg-transparent! py-7px text-12px text-transparent transition hover:border-blue-300 hover:text-blue-600"
            type="button"
            @click="addDemo(section, position - 1)"
          >
            ＋ 在这里插入 HTML/CSS 动画
          </button>

          <div
            v-for="demo in demosAtPosition(section, position - 1)"
            :key="demo.nodeId || `${position}-${(section.demos || []).indexOf(demo)}`"
            class="mb-12px overflow-hidden rounded-16px border border-blue-200 bg-white"
          >
            <div class="flex items-center justify-between gap-8px border-b border-blue-100 bg-blue-50 px-12px py-8px">
              <input v-model="demo.title" class="min-w-0 flex-1 border-0 bg-transparent text-13px font-700 outline-none" aria-label="动画名称">
              <div class="flex gap-4px">
                <button class="bg-transparent! px-6px text-12px disabled:opacity-30" :disabled="Number(demo.position || 0) === 0" @click="moveDemoPosition(section, demo, -1)">上移一段</button>
                <button class="bg-transparent! px-6px text-12px disabled:opacity-30" :disabled="Number(demo.position || 0) >= (section.editorBlocks?.length || 0)" @click="moveDemoPosition(section, demo, 1)">下移一段</button>
                <button class="bg-transparent! px-6px text-12px text-red-500" @click="section.demos?.splice(section.demos.indexOf(demo), 1)">删除</button>
              </div>
            </div>
            <iframe v-if="demo.renderMode === 'html-css' && demo.html" class="h-420px w-full border-0" sandbox="" :srcdoc="demoDocument(demo)" title="动画效果"></iframe>
            <div v-else-if="demo.renderMode === 'component-anatomy'" class="grid gap-12px p-14px">
              <TermAnatomyDiagram :parts="demo.parts || []">
                <template #preview="{ activeKey }">
                  <TermComponentAnatomyPreview :kind="demo.preview?.kind || 'button'" :label="demo.preview?.label || '保存资料'" :active-key="activeKey" />
                </template>
              </TermAnatomyDiagram>
              <details class="rounded-12px border border-gray-200 bg-gray-50">
                <summary class="cursor-pointer px-12px py-9px text-12px font-700 text-blue-600">编辑组成结构</summary>
                <div class="grid gap-10px border-t border-gray-200 p-12px">
                  <label class="grid gap-4px text-12px font-700 text-gray-600">按钮文字<input :value="demo.preview?.label || '保存资料'" class="rounded-8px border border-gray-200 bg-white px-10px py-8px" @input="setAnatomyPreviewLabel(demo, $event)"></label>
                  <div v-for="(part, partIndex) in demo.parts || []" :key="part.key" class="grid gap-8px rounded-10px border border-gray-200 bg-white p-10px lg:grid-cols-[90px_1fr_1.5fr_110px_auto]">
                    <input v-model="part.key" class="rounded-7px border border-gray-200 px-8px py-7px" aria-label="标注键名">
                    <input v-model="part.title" class="rounded-7px border border-gray-200 px-8px py-7px" aria-label="标注名称">
                    <input v-model="part.description" class="rounded-7px border border-gray-200 px-8px py-7px" aria-label="标注说明">
                    <select v-model="part.placement" class="rounded-7px border border-gray-200 px-8px py-7px" aria-label="编号位置"><option value="top">上方</option><option value="right">右侧</option><option value="bottom">下方</option><option value="left">左侧</option></select>
                    <button class="bg-transparent! text-12px text-red-500" type="button" @click="demo.parts?.splice(partIndex, 1)">删除</button>
                  </div>
                  <button class="justify-self-start rounded-8px border border-blue-200 bg-white! px-10px py-7px text-12px text-blue-600" type="button" @click="addAnatomyPart(demo)">＋ 添加标注</button>
                </div>
              </details>
            </div>
            <div v-else-if="demo.renderMode === 'configured-demo'" class="grid gap-10px p-14px">
              <div class="flex flex-wrap items-center justify-between gap-8px rounded-10px border border-violet-200 bg-violet-50 px-12px py-10px">
                <div class="grid gap-3px">
                  <strong class="text-13px text-violet-800">前台新版配置演示</strong>
                  <span class="text-12px text-violet-700">模板：{{ demo.templateKey || '未指定' }} · schema {{ demo.schemaVersion || '未知' }}</span>
                </div>
                <span class="text-11px text-violet-700">完整配置会原样保存</span>
              </div>
              <textarea
                :value="configuredDemoConfigText(demo)"
                rows="18"
                spellcheck="false"
                class="block w-full resize-y rounded-8px border border-violet-200 bg-white px-10px py-9px font-mono text-12px leading-5 outline-none focus:border-violet-500"
                aria-label="新版演示完整配置 JSON"
                @input="cacheConfiguredDemoConfigText(demo, $event)"
                @blur="applyConfiguredDemoConfig(demo)"
              ></textarea>
              <p v-if="configuredDemoConfigErrors[configuredDemoKey(demo)]" class="m-0 text-12px text-red-500">
                {{ configuredDemoConfigErrors[configuredDemoKey(demo)] }}
              </p>
              <p v-else class="m-0 text-12px text-gray-500">
                可直接修改新版演示的完整 JSON；保存前会由 Go 后端校验模板、schema 版本和安全字段。
              </p>
            </div>
            <div v-else class="p-18px">
              <div v-editable-text="demo.title" class="outline-none text-18px font-800 focus:bg-blue-50" contenteditable="true" @input="demo.title = editableText($event)"></div>
              <div v-editable-text="demo.description" class="mt-6px outline-none text-13px text-gray-500 focus:bg-blue-50" contenteditable="true" @input="demo.description = editableText($event)"></div>
            </div>
            <details v-if="demo.renderMode === 'html-css'" class="border-t border-gray-200">
              <summary class="cursor-pointer px-12px py-9px text-12px font-700 text-blue-600">编辑 HTML / CSS</summary>
              <div class="grid gap-1px bg-gray-200 lg:grid-cols-2">
                <label class="bg-gray-50 p-10px text-12px font-700 text-gray-500">
                  HTML
                  <textarea v-model="demo.html" rows="14" spellcheck="false" class="mt-6px block w-full resize-y border border-gray-200 bg-white p-10px font-mono text-12px font-400 leading-5 outline-none focus:border-blue-400"></textarea>
                </label>
                <label class="bg-gray-50 p-10px text-12px font-700 text-gray-500">
                  CSS
                  <textarea v-model="demo.css" rows="14" spellcheck="false" class="mt-6px block w-full resize-y border border-gray-200 bg-white p-10px font-mono text-12px font-400 leading-5 outline-none focus:border-blue-400"></textarea>
                </label>
              </div>
            </details>
          </div>

          <div
            v-if="position <= (section.editorBlocks?.length || 0)"
            v-editable-html="section.editorBlocks?.[position - 1] || '<p>点击这里输入正文</p>'"
            class="min-h-42px px-2px py-4px text-16px leading-8 outline-none focus:bg-blue-50 [&_aside]:my-14px [&_aside]:rounded-14px [&_aside]:border [&_aside]:border-blue-200 [&_aside]:bg-blue-50 [&_aside]:p-16px [&_blockquote]:border-l-3 [&_blockquote]:border-blue-500 [&_blockquote]:pl-14px [&_h2]:my-16px [&_h2]:text-24px [&_h2]:font-800 [&_h3]:my-16px [&_h3]:text-20px [&_h3]:font-800 [&_li]:ml-20px [&_p]:my-10px [&_pre]:rounded-8px [&_pre]:bg-gray-100 [&_pre]:px-8px [&_pre]:font-mono"
            contenteditable="true"
            @focus="activeEditor = $event.currentTarget as HTMLElement; rememberSelection()"
            @input="setSectionBlockContent(section, position - 1, $event)"
          ></div>
        </template>
      </div>
    </section>

    <button class="mt-24px w-full rounded-12px border border-dashed border-blue-300 bg-white! px-16px py-12px font-700 text-blue-600 hover:bg-blue-50!" @click="addSection">添加正文章节</button>

    <section v-if="draft.takeaway" class="mt-40px rounded-18px bg-blue-50 px-22px py-20px">
      <h2 class="text-24px font-800">把这句话带走</h2>
      <div v-editable-text="draft.takeaway || ''" class="mt-10px min-h-54px outline-none text-17px font-700 leading-8 focus:bg-white" contenteditable="true" @input="draft.takeaway = editableText($event)"></div>
    </section>

    <section class="my-40px">
      <h2 class="text-24px font-800">不用背，看看你能不能判断</h2>
      <div class="mt-16px grid gap-14px">
        <article v-for="(question, questionIndex) in draft.questions" :key="question.nodeId || questionIndex" class="rounded-18px border border-gray-200 p-18px">
          <div class="flex items-center justify-between gap-8px">
            <small class="font-700 text-blue-600">第 {{ questionIndex + 1 }} 题</small>
            <span class="text-12px text-gray-400">点击文字即可修改，单选按钮设置正确答案</span>
          </div>
          <textarea v-model="question.question" rows="2" class="mt-8px block w-full resize-none border-0 border-b border-transparent bg-transparent text-18px font-800 outline-none focus:border-blue-400 focus:bg-blue-50" aria-label="理解题题干"></textarea>
          <div class="mt-12px grid gap-8px sm:grid-cols-3">
            <label v-for="(_, optionIndex) in question.options" :key="optionIndex" class="flex items-center gap-8px rounded-12px border px-12px py-10px" :class="question.correct === optionIndex ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <input v-model="question.correct" type="radio" :value="optionIndex">
              <input v-model="question.options[optionIndex]" class="min-w-0 flex-1 border-0 bg-transparent outline-none" :aria-label="`第 ${optionIndex + 1} 个选项`">
              <button class="bg-transparent! text-12px text-red-500 disabled:opacity-30" type="button" :disabled="question.options.length <= 2" @click.prevent="removeQuestionOption(question, optionIndex)">删除</button>
            </label>
            <button v-if="question.options.length < 5" class="rounded-12px border border-dashed border-blue-300 bg-white! px-12px py-10px text-blue-600 hover:bg-blue-50!" @click="addQuestionOption(question)">添加选项</button>
          </div>
          <textarea v-model="question.explanation" rows="2" class="mt-12px block w-full resize-none rounded-10px border-0 bg-gray-50 px-12px py-10px text-14px outline-none focus:bg-blue-50" aria-label="答案解析"></textarea>
        </article>
      </div>
    </section>
  </main>
</template>
