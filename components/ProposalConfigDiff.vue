<template>
  <div v-if="hasConfig" class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-canvas-muted)] p-3">
    <p class="text-xs font-semibold text-[var(--ui-text-muted)]">结构化内容变化</p>
    <div v-if="kind === 'quiz'" class="mt-3 grid gap-3 md:grid-cols-2">
      <ConfigColumn label="修改前">
        <ol class="grid gap-1 text-sm text-[var(--ui-text-muted)]">
          <li v-for="option in beforeOptions" :key="option.id">{{ option.text }}</li>
        </ol>
        <p class="mt-2 text-xs text-[var(--ui-text-muted)]">{{ beforeConfig.explanation }}</p>
      </ConfigColumn>
      <ConfigColumn label="修改后" tone="success">
        <ol class="grid gap-1 text-sm">
          <li v-for="option in afterOptions" :key="option.id">{{ option.text }}</li>
        </ol>
        <p class="mt-2 text-xs text-[var(--ui-text-muted)]">{{ afterConfig.explanation }}</p>
      </ConfigColumn>
      <p class="md:col-span-2 text-xs text-[var(--ui-text-muted)]">正确答案由服务端保管，公开提案不会泄露。</p>
    </div>
    <div v-else-if="kind === 'code'" class="mt-3 grid gap-3 md:grid-cols-2">
      <ConfigColumn label="修改前"><pre class="whitespace-pre-wrap text-xs leading-6">{{ beforeConfig.code }}</pre></ConfigColumn>
      <ConfigColumn label="修改后" tone="success"><pre class="whitespace-pre-wrap text-xs leading-6">{{ afterConfig.code }}</pre></ConfigColumn>
    </div>
    <div v-else-if="kind === 'css-demo'" class="mt-3 grid gap-3 md:grid-cols-2">
      <ConfigColumn label="修改前">
        <p class="mb-1 text-xs font-semibold text-[var(--ui-text-muted)]">HTML</p>
        <pre class="max-h-40 overflow-auto whitespace-pre-wrap text-xs leading-5">{{ beforeConfig.html }}</pre>
        <p class="mb-1 mt-3 text-xs font-semibold text-[var(--ui-text-muted)]">CSS</p>
        <pre class="max-h-52 overflow-auto whitespace-pre-wrap text-xs leading-5">{{ beforeConfig.css }}</pre>
      </ConfigColumn>
      <ConfigColumn label="修改后" tone="success">
        <p class="mb-1 text-xs font-semibold text-[var(--ui-text-muted)]">HTML</p>
        <pre class="max-h-40 overflow-auto whitespace-pre-wrap text-xs leading-5">{{ afterConfig.html }}</pre>
        <p class="mb-1 mt-3 text-xs font-semibold text-[var(--ui-text-muted)]">CSS</p>
        <pre class="max-h-52 overflow-auto whitespace-pre-wrap text-xs leading-5">{{ afterConfig.css }}</pre>
      </ConfigColumn>
    </div>
    <div v-else class="mt-3 grid gap-3 text-sm md:grid-cols-2">
      <ConfigColumn label="修改前"><ConfigSummary :config="beforeConfig" /></ConfigColumn>
      <ConfigColumn label="修改后" tone="success"><ConfigSummary :config="afterConfig" /></ConfigColumn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{
  before?: Record<string, unknown>
  after?: Record<string, unknown>
}>()
const beforeConfig = computed(() => props.before || {})
const afterConfig = computed(() => props.after || {})
const hasConfig = computed(() => Object.keys(beforeConfig.value).length > 0 || Object.keys(afterConfig.value).length > 0)
const kind = computed(() => {
  if (Array.isArray(afterConfig.value.options) || Array.isArray(beforeConfig.value.options)) return 'quiz'
  if ('code' in afterConfig.value || 'code' in beforeConfig.value) return 'code'
  if ('html' in afterConfig.value || 'css' in afterConfig.value || 'html' in beforeConfig.value || 'css' in beforeConfig.value) return 'css-demo'
  return 'generic'
})
const beforeOptions = computed(() => normalizeOptions(beforeConfig.value.options))
const afterOptions = computed(() => normalizeOptions(afterConfig.value.options))
function normalizeOptions(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.map((item, index) => {
    const option = item as { id?: string; text?: string }
    return { id: option.id || String(index), text: option.text || '' }
  })
}
</script>
