import type { TermQuestionDetail } from '~/types/term-activity'

const requestCaches = new WeakMap<object, Map<string, Promise<TermQuestionDetail>>>()

export function useTermQuestionDetails() {
  const api = useTermsApi()
  const cache = useState<Record<string, TermQuestionDetail>>('term-question-detail-cache', () => ({}))
  const requests = requestCaches.get(cache) ?? new Map<string, Promise<TermQuestionDetail>>()
  if (!requestCaches.has(cache)) requestCaches.set(cache, requests)

  async function load(publicId: string, force = false) {
    if (!force && cache.value[publicId]) return cache.value[publicId]
    if (!force && requests.has(publicId)) return requests.get(publicId)!
    const request = api.getQuestion(publicId)
      .then(question => {
        cache.value = { ...cache.value, [publicId]: question }
        return question
      })
      .finally(() => requests.delete(publicId))
    requests.set(publicId, request)
    return request
  }

  return {
    cache,
    prefetch: (publicId: string) => load(publicId).catch(() => undefined),
    refresh: (publicId: string) => load(publicId, true),
    refreshIfLoaded: (publicId: string) => cache.value[publicId]
      ? load(publicId, true).catch(() => undefined)
      : Promise.resolve(undefined),
  }
}
