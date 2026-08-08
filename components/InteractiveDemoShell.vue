<template>
  <section
    :id="`demo-${demoNodeId}`"
    class="my-5 scroll-mt-24 sm:my-6"
    aria-label="本节互动演示"
  >
    <div class="-mx-2 sm:mx-0">
      <p
        v-if="title && canvasLayout !== 'subject-fill'"
        class="mb-3 text-sm font-bold text-[var(--ui-text)]"
      >
        {{ title }}
      </p>
      <ContributionHighlight transparent :contributions="contributions" :highlighted="hasActiveHighlight">
        <TermAnatomyDiagram v-if="anatomyReady" :interactive="true" :parts="anatomyParts">
          <template #preview="{ activeKey }">
            <TermComponentAnatomyPreview
              :kind="anatomyPreview.kind"
              :label="anatomyPreview.label"
              :placeholder="anatomyPreview.placeholder"
              :variant="anatomyPreview.variant"
              :interactive="anatomySubjectInteractive"
              :active-key="activeKey"
            />
          </template>
        </TermAnatomyDiagram>
        <template v-else-if="demoContractError">
          <p class="rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] px-4 py-3 text-sm font-semibold text-[var(--ui-text-muted)]" role="alert">{{ demoContractError }}</p>
        </template>
        <TermConfiguredDemo
          v-else-if="renderMode === 'configured-demo'"
          :config="config || {}"
          :demo-id="demoNodeId"
        />
        <template v-else-if="customSourceReady">
          <TermCssDemoPreview
            adaptive-height
            :defer-until-visible="false"
            flush
            :replayable="isHeroAutoplay"
            :interactive-controls="Boolean(config?.interactiveControls)"
            :canvas-layout="canvasLayout"
            :eyebrow="canvasEyebrow"
            :title="canvasLayout === 'subject-fill' ? undefined : title"
            :html="displayHtml"
            :css="displayCss"
          />
        </template>
        <TermFlowDemo v-else :config="config" />
      </ContributionHighlight>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermAnatomyPart } from '~/types/term-anatomy'
import type { TermContribution, TermProposalSummary } from '~/types/term-activity'
import { validateTermDemoContract, validateTermDemoSource } from '~/utils/term-css-demo'

const props = defineProps<{
  termSlug: string
  baseVersion: number
  demoNodeId?: string
  title?: string
  intro?: string
  config?: Record<string, unknown>
  contributions?: TermContribution[]
  proposals?: TermProposalSummary[]
  highlightedProposalId?: string
}>()
defineEmits<{
  proposalCreated: [payload: string]
  proposalChanged: []
}>()
const hasActiveHighlight = computed(() => Boolean(
  props.contributions?.some(item => new Date(item.highlightUntil).getTime() > Date.now()),
))
const customHtml = computed(() => typeof props.config?.html === 'string' ? props.config.html : '')
const customCss = computed(() => typeof props.config?.css === 'string' ? props.config.css : '')
const renderMode = computed(() => typeof props.config?.renderMode === 'string' ? props.config.renderMode : '')
const playbackMode = computed(() => typeof props.config?.playbackMode === 'string' ? props.config.playbackMode : '')
const isHeroAutoplay = computed(() => playbackMode.value === 'hero-autoplay' || playbackMode.value === 'narrative')
const canvasLayout = computed<'content' | 'subject-fill'>(() => props.config?.canvasLayout === 'subject-fill'
  ? 'subject-fill'
  : 'content')
const canvasEyebrow = computed(() => typeof props.config?.eyebrow === 'string' ? props.config.eyebrow : '')

const demoContractError = computed(() => validateTermDemoContract(props.config || {}, { termSlug: props.termSlug, nodeId: props.demoNodeId }))
const anatomyParts = computed<TermAnatomyPart[]>(() => {
  if (!Array.isArray(props.config?.parts)) return []
  return props.config.parts.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return []
    const value = item as Record<string, unknown>
    const key = typeof value.key === 'string' ? value.key.trim() : ''
    const title = typeof value.title === 'string' ? value.title.trim() : ''
    if (!key || !title) return []
    const placement = ['top', 'right', 'bottom', 'left'].includes(String(value.placement))
      ? value.placement as TermAnatomyPart['placement']
      : undefined
    return [{
      key,
      number: Number.isFinite(Number(value.number)) ? Number(value.number) : index + 1,
      title,
      english: typeof value.english === 'string' ? value.english : undefined,
      description: typeof value.description === 'string' ? value.description : '',
      placement,
      targetSelector: typeof value.targetSelector === 'string' ? value.targetSelector : undefined,
    }]
  })
})
const anatomyPreview = computed(() => {
  const value = props.config?.preview
  if (!value || typeof value !== 'object') return { kind: 'button', label: '保存资料' }
  const preview = value as Record<string, unknown>
  return {
    kind: typeof preview.kind === 'string' ? preview.kind : 'button',
    label: typeof preview.label === 'string' ? preview.label : '保存资料',
    placeholder: typeof preview.placeholder === 'string' ? preview.placeholder : '请输入邮箱',
    variant: typeof preview.variant === 'string' ? preview.variant : '',
  }
})
const anatomySubjectInteractive = computed(() => {
  const interaction = props.config?.anatomyInteraction
  if (!interaction || typeof interaction !== 'object') return true
  const value = interaction as Record<string, unknown>
  if ('componentInteractive' in value) return value.componentInteractive !== false
  return value.interactive !== false
})
const anatomyReady = computed(() => renderMode.value === 'component-anatomy' && anatomyParts.value.length > 0)
const customSourceReady = computed(() => Boolean(
  customHtml.value && customCss.value && !validateTermDemoSource(customHtml.value, customCss.value),
))
const displayHtml = computed(() => customHtml.value)
const displayCss = computed(() => customCss.value)
</script>
