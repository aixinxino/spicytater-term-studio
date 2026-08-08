import type { TermContribution } from '~/types/term-activity'

function qualifiesForCommunityRecommendation(item: TermContribution) {
  const approve = item.votes?.approve || 0
  const reject = item.votes?.reject || 0
  const adjust = item.votes?.adjust || 0
  const decisions = approve + reject
  const participants = decisions + adjust
  if (participants >= 5) {
    return decisions > 0 && approve / decisions >= 0.7 && approve - reject >= 2
  }
  return participants >= 3 && participants <= 4 && approve === participants && adjust === 0 && reject === 0
}

function consensusScore(item: TermContribution) {
  const approve = item.votes?.approve || 0
  const reject = item.votes?.reject || 0
  const adjust = item.votes?.adjust || 0
  const decisions = approve + reject
  if (!qualifiesForCommunityRecommendation(item)) return undefined
  const z = 1.96
  const ratio = approve / decisions
  const denominator = 1 + (z * z) / decisions
  const centre = ratio + (z * z) / (2 * decisions)
  const margin = z * Math.sqrt((ratio * (1 - ratio) + (z * z) / (4 * decisions)) / decisions)
  const wilsonLowerBound = (centre - margin) / denominator
  const adjustmentPenalty = adjust / Math.max(1, decisions + adjust) * 0.08
  return wilsonLowerBound - adjustmentPenalty
}

export function preferredContribution(items: TermContribution[]) {
  const current = [...items].sort((a, b) =>
    b.revision - a.revision || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]!
  const ranked = items
    .map(item => ({ item, score: consensusScore(item) }))
    .filter((entry): entry is { item: TermContribution; score: number } => entry.score !== undefined)
    .sort((a, b) => b.score - a.score || b.item.revision - a.item.revision)
  return ranked[0]
    ? { item: ranked[0].item, hasConsensus: true }
    : { item: current, hasConsensus: false }
}
