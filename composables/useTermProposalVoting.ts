import { computed } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { TermProposalSummary } from '~/types/term-activity'

export function useTermProposalVoting(
  proposal: MaybeRefOrGetter<TermProposalSummary | undefined>,
  onRefresh?: () => void,
) {
  const api = useTermsApi()
  const { currentUser } = api
  const voting = ref('')
  const message = ref('')
  const selectedProposal = computed(() => toValue(proposal))
  const isOwnProposal = computed(() => Boolean(
    currentUser.value?.id
    && selectedProposal.value?.author.publicId === currentUser.value.id,
  ))
  const voteBlockReason = computed(() => {
    if (!currentUser.value) return '登录后才能参与投票。'
    if (isOwnProposal.value) return '不能给自己的建议投票。'
    if (currentUser.value.emailVerified === false) return '验证邮箱后才能参与投票。'
    return ''
  })

  async function submitVote(choice: 'APPROVE' | 'ADJUST' | 'REJECT') {
    const current = selectedProposal.value
    if (!current || voteBlockReason.value || voting.value) return
    voting.value = choice
    message.value = ''
    try {
      await api.vote(current.publicId, choice)
      message.value = '投票已记录'
      onRefresh?.()
    } catch (error: unknown) {
      message.value = termsApiErrorMessage(error, '投票失败，请稍后重试。')
    } finally {
      voting.value = ''
    }
  }

  async function withdrawVote() {
    const current = selectedProposal.value
    if (!current || voting.value) return
    voting.value = 'WITHDRAW'
    message.value = ''
    try {
      await api.deleteVote(current.publicId)
      message.value = '你的投票已撤回。'
      onRefresh?.()
    } catch (error: unknown) {
      message.value = termsApiErrorMessage(error, '撤回投票失败。')
    } finally {
      voting.value = ''
    }
  }

  return {
    currentUser,
    isOwnProposal,
    voteBlockReason,
    voting,
    message,
    submitVote,
    withdrawVote,
  }
}
