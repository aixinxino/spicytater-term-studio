<template>
  <div class="terms-catalog-page">
    <main>
      <nav class="terms-catalog-breadcrumb" aria-label="面包屑">
        <NuxtLink to="/catalog">全部分类</NuxtLink>
        <ChevronRight aria-hidden="true" />
        <strong>{{ group.title }}</strong>
      </nav>

      <section class="terms-catalog-category-hero catalog-category-hero--compact">
        <span v-if="group.asset" class="catalog-category-hero__asset">
          <img :src="group.asset" alt="" decoding="async" />
        </span>
        <span v-else class="terms-catalog-category-hero__icon" :data-tone="group.tone">
          <component :is="group.icon" aria-hidden="true" />
        </span>
        <div>
          <p class="terms-catalog-kicker">{{ group.slug.replaceAll('-', ' ') }}</p>
          <h1>{{ group.title }}</h1>
          <p>{{ group.description }}</p>
        </div>
        <div class="terms-catalog-category-hero__meta">
          <strong>{{ group.terms.length }}</strong>
          <span>个创作任务</span>
        </div>
      </section>

      <div class="catalog-subcategory-layout">
        <aside class="catalog-subcategory-nav">
          <header>
            <span>本分类内容</span>
            <NuxtLink to="/catalog">返回总目录</NuxtLink>
          </header>
          <nav aria-label="本分类二级菜单">
            <a v-for="subcategory in subgroups" :key="subcategory.key" :href="`#${subcategory.id}`">
              <component :is="subcategory.icon" aria-hidden="true" />
              <span>{{ subcategory.title }}</span>
              <small>{{ subcategory.terms.length }}</small>
            </a>
          </nav>
        </aside>

        <section class="catalog-subcategory-content">
          <header class="catalog-subcategory-toolbar">
            <div>
              <strong>{{ filteredTermCount }} / {{ group.terms.length }}</strong>
            </div>
            <label class="terms-catalog-search terms-catalog-search--compact">
              <Search aria-hidden="true" />
              <UiInput v-model="query" placeholder="在本分类中搜索" aria-label="在本分类中搜索内容" />
            </label>
          </header>

          <div v-if="filteredSubgroups.length" class="catalog-subcategory-sections">
            <section v-for="subcategory in filteredSubgroups" :id="subcategory.id" :key="subcategory.key" class="catalog-subcategory-section">
              <header>
                <div><h2>{{ subcategory.title }}</h2><span>{{ subcategory.terms.length }} 个内容</span></div>
                <p>{{ subcategory.description }}</p>
              </header>

              <div class="catalog-term-card-grid">
                <article v-for="term in subcategory.terms" :key="term.slug" class="catalog-term-card">
                  <NuxtLink :to="`/${term.slug}`" class="catalog-term-card__heading">
                    <h3>
                      <span>{{ term.plainTitle || term.title }}</span>
                      <small v-if="termEnglishName(term)">{{ termEnglishName(term) }}</small>
                    </h3>
                  </NuxtLink>
                  <blockquote>
                    <p>{{ term.scene || term.plainTitle }}</p>
                  </blockquote>
                  <div v-if="term.duration === 0" class="grid gap-2 rounded-xl border border-dashed border-[color-mix(in_srgb,var(--ui-action)_38%,var(--ui-border))] bg-[var(--ui-action-soft)] p-4">
                    <UiBadge tone="info" class="justify-self-start">待完成</UiBadge>
                    <strong class="text-sm text-[var(--ui-text)]">等待协作者认领</strong>
                    <span class="text-xs leading-5 text-[var(--ui-text-muted)]">进入对应目录，完成正文、首屏动画、互动示例和答题。</span>
                  </div>
                  <TermCatalogPreview v-else :slug="term.slug" :title="term.title" :catalog-preview="term.catalogPreview" />
                </article>
              </div>
            </section>
          </div>

          <UiSurface v-else class="terms-catalog-empty">
            <h2>{{ query ? '没有找到对应内容' : '这个分类正在整理' }}</h2>
            <p v-if="query">换一个更短的关键词，或清除搜索查看全部内容。</p>
            <p v-else>发布二级菜单和词条后，内容会自动出现在这里。</p>
            <UiButton v-if="query" variant="secondary" @click="query = ''">清除搜索</UiButton>
            <UiButton v-else to="/catalog" variant="secondary">返回全部分类</UiButton>
          </UiSurface>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'
import Search from 'lucide-vue-next/dist/esm/icons/search.js'
import { catalogGroupBySlug, groupTermsBySubcategory, termEnglishName } from '~/utils/term-catalog'

const route = useRoute()
const query = ref('')
const categorySlug = computed(() => {
  const value = route.params.category
  return Array.isArray(value) ? String(value[0] || '') : String(value || '')
})
const api = useTermsApi()
const [{ data: items }, { data: categories }, { data: subcategories }] = await Promise.all([
  useAsyncData('terms-catalog', api.listTerms, { default: () => [] }),
  useAsyncData('term-categories', api.listTermCategories, { default: () => [] }),
  useAsyncData(
    () => `term-subcategories-${categorySlug.value}`,
    () => api.listTermSubcategories(categorySlug.value),
    { default: () => [], watch: [categorySlug] },
  ),
])
const selectedGroup = computed(() => catalogGroupBySlug(items.value, categorySlug.value, categories.value))
if (!selectedGroup.value) throw createError({ statusCode: 404, statusMessage: '这个专业分类不存在' })

const group = computed(() => selectedGroup.value!)
const subgroups = computed(() => groupTermsBySubcategory(group.value.terms, subcategories.value, group.value.key))
const filteredSubgroups = computed(() => {
  const keyword = query.value.trim().toLocaleLowerCase('zh-CN')
  if (!keyword) return subgroups.value
  return subgroups.value.flatMap((subcategory) => {
    const terms = subcategory.terms.filter(term =>
      [term.title, term.plainTitle, term.summary, term.scene, term.subcategory]
        .join(' ')
        .toLocaleLowerCase('zh-CN')
        .includes(keyword),
    )
    return terms.length ? [{ ...subcategory, terms }] : []
  })
})
const filteredTermCount = computed(() => filteredSubgroups.value.reduce((total, item) => total + item.terms.length, 0))
watch(categorySlug, () => { query.value = '' })

useHead(() => ({
  title: `${group.value.title} — 内容目录`,
  meta: [{ name: 'description', content: group.value.description }],
  bodyAttrs: { class: 'catalog-category-page-active' },
}))
</script>
