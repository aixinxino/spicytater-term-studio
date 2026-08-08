import type { TermDocument, TermDocumentLeaf, TermDocumentMark, TermEntry, TermQuizQuestion, TermSection } from './terms'

const contentFiles = import.meta.glob('../content/assigned/*/content-spec.json', { eager: true, import: 'default' }) as Record<string, any>
const heroFiles = import.meta.glob('../content/assigned/*/hero-demo.json', { eager: true, import: 'default' }) as Record<string, any>
const interactionFiles = import.meta.glob('../content/assigned/*/interaction-demo.json', { eager: true, import: 'default' }) as Record<string, any>

function bySlug(files: Record<string, any>, slug: string) {
  return Object.entries(files).find(([path]) => path.includes(`/assigned/${slug}/`))?.[1]
}

export const studioSubcategoryDefinitions = [
  { id: 'studio-web-foundations', key: 'WEB_FOUNDATIONS', slug: 'web-foundations', title: '网页基础', description: '页面、浏览器、代码和数据如何组成网页。', iconKey: 'layout-template', order: 10, terms: ['frontend', 'dom', 'javascript', 'api', 'json'] },
  { id: 'studio-buttons-links', key: 'BUTTONS_LINKS', slug: 'buttons-links', title: '按钮与链接', description: '执行操作、进入页面以及不可操作状态。', iconKey: 'mouse-pointer-click', order: 20, terms: ['button', 'link', 'cta', 'disabled'] },
  { id: 'studio-forms', key: 'FORMS', slug: 'forms', title: '表单', description: '填写、校验和提交用户输入。', iconKey: 'text-cursor-input', order: 30, terms: ['form-validation'] },
  { id: 'studio-content-display', key: 'CONTENT_DISPLAY', slug: 'content-display', title: '内容展示', description: '清楚呈现内容、状态和加载占位。', iconKey: 'panels-top-left', order: 40, terms: ['loading', 'empty-state', 'error-state', 'skeleton'] },
  { id: 'studio-feedback-overlays', key: 'FEEDBACK_OVERLAYS', slug: 'feedback-overlays', title: '弹窗与提示', description: '用弹层和消息反馈操作结果。', iconKey: 'message-square-warning', order: 50, terms: ['modal', 'drawer', 'dropdown', 'tooltip', 'toast', 'notification'] },
  { id: 'studio-navigation', key: 'NAVIGATION', slug: 'navigation', title: '导航', description: '说明当前位置并帮助用户前往其他内容。', iconKey: 'navigation', order: 60, terms: ['breadcrumb', 'menu', 'navbar', 'pagination', 'router', 'search', 'steps'] },
  { id: 'studio-page-layout', key: 'PAGE_LAYOUT', slug: 'page-layout', title: '页面布局', description: '安排页面头部、主体、重点区域和页尾。', iconKey: 'layout-dashboard', order: 70, terms: ['header', 'hero', 'footer'] },
  { id: 'studio-text-appearance', key: 'TEXT_APPEARANCE', slug: 'text-appearance', title: '文字与外观', description: '统一字体、主题和设计变量。', iconKey: 'palette', order: 80, terms: ['typography', 'dark-mode', 'design-token'] },
  { id: 'studio-motion-pointers', key: 'MOTION_POINTERS', slug: 'motion-pointers', title: '动画与鼠标', description: '解释状态变化、指针操作和运动节奏。', iconKey: 'mouse-pointer-2', order: 90, terms: ['animation', 'transition', 'easing', 'drag', 'event', 'focus', 'hover'] },
] as const

function subcategoryFor(slug: string) {
  return studioSubcategoryDefinitions.find(item => (item.terms as readonly string[]).includes(slug)) || studioSubcategoryDefinitions[0]
}

