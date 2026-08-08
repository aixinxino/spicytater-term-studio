<template>
  <main class="bg-[var(--ui-canvas)]">
    <div class="mx-auto max-w-[1500px] px-4 py-5 sm:px-6">
      <div class="grid items-start gap-6 xl:grid-cols-[14rem_minmax(0,1fr)]">
        <nav class="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--ui-text-muted)] xl:col-start-2" aria-label="面包屑">
          <NuxtLink to="/">表达指南</NuxtLink><span>/</span>
          <NuxtLink to="/catalog">{{ term.category }}</NuxtLink><span>/</span>
          <strong class="text-[var(--ui-text)]">{{ term.title }}</strong>
        </nav>
      </div>
      <div class="grid items-start gap-6 xl:grid-cols-[14rem_minmax(0,1fr)]">
        <TermTableOfContents :sections="term.sections" :active-node-id="activeNodeId" :show-takeaway="false" @navigate="activeNodeId = $event" />
        <article class="relative z-10 min-w-0">
          <TermHero :term="term" />
          <TermSectionRenderer
            :sections="term.sections"
            :questions="[]"
            :proposals="[]"
            :term-slug="term.slug"
            :base-version="1"
          />
          <UnderstandingCheck
            :section-number="quizNumber"
            :quiz="term.quiz"
            :quiz-revision="1"
            :base-version="1"
            :slug="term.slug"
            :node-contributions="{}"
            :proposals="[]"
          />
        </article>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import type { TermEntry } from '~/data/terms'
import { termContentNumbers } from '~/utils/term-section-numbering'

const props = defineProps<{ term: TermEntry }>()
const activeNodeId = ref(props.term.sections[0]?.nodeId || '')
const quizNumber = computed(() => termContentNumbers(props.term.sections).get('understanding-check'))
let observer: IntersectionObserver | null = null

onMounted(() => {
  const nodes = props.term.sections.map(section => document.getElementById(`node-${section.nodeId}`)).filter(Boolean) as HTMLElement[]
  observer = new IntersectionObserver((entries) => {
    const visible = entries.find(entry => entry.isIntersecting)
    const id = visible?.target.id.replace(/^node-/, '')
    if (id) activeNodeId.value = id
  }, { rootMargin: '-20% 0px -65% 0px' })
  nodes.forEach(node => observer?.observe(node))
})
onBeforeUnmount(() => observer?.disconnect())
</script>
