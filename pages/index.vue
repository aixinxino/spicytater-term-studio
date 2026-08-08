<template>
  <div ref="homeRoot" class="terms-home-flat">
    <main>
      <TermsHomeHero />
      <div class="terms-flat-content-shell">
        <BeginnerCategoryGrid :items="items" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const homeRoot = ref<HTMLElement | null>(null)
const { listTerms } = useTermsApi()
const { data: items } = await useAsyncData('terms-home', listTerms, { default: () => [] })

useTermsHomeMotion(homeRoot)

useHead({
  title: 'Vibe Coding 表达指南 — SPICYTATER',
  meta: [
    {
      name: 'description',
      content: '帮助不懂代码的人理解专业词，并准确描述目标、交互、限制与验收结果。',
    },
  ],
})
</script>
