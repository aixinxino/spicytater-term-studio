<template>
  <dl class="grid gap-2">
    <div v-for="item in items" :key="item.key" class="grid grid-cols-[6rem_minmax(0,1fr)] gap-2">
      <dt class="text-xs text-[var(--ui-text-muted)]">{{ item.label }}</dt>
      <dd class="min-w-0 break-words text-xs">{{ item.value }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ config: Record<string, unknown> }>()
const labels: Record<string, string> = {
  title: '演示标题',
  subtitle: '演示说明',
  speedMs: '步骤速度',
  publisher: '发布方',
  url: '官方链接',
  language: '代码语言',
}
const items = computed(() => Object.entries(props.config)
  .filter(([key]) => !['engineKey', 'editableFields', 'answerVisibility'].includes(key))
  .map(([key, value]) => ({
    key,
    label: labels[key] || key,
    value: Array.isArray(value) ? value.join('、') : String(value ?? ''),
  })))
</script>
