import type { TermDocument, TermDocumentLeaf, TermDocumentMark, TermEntry, TermQuizQuestion, TermSection } from './terms'

const contentFiles = import.meta.glob('../content/assigned/*/content-spec.json', { eager: true, import: 'default' }) as Record<string, any>
const heroFiles = import.meta.glob('../content/assigned/*/hero-demo.json', { eager: true, import: 'default' }) as Record<string, any>
const interactionFiles = import.meta.glob('../content/assigned/*/interaction-demo.json', { eager: true, import: 'default' }) as Record<string, any>

function bySlug(files: Record<string, any>, slug: string) {
  return Object.entries(files).find(([path]) => path.includes(`/assigned/${slug}/`))?.[1]
}

export const studioCategoryDefinitions = [
  { publicId: 'studio-page-change', key: 'PAGE_CHANGE', slug: 'frontend-interaction', title: '前端与交互', description: '页面结构、视觉层级、用户操作，以及加载、空白、错误等界面状态。', iconKey: 'layout-panel-top', tone: 'violet', order: 10, featured: true },
  { publicId: 'studio-external-communication', key: 'EXTERNAL_COMMUNICATION', slug: 'backend-api', title: '后端与接口', description: '请求怎样发送、服务怎样处理，以及成功或失败后数据怎样返回。', iconKey: 'cable', tone: 'orange', order: 20, featured: true },
  { publicId: 'studio-safe-change', key: 'SAFE_CHANGE', slug: 'engineering-release', title: '工程修改与发布', description: '修改范围、版本路线、验证步骤，以及不影响现有功能的发布方式。', iconKey: 'git-branch', tone: 'blue', order: 30, featured: true },
  { publicId: 'studio-ai-skills', key: 'AI_SKILLS', slug: 'ai-skills', title: 'Skills 与工具', description: '告诉 AI 何时调用技能、工具或插件，以及它们各自负责什么。', iconKey: 'sparkles', tone: 'violet', order: 40, featured: true },
  { publicId: 'studio-design-style', key: 'DESIGN_STYLE', slug: 'design-styles', title: '设计风格与视觉', description: '用准确的视觉语言说明版式、质感、配色、密度和动效方向。', iconKey: 'palette', tone: 'orange', order: 50, featured: true },
  { publicId: 'studio-ai-collaboration', key: 'AI_COLLABORATION', slug: 'ai-context', title: 'AI 协作与上下文', description: '提示词、项目规则、对话上下文，以及 AI 可以读取和修改的信息。', iconKey: 'bot', tone: 'blue', order: 60, featured: true },
  { publicId: 'studio-data-storage', key: 'DATA_STORAGE', slug: 'data-storage', title: '数据库与存储', description: '哪些数据需要保存、怎样关联，以及谁有权读取或修改。', iconKey: 'database', tone: 'violet', order: 70, featured: false },
  { publicId: 'studio-deployment', key: 'DEPLOYMENT', slug: 'deployment-ops', title: '部署与运维', description: '环境、域名、配置、日志，以及产品上线后的运行状态。', iconKey: 'cloud-cog', tone: 'orange', order: 80, featured: false },
  { publicId: 'studio-debug-acceptance', key: 'DEBUG_ACCEPTANCE', slug: 'debugging-acceptance', title: '调试与验收', description: '把模糊故障变成可复现的问题，并定义可以确认完成的标准。', iconKey: 'circle-check-big', tone: 'blue', order: 90, featured: false },
] as const

