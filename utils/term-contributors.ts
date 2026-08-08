import type { TermContribution } from '~/types/term-activity'

export function uniqueTermContributors(contributions: TermContribution[]) {
  const seen = new Set<string>()
  return contributions.filter((item) => {
    if (seen.has(item.contributor.publicId)) return false
    seen.add(item.contributor.publicId)
    return true
  })
}

export function termAvatarUrl(value?: string) {
  const source = String(value || '').trim()
  if (!source || /^(?:https?:|data:|blob:)/i.test(source)) return source
  return source.startsWith('/') ? source : `/${source}`
}
