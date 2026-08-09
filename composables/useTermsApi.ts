import { computed, ref } from 'vue'
import { studioCategoryDefinitions, studioSubcategoryDefinitions, studioTerm, studioTerms } from '~/data/studio-terms'

const currentUser = ref<Record<string, unknown> | null>(null)
const sessionReady = ref(true)
const categories = studioCategoryDefinitions.map(item => ({
  ...item,
  termCount: studioTerms.filter(term => term.categoryKey === item.key).length,
}))
const subcategories = studioSubcategoryDefinitions.map(item => ({
  publicId: item.id,
  key: item.key,
  slug: item.slug,
  title: item.title,
  description: item.description,
  iconKey: item.iconKey,
  order: item.order,
  termCount: studioTerms.filter(term => term.subcategoryKey === item.key).length,
  category: (() => {
    const category = categories.find(candidate => candidate.key === item.categoryKey) || categories[0]!
    return { publicId: category.publicId, key: category.key, slug: category.slug, title: category.title }
  })(),
}))

export interface TermCategory { publicId: string; key: string; slug: string; title: string; description: string; assetUrl?: string; iconKey?: string; tone?: 'blue'|'violet'|'orange'; order: number; featured: boolean; termCount: number }
export interface TermSubcategory { publicId: string; key: string; slug: string; title: string; description: string; iconKey?: string; order: number; termCount: number; category: { publicId: string; key: string; slug: string; title: string } }
export type TermContentRequestStatus = 'COLLECTING'|'ADOPTED'|'WRITING'|'PUBLISHED'|'DECLINED'|'MERGED'|'WITHDRAWN'
export interface TermContentRequest { publicId: string; type: 'CATEGORY'|'TERM'; name: string; reason: string; usageScenario: string; status: TermContentRequestStatus; supportCount: number; supported: boolean; createdAt: string; author: { publicId: string; name: string } }

export function termsApiErrorMessage(_error: unknown, fallback = '操作失败') { return fallback }

export function useTermsApi() {
  const empty = async () => [] as any[]
  return {
    currentUser,
    sessionReady,
    isAuthenticated: computed(() => false),
    restoreSession: async () => false,
    logout: async () => undefined,
    listTerms: async () => studioTerms,
    getTermBySlug: async (slug: string) => studioTerm(slug),
    listTermCategories: async () => categories,
    listTermSubcategories: async (categorySlug?: string) => categorySlug ? subcategories.filter(item => item.category.slug === categorySlug) : subcategories,
    listContentRequests: empty,
    listQuestions: empty,
    listProposals: empty,
    listContributions: empty,
    listRecentContributions: empty,
    relatedPosts: empty,
    questionFeed: empty,
    listNotifications: async () => ({ items: [] }),
    unreadNotificationCount: async () => ({ count: 0 }),
    searchAll: async (keyword: string) => ({ terms: studioTerms.filter(term => JSON.stringify(term).toLowerCase().includes(keyword.toLowerCase())) }),
    submitUnderstanding: async (slug: string, _revision: number, answers: Array<{ questionId: string; optionId: string }>) => {
      const term = studioTerm(slug)
      const results = answers.map(answer => {
        const question = term?.quiz.find(item => item.nodeId === answer.questionId) as any
        const correctOptionId = String(question?.correctOptionId || '')
        return { questionId: answer.questionId, selectedOptionId: answer.optionId, correctOptionId, correct: answer.optionId === correctOptionId, explanation: String(question?.explanation || '') }
      })
      return { correct: results.filter(item => item.correct).length, total: results.length, quizRevision: 1, eligibleForVote: false, results }
    },
    saveProgress: async () => undefined,
    getTermReactionState: async () => ({ liked: false, collected: false, likeCount: 0, collectCount: 0 }),
    toggleLike: async () => ({ active: false, count: 0 }),
    toggleCollect: async () => ({ active: false, count: 0 }),
    notificationPreferences: async () => ({}),
    updateNotificationPreferences: async () => ({}),
    createNotificationWsTicket: async () => ({}),
    syncNotifications: async () => ({ content: [], hasMore: false, latestId: 0 }),
    markNotificationRead: async () => undefined,
    markAllNotificationsRead: async () => undefined,
    listMyDiscussions: async () => ({ items: [] }),
    myActivity: async () => ({}),
    submitFeedback: async () => undefined,
    getProposal: async () => { throw new Error('离线工作台不提供社区提案') },
  }
}
