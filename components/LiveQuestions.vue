<template>
  <section v-if="questions.length" id="live-questions" class="terms-flat-section" data-home-reveal>
    <TermsHomeSectionHeading
      eyebrow="真实问答"
      title="别人卡住的问题，也可能正是你的问题"
      description="围绕具体词条继续追问：它适不适合当前场景、还缺哪些信息，以及怎样向 AI 补充说明。"
    >
      <a :href="siteHref('/community?topic=terms')" class="terms-flat-heading-link">查看全部讨论 →</a>
    </TermsHomeSectionHeading>
    <div class="terms-flat-question-list">
      <NuxtLink v-for="question in questions" :key="question.publicId" :to="questionLink(question)">
        <div class="terms-flat-question-author">
          <span class="terms-flat-question-avatar">
            <img v-if="avatarUrl(question)" :src="avatarUrl(question)" alt="" />
            <b v-else>{{ authorInitial(question) }}</b>
          </span>
          <span>
            <strong>{{ question.author.name || '社区用户' }}</strong>
            <small>
              @{{ compactId(question.author.publicId) }}
              ·
              <time :datetime="question.updatedAt">{{ formatQuestionDate(question.updatedAt) }}</time>
            </small>
          </span>
          <UiBadge :tone="question.status === 'RESOLVED' ? 'success' : 'warning'" dot>
            {{ question.status === 'RESOLVED' ? '已解决' : '讨论中' }}
          </UiBadge>
        </div>
        <div class="terms-flat-question-body">
          <p>{{ question.quoteSnapshot || '围绕词条正文继续追问' }}</p>
          <h3>{{ question.title }}</h3>
        </div>
        <footer>
          <span>{{ question.answerCount }} 个回答 · {{ question.likeCount }} 人关注</span>
          <b>查看讨论 ↗</b>
        </footer>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { TermQuestionFeedItem } from '~/types/term-activity'
import { termAvatarUrl } from '~/utils/term-contributors'
const { siteHref } = useSiteNavigation()
const { questionFeed } = useTermsApi()
const { data: questions } = await useAsyncData('terms-live-questions', async () => {
  try {
    return (await questionFeed()).slice(0, 6)
  } catch {
    return []
  }
}, { default: () => [] })
function questionLink(question: TermQuestionFeedItem) {
  return `/${question.termSlug}?panel=question&question=${question.publicId}#node-${question.nodeId}`
}
function avatarUrl(question: TermQuestionFeedItem) {
  return termAvatarUrl(question.author.avatar)
}
function authorInitial(question: TermQuestionFeedItem) {
  return String(question.author.name || 'U').slice(0, 1).toUpperCase()
}
function compactId(value: string) {
  const id = String(value || 'member').replace(/^user_/, '')
  return id.length > 12 ? `${id.slice(0, 8)}…` : id
}
function formatQuestionDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '最近更新'
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}
</script>
