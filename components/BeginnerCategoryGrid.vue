<template>
  <section v-if="visibleGroups.length" id="categories" class="terms-flat-section" data-home-reveal>
    <TermsHomeSectionHeading
      eyebrow="按场景查找"
      title="你正准备让 AI 做什么？"
      description="不用先判断它属于哪门技术。找到正在处理的事情，再看其中会用到哪些专业表达。"
    >
      <NuxtLink to="/catalog" class="terms-flat-heading-link">打开完整目录 →</NuxtLink>
    </TermsHomeSectionHeading>
    <div class="terms-flat-category-grid">
      <NuxtLink
        v-for="group in visibleGroups"
        :key="group.key"
        :to="categoryPath(group)"
        class="terms-flat-category"
        :data-tone="group.tone"
      >
        <span class="terms-flat-category__visual">
          <img v-if="group.asset" :src="group.asset" alt="" loading="lazy" decoding="async" />
          <span v-else class="terms-flat-category__icon">
          <component :is="group.icon" aria-hidden="true" />
          </span>
        </span>
        <div class="terms-flat-category__copy">
          <h3>{{ group.title }}</h3>
          <p>{{ group.description }}</p>
        </div>
        <footer>
          <span>{{ group.terms.length ? `${group.terms.length} 个词条` : '内容整理中' }}</span>
          <b>
            进入分类
            <ArrowRight aria-hidden="true" />
          </b>
        </footer>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ArrowRight from 'lucide-vue-next/dist/esm/icons/arrow-right.js'
import type { TermEntry } from '~/data/terms'
import { categoryPath, featuredCatalogGroups } from '~/utils/term-catalog'

const props = defineProps<{ items: TermEntry[] }>()
const { listTermCategories } = useTermsApi()
const { data: categories } = await useAsyncData('term-categories', listTermCategories, { default: () => [] })
const visibleGroups = computed(() => featuredCatalogGroups(props.items, categories.value).slice(0, 6))
</script>