function inlineLeaves(source: string): TermDocumentLeaf[] {
  const leaves: TermDocumentLeaf[] = []
  const pattern = /\[\[([^\]|]+)\|([a-z0-9]+(?:-[a-z0-9]+)*)\]\]|\*\*([^*]+)\*\*|`([^`]+)`|==([^=]+)==/gi
  let cursor = 0
  for (const match of source.matchAll(pattern)) {
    const start = match.index || 0
    if (start > cursor) leaves.push({ type: 'text', text: source.slice(cursor, start) })
    let text = match[0]
    let mark: TermDocumentMark | undefined
    if (match[1] && match[2]) {
      text = match[1]
      mark = { type: 'term-link', attrs: { slug: match[2].toLowerCase() } }
    } else if (match[3]) {
      text = match[3]
      mark = { type: 'bold' }
    } else if (match[4]) {
      text = match[4]
      mark = { type: 'code' }
    } else if (match[5]) {
      text = match[5]
      mark = { type: 'highlight' }
    }
    leaves.push({ type: 'text', text, ...(mark ? { marks: [mark] } : {}) })
    cursor = start + match[0].length
  }
  if (cursor < source.length) leaves.push({ type: 'text', text: source.slice(cursor) })
  return leaves.length ? leaves : [{ type: 'text', text: source }]
}

function documentFor(blocks: any[]): TermDocument {
  const content = (blocks || []).map(block => ({
    type: block.type,
    attrs: block.attrs,
    content: inlineLeaves(String(block.text || '')),
  }))
  return { type: 'doc', content, text: content.map(block => block.content.map(leaf => leaf.text).join('')).join('\n\n') }
}

function demoFor(role: string, hero: any, interactions: any) {
  if (role === 'hero' && hero) return { nodeId: String(hero.nodeId || `${hero.slug || 'term'}-hero-demo`), position: 0, title: hero.title, intro: '', config: hero }
  const config = interactions?.sections?.[role]
  if (!config) return null
  return {
    nodeId: String(config.nodeId || `${config.sectionId || role}-demo`),
    position: 0,
    title: config.title,
    intro: config.description || '',
    config,
  }
}

function compile(spec: any): TermEntry {
  const slug = String(spec.subject.slug)
  const subcategory = subcategoryFor(slug)
  const isTodo = spec.workflowStatus === 'todo' || !String(spec.pageGoal || '').trim()
  const hero = bySlug(heroFiles, slug)
  const interactions = bySlug(interactionFiles, slug)
  const sections: TermSection[] = (spec.sections || []).filter((section: any) => !isTodo || String(section.title || '').trim()).map((section: any, index: number) => {
    const demo = demoFor(section.role, hero, interactions)
    const body = (section.body || []).map((block: any) => String(block.text || '')).filter(Boolean)
    return {
      nodeId: String(section.id || `${slug}-section-${index + 1}`),
      role: section.role,
      level: 1,
      sortOrder: index,
      title: String(section.title || ''),
      eyebrow: section.headingPlan?.outerTitle || '',
      body,
      editableText: body.join('\n\n'),
      document: documentFor(section.body || []),
      source: body.join('\n\n'),
      demos: demo ? [demo] : [],
    }
  })
  const quiz: TermQuizQuestion[] = (spec.questions || []).map((question: any, index: number) => ({
    nodeId: `${slug}-quiz-${index + 1}`,
    question: String(question.question || ''),
    options: (question.options || []).map((text: string, optionIndex: number) => ({ id: String.fromCharCode(97 + optionIndex), text })),
    explanation: String(question.explanation || ''),
    correctOptionId: String.fromCharCode(97 + Math.max(0, (question.options || []).indexOf(question.answer))),
  })) as TermQuizQuestion[]
  return {
    publicId: `studio-${slug}`,
    slug,
    title: String(spec.subject.title || slug),
    plainTitle: String(spec.subject.englishName || spec.subject.title || slug),
    summary: isTodo ? '待完成' : String(spec.pageGoal || ''),
    scene: isTodo ? '这个词条正在等待协作者认领和创作。' : String(spec.catalogScene || spec.pageGoal || ''),
    catalogPreview: spec.catalogPreview || undefined,
    category: String(spec.category || '前端与交互'),
    categoryKey: 'PAGE_CHANGE',
    subcategoryId: subcategory.id,
    subcategoryKey: subcategory.key,
    subcategorySlug: subcategory.slug,
    subcategory: subcategory.title,
    duration: isTodo ? 0 : 10,
    revision: 1,
    quizRevision: 1,
    sections,
    quiz,
    nodeContributions: {},
  }
}

export const studioTerms = Object.values(contentFiles)
  .filter((spec: any) => spec?.subject?.slug)
  .map(compile)

export function studioTerm(slug: string) {
  return studioTerms.find(term => term.slug === slug) || null
}
