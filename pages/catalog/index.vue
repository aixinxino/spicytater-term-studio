<template>
  <div class="terms-catalog-page">
    <main>
      <section class="terms-catalog-index-hero">
        <div>
          <p class="terms-catalog-kicker">EXPRESSION CATALOG</p>
          <h1>从你正在做的事，<br /><em>找到该说的词。</em></h1>
          <p>
            不用先补一套编程知识。选择当前场景，再查看其中会影响目标、交互、
            数据、工具和验收方式的专业表达。
          </p>
        </div>
        <div class="terms-catalog-index-hero__visual">
          <img :src="catalogAsset" alt="" />
        </div>
      </section>

      <section class="terms-catalog-index" aria-labelledby="catalog-heading">
        <header>
          <div>
            <span>专业分类</span>
            <h2 id="catalog-heading">{{ query ? '搜索结果' : '先选择一个场景' }}</h2>
          </div>
          <div class="terms-catalog-index__tools">
            <label class="terms-catalog-search terms-catalog-search--compact">
              <Search aria-hidden="true" />
              <UiInput v-model="query" placeholder="搜索分类、词条或使用场景" aria-label="搜索表达目录" />
            </label>
          </div>
        </header>

        <div v-if="filteredGroups.length" class="terms-catalog-category-grid">
          <NuxtLink
            v-for="(group, index) in filteredGroups"
            :key="group.key"
            :to="categoryPath(group)"
            class="terms-catalog-category-card"
            :data-tone="group.tone"
          >
            <header>

              <small>{{ String(index + 1).padStart(2, '0') }}</small>
            </header>
            <div>
              <h3>{{ group.title }}</h3>
              <p>{{ group.description }}</p>
            </div>
            <span class="terms-catalog-category-card__asset">
              <img v-if="group.asset" :src="group.asset" alt="" />
              <component v-else :is="group.icon" aria-hidden="true" />
            </span>
            <footer>
              <span>{{ group.terms.length ? `${group.terms.length} 个词条` : '内容整理中' }}</span>
              <b>进入分类 <UiFlowChevron /></b>
            </footer>
          </NuxtLink>
        </div>

        <UiSurface v-else class="terms-catalog-empty">
          <h2>暂时没有找到对应分类</h2>
          <p>换一个更短的关键词，或者先查看全部分类。</p>
          <UiButton variant="secondary" @click="query = ''">清除搜索</UiButton>
        </UiSurface>
      </section>

    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Search from 'lucide-vue-next/dist/esm/icons/search.js'
import catalogAsset from '~/assets/images/home/catalog-expression-guide.webp'
import { categoryPath, groupTermsByCategory } from '~/utils/term-catalog'

const query = ref('')
const api = useTermsApi()
const [{ data: items }, { data: categories }] = await Promise.all([
  useAsyncData('terms-catalog', api.listTerms, { default: () => [] }),
  useAsyncData('term-categories', api.listTermCategories, { default: () => [] }),
])
const groups = computed(() => groupTermsByCategory(items.value, {
  includeEmpty: true,
  categories: categories.value,
}))
const filteredGroups = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase('zh-CN')
  if (!keyword) return groups.value
  return groups.value.filter((group) => {
    const searchable = [
      group.title,
      group.description,
      ...group.terms.flatMap(term => [term.title, term.plainTitle, term.summary, term.scene]),
    ].join(' ').toLocaleLowerCase('zh-CN')
    return searchable.includes(keyword)
  })
})

useHead({
  title: '专业表达目录 — SPICYTATER',
  meta: [
    {
      name: 'description',
      content: '按前端交互、后端接口、Skills、设计风格、AI 协作等实际场景查找 Vibe Coding 专业表达。',
    },
  ],
})
</script>