export const studioSubcategoryDefinitions = [
  { id: 'studio-web-foundations', categoryKey: 'PAGE_CHANGE', key: 'WEB_FOUNDATIONS', slug: 'web-foundations', title: '网页基础', description: '页面、浏览器、代码和数据如何组成网页。', iconKey: 'layout-template', order: 10, terms: ['frontend', 'component', 'state', 'html', 'css', 'markdown', 'dom', 'javascript', 'json'] },
  { id: 'studio-buttons-links', categoryKey: 'PAGE_CHANGE', key: 'BUTTONS_LINKS', slug: 'buttons-links', title: '按钮与链接', description: '执行操作、进入页面以及不可操作状态。', iconKey: 'mouse-pointer-click', order: 20, terms: ['button', 'link', 'cta', 'disabled'] },
  { id: 'studio-forms', categoryKey: 'PAGE_CHANGE', key: 'FORMS', slug: 'forms', title: '表单', description: '填写、校验和提交用户输入。', iconKey: 'text-cursor-input', order: 30, terms: ['autocomplete', 'checkbox', 'date-picker', 'form', 'input', 'input-number', 'radio', 'rate', 'select', 'slider', 'switch', 'textarea', 'time-picker', 'upload', 'form-validation'] },
  { id: 'studio-content-display', categoryKey: 'PAGE_CHANGE', key: 'CONTENT_DISPLAY', slug: 'content-display', title: '内容展示', description: '清楚呈现内容、状态和加载占位。', iconKey: 'panels-top-left', order: 40, terms: ['avatar', 'badge', 'card', 'descriptions', 'list', 'statistic', 'table', 'tabs', 'tag', 'loading', 'empty-state', 'error-state', 'skeleton'] },
  { id: 'studio-feedback-overlays', categoryKey: 'PAGE_CHANGE', key: 'FEEDBACK_OVERLAYS', slug: 'feedback-overlays', title: '弹窗与提示', description: '用弹层和消息反馈操作结果。', iconKey: 'message-square-warning', order: 50, terms: ['alert', 'popover', 'modal', 'drawer', 'dropdown', 'tooltip', 'toast', 'notification'] },
  { id: 'studio-navigation', categoryKey: 'PAGE_CHANGE', key: 'NAVIGATION', slug: 'navigation', title: '导航', description: '说明当前位置并帮助用户前往其他内容。', iconKey: 'navigation', order: 60, terms: ['breadcrumb', 'menu', 'navbar', 'pagination', 'router', 'search', 'steps'] },
  { id: 'studio-page-layout', categoryKey: 'PAGE_CHANGE', key: 'PAGE_LAYOUT', slug: 'page-layout', title: '页面布局', description: '安排页面头部、主体、重点区域和页尾。', iconKey: 'layout-dashboard', order: 70, terms: ['box-model', 'card-grid', 'flex', 'grid', 'responsive', 'sidebar', 'header', 'hero', 'footer'] },
  { id: 'studio-text-appearance', categoryKey: 'PAGE_CHANGE', key: 'TEXT_APPEARANCE', slug: 'text-appearance', title: '文字与外观', description: '统一字体、主题和设计变量。', iconKey: 'palette', order: 80, terms: ['typography', 'dark-mode', 'design-token'] },
  { id: 'studio-motion-pointers', categoryKey: 'PAGE_CHANGE', key: 'MOTION_POINTERS', slug: 'motion-pointers', title: '动画与鼠标', description: '解释状态变化、指针操作和运动节奏。', iconKey: 'mouse-pointer-2', order: 90, terms: ['animation', 'transition', 'easing', 'drag', 'event', 'focus', 'hover'] },
  { id: 'studio-api-basics', categoryKey: 'EXTERNAL_COMMUNICATION', key: 'API_BASICS', slug: 'api-basics', title: '接口基础', description: '理解请求、响应和前后端约定。', iconKey: 'cable', order: 10, terms: ['api'] },
] as const

function subcategoryFor(slug: string) {
  return studioSubcategoryDefinitions.find(item => (item.terms as readonly string[]).includes(slug)) || studioSubcategoryDefinitions[0]
}

function categoryFor(key: string) {
  return studioCategoryDefinitions.find(item => item.key === key) || studioCategoryDefinitions[0]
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
  const title = String(spec.subject.title || slug)
  const englishName = String(spec.subject.englishName || '').trim()
  const subcategory = subcategoryFor(slug)
  const category = categoryFor(subcategory.categoryKey)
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
    title,
    plainTitle: englishName && !title.toLocaleLowerCase('en').includes(englishName.toLocaleLowerCase('en')) ? englishName : '',
    summary: isTodo ? '待完成' : String(spec.pageGoal || ''),
    scene: isTodo ? '这个词条正在等待协作者认领和创作。' : String(spec.catalogScene || spec.pageGoal || ''),
    catalogPreview: spec.catalogPreview || undefined,
    category: category.title,
    categoryKey: category.key,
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
