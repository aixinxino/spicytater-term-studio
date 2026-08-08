import type { TermContribution } from '~/types/term-activity'

export type TermSlug = string

export interface TermDocumentMark {
  type: 'bold' | 'italic' | 'underline' | 'strike' | 'code' | 'highlight' | 'term-link'
  attrs?: { slug?: string }
}

export interface TermDocumentLeaf {
  type: 'text'
  text: string
  marks?: TermDocumentMark[]
}

export interface TermDocumentBlock {
  type: 'paragraph' | 'heading' | 'bullet' | 'numbered' | 'quote' | 'callout' | 'divider'
  attrs?: Record<string, string>
  content?: TermDocumentLeaf[]
}

export interface TermDocument {
  type: 'doc'
  content: TermDocumentBlock[]
  text: string
  source?: string
}

export interface TermInlineDemo {
  nodeId: string
  title?: string
  position?: number
  intro?: string
  config?: Record<string, unknown>
  contributions?: TermContribution[]
}

export interface TermCatalogPreview {
  schemaVersion: number
  templateKey: string
  sourceScenarioId: string
  caption: string
  visibleLabels?: string[]
  behaviorContract: Record<string, unknown>
}

export interface TermSection {
  nodeId: string
  module?: string
  parentNodeId?: string
  level?: number
  sortOrder?: number
  title: string
  eyebrow?: string
  role?: 'hero' | 'confusion' | 'anatomy' | 'variants' | 'behavior-scenarios' | 'usage-scenarios' | 'agent-brief'
  body: string[]
  editableText?: string
  document?: TermDocument
  source?: string
  demos?: TermInlineDemo[]
  revision?: number
  contributions?: TermContribution[]
  takeaway?: string
}

export interface TermQuizQuestion {
  nodeId: string
  question: string
  options: Array<{ id: string; text: string }>
  explanation?: string
}

export interface TermEntry {
  publicId: string
  slug: TermSlug
  title: string
  plainTitle: string
  summary: string
  scene: string
  catalogPreview?: TermCatalogPreview
  category: string
  categoryKey?: string
  subcategoryId?: string
  subcategoryKey?: string
  subcategorySlug?: string
  subcategory?: string
  duration: number
  revision?: number
  quizRevision?: number
  likeCount?: number
  collectCount?: number
  liked?: boolean
  collected?: boolean
  sections: TermSection[]
  takeawayNodeId?: string
  takeawayTitle?: string
  takeawayText?: string
  quiz: TermQuizQuestion[]
  nodeContributions?: Record<string, TermContribution[]>
}

// 正式内容全部来自内容系统，不再以内置样例作为接口失败时的兜底内容。
export const terms: Record<string, TermEntry> = {}

export function getTerm(slug: string) {
  return terms[slug as TermSlug] ?? null
}
