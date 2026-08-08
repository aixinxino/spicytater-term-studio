<template>
  <div class="mt-2 shrink-0 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3">
    <div class="flex min-w-0 items-center gap-2">
      <UiIcon class="shrink-0 text-[var(--ui-action)]">
        <Reply v-if="mode === 'reply'" :size="15" />
        <Flag v-else :size="15" />
      </UiIcon>
      <strong class="min-w-0 truncate text-sm">
        {{ mode === 'reply' ? `回复 @${targetName}` : `举报 @${targetName}` }}
      </strong>
      <UiBadge class="ms-auto shrink-0" :tone="mode === 'reply' ? 'primary' : 'warning'" size="sm">
        {{ mode === 'reply' ? '回复目标' : '举报目标' }}
      </UiBadge>
    </div>
    <blockquote class="mt-2 line-clamp-2 border-s-2 border-[var(--ui-border)] ps-2 text-xs leading-5 text-[var(--ui-text-muted)]">
      {{ excerpt }}
    </blockquote>
    <UiFormField class="mt-2" :label="mode === 'reply' ? '写下回复' : '举报说明'">
      <UiTextarea
        :model-value="modelValue"
        :rows="2"
        :max-height="100"
        :placeholder="mode === 'reply' ? `回复 @${targetName}…` : '请说明具体问题…'"
        @update:model-value="$emit('update:modelValue', $event)"
      />
    </UiFormField>
    <div class="mt-2 flex justify-end gap-2">
      <UiButton size="sm" variant="ghost" @click="$emit('cancel')">取消</UiButton>
      <UiButton size="sm" :disabled="modelValue.trim().length < minimumLength" :loading="loading" @click="$emit('submit')">
        {{ mode === 'reply' ? '发布回复' : '提交举报' }}
      </UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Flag from 'lucide-vue-next/dist/esm/icons/flag.js'
import Reply from 'lucide-vue-next/dist/esm/icons/reply.js'

const props = defineProps<{
  mode: 'reply' | 'report'
  targetName: string
  excerpt: string
  modelValue: string
  loading?: boolean
}>()
defineEmits<{
  'update:modelValue': [value: string]
  cancel: []
  submit: []
}>()
const minimumLength = computed(() => props.mode === 'reply' ? 2 : 4)
</script>
