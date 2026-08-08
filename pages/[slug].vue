<template>
  <TermStudioPageLayout v-if="term" :term="term" />
  <div v-else class="grid min-h-[70vh] place-items-center px-4 text-center">
    <div><p class="text-7xl font-black text-[var(--ui-action)]">404</p><h1 class="mt-4 text-2xl font-bold">这个词条还没放进工作台</h1><UiButton class="mt-6" to="/catalog">回表达目录</UiButton></div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const term = await useTermsApi().getTermBySlug(String(route.params.slug))
if (term) useSeoMeta({ title: `${term.title}：${term.plainTitle}`, description: term.summary })
</script>
