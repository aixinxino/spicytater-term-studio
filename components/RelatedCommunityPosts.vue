<template>
  <section class="my-10">
    <p class="text-sm font-semibold text-[var(--ui-action)]">社区延伸</p>
    <h2 class="mt-1 text-2xl font-bold">看别人真实遇到过什么</h2>
    <div class="mt-5 grid gap-3 md:grid-cols-2">
      <a
        v-for="post in posts.slice(0, 2)"
        :key="post.publicId"
        class="group block min-w-0"
        :href="siteHref(`/community/post/${post.publicId}`)"
      >
        <UiSurface class="h-full !mb-0" compact interactive>
          <article class="flex min-w-0 items-center gap-3">
            <span class="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--ui-action-soft)] text-sm font-bold text-[var(--ui-action)] ring-2 ring-[var(--ui-surface)]">
              <img v-if="avatarUrl(post)" :src="avatarUrl(post)" class="size-full object-cover" alt="" />
              <span v-else>{{ authorInitial(post) }}</span>
            </span>
            <span class="min-w-0 flex-1">
              <h3 class="truncate font-semibold text-[var(--ui-text)] transition-colors group-hover:text-[var(--ui-action)]">
                {{ post.title }}
              </h3>
              <span class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ui-text-muted)]">
                <strong class="font-semibold text-[var(--ui-text-secondary)]">{{ post.author.name || '社区用户' }}</strong>
                <span>{{ post.commentCount }} 条讨论</span>
                <span v-if="post.likeCount">{{ post.likeCount }} 人点赞</span>
              </span>
            </span>
            <ArrowUpRight class="size-4 shrink-0 text-[var(--ui-text-muted)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ui-action)]" aria-hidden="true" />
          </article>
        </UiSurface>
      </a>
      <UiSurface v-if="!posts.length" class="!mb-0 md:col-span-2" compact>
        <p class="text-sm text-[var(--ui-text-muted)]">社区帖子还没有关联到这个词条。</p>
      </UiSurface>
    </div>
  </section>
</template>

<script setup lang="ts">
import ArrowUpRight from 'lucide-vue-next/dist/esm/icons/arrow-up-right.js'
import type { TermRelatedPost } from '~/types/term-activity'
import { termAvatarUrl } from '~/utils/term-contributors'

const props = defineProps<{ slug: string }>()
const { relatedPosts } = useTermsApi()
const { siteHref } = useSiteNavigation()
const { data: posts } = await useAsyncData(`related-posts-${props.slug}`, async () => {
  try {
    return await relatedPosts(props.slug)
  } catch {
    return []
  }
}, { default: () => [] })
function avatarUrl(post: TermRelatedPost) {
  return termAvatarUrl(post.author.avatar)
}
function authorInitial(post: TermRelatedPost) {
  return String(post.author.name || '社').slice(0, 1).toUpperCase()
}
</script>
