import type { TermSection } from '~/data/terms'

export const TERM_FIXED_NODE_IDS = {
  takeaway: 'key-takeaway',
  quiz: 'understanding-check',
} as const

export function termContentNumbers(sections: TermSection[], options: { includeTakeaway?: boolean } = {}) {
  const result = new Map<string, string>()
  const majorNumbers = new Map<string, number>()
  const childCounts = new Map<string, number>()
  let majorCount = 0
  let currentMajorId = ''

  for (const section of sections) {
    if (section.level !== 2) {
      majorCount += 1
      currentMajorId = section.nodeId
      majorNumbers.set(section.nodeId, majorCount)
      result.set(section.nodeId, String(majorCount))
      continue
    }

    const parentId = section.parentNodeId || currentMajorId
    const parentNumber = majorNumbers.get(parentId) || majorCount || 1
    const childNumber = (childCounts.get(parentId) || 0) + 1
    childCounts.set(parentId, childNumber)
    result.set(section.nodeId, `${parentNumber}.${childNumber}`)
  }

  const fixedNodeIds = options.includeTakeaway
    ? [TERM_FIXED_NODE_IDS.takeaway, TERM_FIXED_NODE_IDS.quiz]
    : [TERM_FIXED_NODE_IDS.quiz]
  for (const nodeId of fixedNodeIds) {
    majorCount += 1
    result.set(nodeId, String(majorCount))
  }

  return result
}
