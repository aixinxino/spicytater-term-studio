<template>
  <section class="term-request-pool">
    <header>
      <div>
        <span>内容需求池</span>
        <h2>你想看的，也可能是别人正在等的。</h2>
        <p>这里收集尚未制作的分类和词条。支持数会帮助管理员判断优先级，但不会自动变成正式内容。</p>
      </div>
      <div v-if="items.length" class="term-request-pool__actions">
        <button :class="{ active: sort === 'latest' }" type="button" @click="changeSort('latest')">最新提交</button>
        <UiButton @click="emit('create')">提出内容需求</UiButton>
      </div>
    </header>

    <div v-if="items.length" class="term-request-pool__grid">
      <article v-for="item in items.slice(0, 6)" :key="item.publicId" class="term-request-card">
        <header>
          <span>{{ item.type === 'CATEGORY' ? '新分类' : item.category?.title || '新词条' }}</span>
          <small :data-status="item.status">{{ statusLabel[item.status] || item.status }}</small>
        </header>
        <h3>{{ item.name }}</h3>
        <p>{{ item.reason }}</p>
        <footer>
          <span class="term-request-card__author">
            <img v-if="item.author.avatar" :src="item.author.avatar" alt="" />
            <i v-else>{{ item.author.name.slice(0, 1).toUpperCase() }}</i>
            <span><b>{{ item.author.name }}</b><small>{{ shortId(item.author.publicId) }}</small></span>
          </span>
          <button
            type="button"
            class="term-request-card__support"
            :class="{ active: item.supported, 'is-bursting': burstIds.has(item.publicId) }"
            :disabled="pendingId === item.publicId || item.status === 'MERGED'"
            @click="support(item)"
          >
            <BellPlus aria-hidden="true" />
            <span>{{ item.supported ? '已催更' : '催更' }}</span>
            <b>{{ item.supportCount }}</b>
            <span
              v-if="burstIds.has(item.publicId)"
              class="term-request-card__burst"
              aria-hidden="true"
            >
              <i v-for="particle in 3" :key="particle">+1</i>
            </span>
          </button>
        </footer>
      </article>
    </div>

    <UiSurface v-else class="terms-catalog-empty">
      <h2>需求池还是空的</h2>
      <p>如果目录里没有你要找的内容，可以提交第一个需求。</p>
      <UiButton @click="emit('create')">提出内容需求</UiButton>
    </UiSurface>
  </section>
</template>

<script setup lang="ts">
import BellPlus from 'lucide-vue-next/dist/esm/icons/bell-plus.js'
import type { TermContentRequest } from '~/composables/useTermsApi'

const props = defineProps<{
  items: TermContentRequest[]
  sort: 'popular' | 'latest'
  pendingId?: string
  supportBurstId?: string
  supportBurstVersion?: number
}>()
const emit = defineEmits<{
  create: []
  support: [item: TermContentRequest]
  'update:sort': [value: 'popular' | 'latest']
}>()

const statusLabel: Record<string, string> = {
  COLLECTING: '征集中',
  ADOPTED: '已采纳',
  WRITING: '制作中',
  PUBLISHED: '已发布',
  DECLINED: '暂不制作',
  MERGED: '已合并',
  WITHDRAWN: '已撤回',
}
const burstIds = ref(new Set<string>())
let burstTimer: ReturnType<typeof setTimeout> | undefined

watch(
  () => props.supportBurstVersion,
  () => {
    if (!props.supportBurstId) return
    burstIds.value = new Set([props.supportBurstId])
    if (burstTimer) clearTimeout(burstTimer)
    burstTimer = setTimeout(() => { burstIds.value = new Set() }, 1250)
  },
)
onBeforeUnmount(() => { if (burstTimer) clearTimeout(burstTimer) })

function shortId(publicId = '') {
  return publicId ? `@${publicId.replace(/-/g, '').slice(0, 7)}` : ''
}
function support(item: TermContentRequest) {
  emit('support', item)
}
function changeSort(value: 'popular' | 'latest') {
  emit('update:sort', value)
}
</script>
