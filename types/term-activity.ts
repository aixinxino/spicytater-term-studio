import type { TermDocument } from '~/data/terms'

export interface TermActor {
  publicId: string
  name: string
  avatar?: string
}

export interface TermContribution {
  publicId: string
  proposalId: string
  summary: string
  revision: number
  nodeId: string
  highlightUntil: string
  createdAt: string
  reason?: string
  beforeText?: string
  afterText?: string
  beforeConfig?: Record<string, unknown>
  afterConfig?: Record<string, unknown>
  beforeDocument?: TermDocument
  afterDocument?: TermDocument
  votes?: { approve: number; adjust: number; reject: number }
  contributor: TermActor
  termSlug?: string
  termTitle?: string
}

export interface TermQuestionFeedItem {
  publicId: string
  title: string
  quoteSnapshot?: string
  rangeStart?: number
  rangeEnd?: number
  status: string
  answerCount: number
  likeCount: number
  updatedAt: string
  termSlug: string
  termTitle: string
  nodeId: string
  author: TermActor
}

export interface TermRelatedPost {
  publicId: string
  title: string
  summary?: string
  commentCount: number
  likeCount: number
  createdAt: string
  nodeId?: string
  author: TermActor
}

export interface TermLearningActivity {
  counts: Record<string, number>
  progress: Array<{
    termSlug: string
    termTitle: string
    plainTitle: string
    progressPercent: number
    reminderEnabled: boolean
    lastLearnedAt: string
    nodeId?: string
  }>
}

export interface TermQuestionSummary {
  publicId: string
  title: string
  content: string
  quoteSnapshot?: string
  rangeStart?: number
  rangeEnd?: number
  status: string
  answerCount: number
  likeCount: number
  createdAt: string
  nodeId: string
  auditStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ERROR' | 'MANUAL_APPROVED'
  auditReason?: string
  author: TermActor
}

export interface TermQuestionAnswer {
  publicId: string
  content: string
  isBest: boolean
  parentAnswerId?: string
  likeCount: number
  hasLiked?: boolean
  createdAt?: string
  auditStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ERROR' | 'MANUAL_APPROVED'
  auditReason?: string
  author?: Partial<TermActor>
}

export interface TermQuestionDetail {
  publicId: string
  title: string
  content: string
  status: string
  auditStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ERROR' | 'MANUAL_APPROVED'
  auditReason?: string
  answerCount: number
  likeCount: number
  bestAnswerId?: string
  nodeId: string
  author?: Partial<TermActor>
  answers: TermQuestionAnswer[]
}

export interface TermProposalUnit {
  publicId: string
  nodeId: string
  operation?: 'UPDATE' | 'INSERT' | 'MOVE' | 'ARCHIVE'
  module?: string
  before: {
    text?: string
    source?: string
    document?: TermDocument
    title?: string
    takeaway?: string
    parentNodeId?: string
    level?: number
    config?: Record<string, unknown>
    selectionText?: string
  }
  after: {
    text?: string
    source?: string
    document?: TermDocument
    title?: string
    takeaway?: string
    parentNodeId?: string
    level?: number
    config?: Record<string, unknown>
    selectionText?: string
  }
  beforePosition?: { parentNodeId?: string; beforeNodeId?: string; afterNodeId?: string }
  afterPosition?: { parentNodeId?: string; beforeNodeId?: string; afterNodeId?: string }
  status: string
}

export type TermProposalStatus =
  | 'VOTING'
  | 'DISCUSSING'
  | 'ADMIN_REVIEW'
  | 'NEEDS_ADJUSTMENT'
  | 'ADOPTED'
  | 'REJECTED'
  | 'WITHDRAWN'

export interface TermProposalSummary {
  publicId: string
  reason: string
  status: TermProposalStatus
  auditStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ERROR' | 'MANUAL_APPROVED'
  auditReason?: string
  baseRevision: number
  proposalRevision: number
  createdAt: string
  updatedAt: string
  author: TermActor
  units: TermProposalUnit[]
  votes: { approve: number; adjust: number; reject: number }
}
