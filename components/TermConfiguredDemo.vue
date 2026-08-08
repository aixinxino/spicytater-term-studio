<template>
  <TermDemoCanvas
    :eyebrow="showCanvasEyebrow ? demo.eyebrow : undefined"
    :title="undefined"
    :replayable="demo.templateKey === 'radio-hero' || demo.templateKey === 'checkbox-hero' || demo.templateKey === 'concept-hero'"
    @replay="heroReplayKey += 1"
  >
    <TermConfiguredRadioHero
      v-if="demo.templateKey === 'radio-hero'"
      :key="heroReplayKey"
      :config="radioHero"
    />
    <TermConfiguredCheckboxHero
      v-else-if="demo.templateKey === 'checkbox-hero'"
      :key="heroReplayKey"
      :config="checkboxHero"
    />
    <TermConfiguredConceptHero
      v-else-if="demo.templateKey === 'concept-hero'"
      :key="heroReplayKey"
      :config="conceptHero"
    />
    <TermConfiguredVariants
      v-else-if="demo.templateKey === 'variants-grid'"
      :variants="variants"
    />
    <TermConfiguredBehaviorScenarios
      v-else-if="demo.templateKey === 'behavior-scenarios'"
      :scenarios="scenarios"
    />
    <TermConfiguredUsageScenarios
      v-else-if="demo.templateKey === 'usage-scenarios'"
      :items="usageItems"
    />
    <TermConfiguredRadioCards
      v-else-if="demo.templateKey === 'radio-cards'"
      :demo-id="domId"
      :cards="cards"
      :failure-toggle="failureToggle"
    />
    <TermConfiguredRadioCards
      v-else-if="demo.templateKey === 'checkbox-cards'"
      :demo-id="domId"
      :cards="cards"
      :failure-toggle="failureToggle"
    />
    <TermConfiguredSearchSave
      v-else-if="demo.templateKey === 'search-save'"
      :demo-id="domId"
      :search="search"
      :save="save"
      :failure-toggle="failureToggle"
    />
    <TermConfiguredFormControls
      v-else-if="demo.templateKey === 'form-controls'"
      :items="items"
      :variant="String(demo.variant || '')"
      :presentation="String(demo.presentation || 'types')"
    />
    <TermConfiguredProfileSaveFlow
      v-else-if="demo.templateKey === 'profile-save-flow'"
      :title="String(demo.title || '')"
      :initial-draft="String(demo.initialDraft || '阿青')"
      :persisted-value="String(demo.persistedValue || '阿宁')"
    />
    <TermConfiguredProfileRefreshDebug
      v-else-if="demo.templateKey === 'profile-refresh-debug'"
      :title="String(demo.title || '')"
      :initial-draft="String(demo.initialDraft || '阿青')"
      :persisted-value="String(demo.persistedValue || '阿宁')"
    />
    <p v-else class="configured-demo-error" role="alert">这段演示的配置模板暂不可用。</p>
  </TermDemoCanvas>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import TermConfiguredRadioHero from './TermConfiguredRadioHero.vue'
import TermConfiguredCheckboxHero from './TermConfiguredCheckboxHero.vue'
import TermConfiguredConceptHero from './TermConfiguredConceptHero.vue'
import type {
  ConfiguredDemoCard,
  ConfiguredDemoConfig,
  ConfiguredDemoSearchConfig,
  ConfiguredDemoSaveConfig,
  ConfiguredDemoFormControlItem,
  ConfiguredDemoVariant,
  ConfiguredDemoBehaviorScenario,
  ConfiguredDemoUsageScenario,
  ConfiguredDemoRadioHeroConfig,
  ConfiguredDemoCheckboxHeroConfig,
  ConfiguredDemoConceptHeroConfig,
} from '~/types/term-configured-demo'

const props = defineProps<{
  config: Record<string, unknown>
  demoId?: string
}>()
const heroReplayKey = ref(0)

const demo = computed(() => props.config as unknown as ConfiguredDemoConfig)
const showCanvasEyebrow = computed(() => !['behavior-scenarios', 'usage-scenarios', 'variants-grid'].includes(String(demo.value.templateKey || ''))
  && demo.value.conceptHero?.kind !== 'link')
const cards = computed<ConfiguredDemoCard[]>(() => Array.isArray(demo.value.cards) ? demo.value.cards : [])
const variants = computed<ConfiguredDemoVariant[]>(() => Array.isArray(demo.value.variants) ? demo.value.variants : [])
const scenarios = computed<ConfiguredDemoBehaviorScenario[]>(() => Array.isArray(demo.value.scenarios) ? demo.value.scenarios : [])
const usageItems = computed<ConfiguredDemoUsageScenario[]>(() => Array.isArray(demo.value.usageItems) ? demo.value.usageItems : [])
const radioHero = computed<ConfiguredDemoRadioHeroConfig>(() => demo.value.radioHero || { options: [] })
const checkboxHero = computed<ConfiguredDemoCheckboxHeroConfig>(() => demo.value.checkboxHero || { options: [] })
const conceptHero = computed<ConfiguredDemoConceptHeroConfig>(() => {
  const source = (demo.value.conceptHero || {}) as Partial<ConfiguredDemoConceptHeroConfig>
  const topLevelEyebrow = (demo.value as ConfiguredDemoConfig & { eyebrow?: string }).eyebrow
  return {
    ...source,
    eyebrow: String(source.eyebrow || topLevelEyebrow || ''),
  } as ConfiguredDemoConceptHeroConfig
})
const failureToggle = computed(() => demo.value.failureToggle)
const search = computed<ConfiguredDemoSearchConfig>(() => demo.value.search || { items: [] })
const save = computed<ConfiguredDemoSaveConfig>(() => demo.value.save || {})
const items = computed<ConfiguredDemoFormControlItem[]>(() => Array.isArray(demo.value.items) ? demo.value.items : [])
const domId = computed(() => `configured-${String(props.demoId || 'demo').replace(/[^a-zA-Z0-9_-]/g, '-')}`)
</script>
