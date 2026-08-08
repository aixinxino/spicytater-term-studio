<template>
  <div class="term-demo-editor" data-term-context-ignore>
    <div class="overflow-hidden rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] lg:grid lg:grid-cols-2">
      <div class="min-w-0 border-b border-[var(--ui-border)] lg:border-b-0 lg:border-r">
        <TermCssDemoPreview embedded :html="html" :css="css" />
      </div>
      <div class="term-demo-editor__code-pane min-w-0">
        <div
          class="term-demo-editor__tabs flex h-12 items-stretch justify-between border-b px-2"
          role="tablist"
          aria-label="演示代码类型"
        >
          <div class="flex items-stretch gap-1">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              role="tab"
              class="term-demo-editor__tab px-4 text-sm font-semibold transition"
              :class="{ 'is-active': activeTab === tab.key }"
              :aria-selected="activeTab === tab.key"
              :aria-controls="`demo-${tab.key}-panel`"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <span class="term-demo-editor__count self-center pr-2 text-xs">
            {{ activeTab === 'html' ? html.length : css.length }}
            /
            {{ activeTab === 'html' ? TERM_DEMO_HTML_LIMIT : TERM_DEMO_CSS_LIMIT }}
          </span>
        </div>
        <div
          v-show="activeTab === 'html'"
          id="demo-html-panel"
          role="tabpanel"
          aria-label="HTML 代码"
        >
          <TermCodeEditor
            v-model="html"
            embedded
            :show-toolbar="false"
            height="512px"
            filename="demo.html"
            language="html"
          />
        </div>
        <div
          v-show="activeTab === 'css'"
          id="demo-css-panel"
          role="tabpanel"
          aria-label="CSS 代码"
        >
          <TermCodeEditor
            v-model="css"
            embedded
            :show-toolbar="false"
            height="512px"
            filename="demo.css"
            language="css"
          />
        </div>
      </div>
    </div>
    <TermProposalSubmitRow
      v-model="reason"
      class="mt-4"
      :error="message || sourceError"
      placeholder="说明这版演示为什么更容易理解"
      submit-label="提交演示建议"
      :disabled="!canSubmit"
      :loading="submitting"
      @submit="submit"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  defaultTermDemoSource,
  TERM_DEMO_CSS_LIMIT,
  TERM_DEMO_HTML_LIMIT,
  validateTermDemoContract,
  validateTermDemoSource,
} from '~/utils/term-css-demo'

const props = defineProps<{
  termSlug: string
  baseVersion: number
  nodeId: string
  intro: string
  config: Record<string, unknown>
}>()
const emit = defineEmits<{
  ready: []
  created: [publicId: string]
}>()
const { message, submitting, submitProposal } = useTermProposalSubmission(() => props.termSlug)
const engineKey = String(props.config.engineKey || 'flow')
const defaults = defaultTermDemoSource(engineKey)
const html = ref(typeof props.config.html === 'string' ? props.config.html : defaults.html)
const css = ref(typeof props.config.css === 'string' ? props.config.css : defaults.css)
const activeTab = ref<'html' | 'css'>('css')
const tabs = [
  { key: 'html' as const, label: 'HTML' },
  { key: 'css' as const, label: 'CSS' },
]
const reason = ref('')
const sourceError = computed(() => validateTermDemoSource(html.value, css.value) || validateTermDemoContract({ ...props.config, renderMode: 'html-css', html: html.value, css: css.value }, { termSlug: props.termSlug, nodeId: props.nodeId }))
const canSubmit = computed(() => !sourceError.value && reason.value.trim().length >= 4)

onMounted(() => emit('ready'))

async function submit() {
  if (!canSubmit.value) return
  const nextConfig = { ...props.config }
  delete nextConfig.animationCode
  delete nextConfig.sandboxVersion
  Object.assign(nextConfig, {
    engineKey,
    renderMode: 'html-css',
    canvasLayout: 'subject-fill',
    html: html.value.trim(),
    css: css.value.trim(),
  })
  const result = await submitProposal({
    baseVersion: props.baseVersion,
    reason: reason.value.trim(),
    units: [{
      operation: 'UPDATE',
      nodeId: props.nodeId,
      module: 'INTERACTIVE_DEMO',
      beforeText: props.intro,
      afterText: props.intro,
      config: nextConfig,
    }],
  }, '提交失败，HTML 和 CSS 仍保留在编辑器里。')
  if (result) emit('created', result.publicId)
}
</script>
