<template>
  <section v-if="contributions.length" id="recent-contributions" class="terms-flat-section" data-home-reveal>
    <TermsHomeSectionHeading
      eyebrow="共同完善"
      title="有分歧，就把答案改得更准确"
      description="真实项目里的疑问、补充和纠正会回到词条中，下一次再遇到同类问题时，不必从头猜。"
    />
    <div class="terms-flat-contribution-grid">
      <NuxtLink
        v-for="item in contributions"
        :key="item.publicId"
        :to="`/${item.termSlug}#node-${item.nodeId}`"
      >
        <header>
          <span class="terms-flat-contribution-avatar">
            <img v-if="avatar(item)" :src="avatar(item)" alt="" />
            <b v-else>{{ item.contributor.name.slice(0, 1) }}</b>
          </span>
          <div>
            <strong>{{ item.contributor.name }}</strong>
            <small>{{ formatDate(item.createdAt) }}</small>
          </div>
          <em>{{ contributionKind(item) }}</em>
        </header>
        <p>{{ item.summary }}</p>
        <footer>
          <span>查看这次修改</span>
          <ArrowRight aria-hidden="true" />
        </footer>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import ArrowRight from 'lucide-vue-next/dist/esm/icons/arrow-right.js'
import type { TermContribution } from '~/types/term-activity'
const { listRecentContributions } = useTermsApi()
const { data: contributions } = await useAsyncData('terms-recent-contributions', async () => {
  try {
    return (await listRecentContributions()).slice(0, 3)
  } catch {
    return []
  }
}, { default: () => [] })
function avatar(item: TermContribution) {
  const value = String(item.contributor.avatar || '').trim()
  if (!value || /^(?:https?:|data:|blob:)/i.test(value)) return value
  return value.startsWith('/') ? value : `/${value}`
}
function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium' }).format(new Date(value))
}
function contributionKind(item: TermContribution) {
  const content = `${item.summary} ${item.reason || ''}`
  if (/新增|补充|添加|创建/.test(content)) return '新增内容'
  if (/移动|归档|删除|移除|结构|章节/.test(content)) return '调整结构'
  return '完善说明'
}
</script>
