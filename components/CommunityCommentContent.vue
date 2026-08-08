<template>
  <div class="community-comment" :class="{ 'community-comment--compact': compact }">
    <span class="community-comment__avatar">
      <img v-if="comment.user?.avatar" :src="comment.user.avatar" alt="" />
      <span v-else>{{ avatarInitial }}</span>
    </span>
    <div class="community-comment__body">
      <header>
        <span class="community-comment__user">
          <strong>{{ comment.user?.username || '匿名用户' }}</strong>
          <UiBadge v-if="isAuthor" tone="primary" size="sm">作者</UiBadge>
          <UiBadge v-if="commenterIsAdmin" tone="info" size="sm">管理员</UiBadge>
          <UiBadge v-if="comment.auditStatus === 'PENDING'" tone="info" size="sm">审核中</UiBadge>
          <UiBadge v-else-if="comment.auditStatus === 'REJECTED' || comment.auditStatus === 'ERROR'" tone="danger" size="sm">未通过</UiBadge>
          <slot name="identity" />
        </span>
        <span v-if="comment.replyToUsername" class="community-comment__reply-to">
          <UiIcon><ArrowRight /></UiIcon>{{ comment.replyToUsername }}
        </span>
        <time v-if="comment.createdAt">{{ formatTime(comment.createdAt) }}</time>
      </header>
      <p>{{ comment.content || '' }}</p>
      <small
        v-if="comment.auditReason && (comment.auditStatus === 'REJECTED' || comment.auditStatus === 'ERROR')"
        class="-mt-1 mb-2 block text-xs leading-5 text-[var(--ui-danger)]"
      >
        {{ comment.auditReason }}
      </small>
      <div v-if="interactive" class="community-comment__actions">
        <UiReactionButton
          variant="plain"
          accent="var(--ui-danger)"
          label="点赞"
          :active="Boolean(comment.hasLiked)"
          :count="comment.likeCount || 0"
          class="community-comment__count-action"
          @click="$emit('like', comment)"
        >
          <template #icon><Heart :size="14" /></template>
        </UiReactionButton>
        <UiIconButton
          size="sm"
          label="回复"
          class="community-comment__count-action"
          :class="{ 'is-active': activeAction === 'reply' }"
          @click="$emit('reply', comment)"
        >
          <MessageCircle :size="14" />
          <small>{{ comment.replyCount || 0 }}</small>
        </UiIconButton>
        <UiIconButton
          size="sm"
          label="举报"
          :class="{ 'is-active': activeAction === 'report' }"
          @click="$emit('report', comment.id)"
        >
          <Flag :size="14" />
        </UiIconButton>
        <slot name="actions" />
      </div>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ArrowRight from 'lucide-vue-next/dist/esm/icons/arrow-right.js'
import Flag from 'lucide-vue-next/dist/esm/icons/flag.js'
import Heart from 'lucide-vue-next/dist/esm/icons/heart.js'
import MessageCircle from 'lucide-vue-next/dist/esm/icons/message-circle.js'

interface CommunityComment {
  id: string
  content: string
  createdAt?: string
  hasLiked?: boolean
  likeCount?: number
  replyCount?: number
  replyToUsername?: string
  auditStatus?: string
  auditReason?: string
  user?: { id?: string; username?: string; avatar?: string; roles?: Array<string | { name?: string }> }
}
const props = withDefaults(defineProps<{
  comment: CommunityComment
  isAuthor?: boolean
  compact?: boolean
  activeAction?: '' | 'reply' | 'report'
  interactive?: boolean
}>(), {
  interactive: true,
})
const emit = defineEmits<{
  like: [comment: CommunityComment]
  reply: [comment: CommunityComment]
  report: [id: string]
}>()
const commenterIsAdmin = computed(() => (props.comment.user?.roles || [])
  .some(role => String(typeof role === 'string' ? role : role?.name).toUpperCase() === 'ADMIN'))
const avatarInitial = computed(() => String(props.comment.user?.username || '?').slice(0, 1).toUpperCase())
function formatTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(new Date(value))
}
</script>
