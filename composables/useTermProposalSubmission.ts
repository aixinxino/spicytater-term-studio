import type { MaybeRefOrGetter } from 'vue'

export function useTermProposalSubmission(termSlug: MaybeRefOrGetter<string>) {
  const api = useTermsApi()
  const { goToLogin } = useSiteNavigation()
  const appMessage = useAppMessage()
  const message = ref('')
  const submitting = ref(false)

  async function submitProposal(
    body: Record<string, unknown>,
    failureMessage: string,
  ) {
    if (submitting.value) return
    if (!api.isAuthenticated.value) {
      goToLogin()
      return
    }
    submitting.value = true
    message.value = ''
    try {
      const result = await api.createProposal(toValue(termSlug), body)
      return result
    } catch (error: unknown) {
      message.value = termsApiErrorMessage(error, failureMessage)
      appMessage.error(message.value)
      return undefined
    } finally {
      submitting.value = false
    }
  }

  return {
    message,
    submitting,
    submitProposal,
  }
}
