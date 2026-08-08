<template>
  <div class="term-code-editor" :class="{ 'term-code-editor--embedded': embedded }">
    <div v-if="showToolbar" class="term-code-editor__toolbar">
      <span class="term-code-editor__lights" aria-hidden="true">
        <i class="bg-[var(--ui-danger)]"></i>
        <i class="bg-[var(--ui-warning)]"></i>
        <i class="bg-[var(--ui-success)]"></i>
      </span>
      <span class="term-code-editor__filename">{{ filename }}</span>
      <div class="term-code-editor__actions">
        <span>{{ languageLabel }}</span>
        <UiButton size="sm" variant="ghost" @click="copyCode">
          <template #icon><Check v-if="copied" :size="14" /><Copy v-else :size="14" /></template>
          {{ copied ? '已复制' : '复制代码' }}
        </UiButton>
      </div>
    </div>
    <div class="term-code-editor__body" :style="{ height: editorHeight }">
      <pre
        class="term-code-editor__lines"
        aria-hidden="true"
        :style="{ transform: `translateY(-${scrollTop}px)` }"
      >{{ lineNumbers }}</pre>
      <pre
        ref="highlightLayer"
        class="term-code-editor__highlight"
        aria-hidden="true"
      ><code v-html="highlightedCode"></code></pre>
      <textarea
        ref="textarea"
        :value="modelValue"
        class="term-code-editor__textarea"
        aria-label="可编辑代码"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        @input="updateCode"
        @scroll="syncScroll"
      ></textarea>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import xml from 'highlight.js/lib/languages/xml'
import Check from 'lucide-vue-next/dist/esm/icons/check.js'
import Copy from 'lucide-vue-next/dist/esm/icons/copy.js'

hljs.registerLanguage('bash', bash)
hljs.registerLanguage('css', css)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('javascript', javascript)

const props = withDefaults(defineProps<{
  modelValue: string
  filename: string
  language: 'bash' | 'javascript' | 'html' | 'css'
  showToolbar?: boolean
  embedded?: boolean
  height?: string
}>(), {
  showToolbar: true,
  embedded: false,
  height: '',
})
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const textarea = ref<HTMLTextAreaElement>()
const highlightLayer = ref<HTMLElement>()
const scrollTop = ref(0)
const copied = ref(false)
const lineCount = computed(() => props.modelValue.split('\n').length)
const lineNumbers = computed(() => Array.from({ length: lineCount.value }, (_, index) => index + 1).join('\n'))
const editorHeight = computed(() => props.height || `${Math.min(Math.max(lineCount.value, 7), 16) * 28 + 32}px`)
const languageLabel = computed(() => ({
  bash: 'Shell',
  javascript: 'JavaScript',
  html: 'HTML',
  css: 'CSS',
})[props.language])
const highlightedCode = computed(() => `${hljs.highlight(props.modelValue, { language: props.language }).value}\n`)

function updateCode(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}
function syncScroll() {
  if (!textarea.value || !highlightLayer.value) return
  highlightLayer.value.scrollTop = textarea.value.scrollTop
  highlightLayer.value.scrollLeft = textarea.value.scrollLeft
  scrollTop.value = textarea.value.scrollTop
}
async function copyCode() {
  await navigator.clipboard.writeText(props.modelValue)
  copied.value = true
  window.setTimeout(() => { copied.value = false }, 1200)
}
</script>
