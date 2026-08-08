<template>
  <section v-if="featuredItems.length" id="featured" class="terms-flat-section" data-home-reveal>
    <TermsHomeSectionHeading
      eyebrow="常被提到"
      title="AI 说了一个词，你要知道它影响什么"
      description="每个词条都从真实需求出发：什么时候会遇到、怎样继续追问，以及最后检查什么。"
    />
    <div class="terms-flat-term-grid">
      <NuxtLink v-for="term in featuredItems" :key="term.slug" :to="`/${term.slug}`" class="terms-flat-term-card">
        <header>
          <span>{{ term.category }}</span>
          <small>{{ term.duration }} 分钟</small>
        </header>
        <div class="terms-flat-term-card__copy">
          <h3>{{ term.title }}</h3>
          <strong>{{ term.plainTitle }}</strong>
          <p>{{ term.summary }}</p>
        </div>
        <footer>查看词条 <b>→</b></footer>
      </NuxtLink>
    </div>
    <NuxtLink v-if="items.length > initialLimit" to="/catalog" class="terms-flat-more">
      还有更多表达，前往完整目录查找 →
    </NuxtLink>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermEntry } from '~/data/terms'

const props = defineProps<{ items: TermEntry[] }>()
const initialLimit = 6
const featuredItems = computed(() => [...props.items]
  .sort((left, right) => {
    const rightScore = Number(right.likeCount || 0) + Number(right.collectCount || 0) * 2
    const leftScore = Number(left.likeCount || 0) + Number(left.collectCount || 0) * 2
    return rightScore - leftScore
  })
  .slice(0, initialLimit))
</script>
