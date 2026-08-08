<template>
  <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
    <UiFormField class="min-w-0 flex-1" :label="label" :error="error" :for-id="reasonInputId">
      <UiInput
        :id="reasonInputId"
        :model-value="modelValue"
        :placeholder="placeholder"
        @update:model-value="$emit('update:modelValue', String($event))"
      />
    </UiFormField>
    <slot name="before-submit" />
    <UiButton
      class="shrink-0"
      :disabled="disabled"
      :loading="loading"
      @click="$emit('submit')"
    >
      {{ submitLabel }}
    </UiButton>
  </div>
</template>

<script setup lang="ts">
const reasonInputId = useId()

withDefaults(defineProps<{
  modelValue: string
  label?: string
  error?: string
  placeholder?: string
  submitLabel?: string
  disabled?: boolean
  loading?: boolean
}>(), {
  label: '修改理由',
  error: '',
  placeholder: '',
  submitLabel: '提交建议',
  disabled: false,
  loading: false,
})

defineEmits<{
  'update:modelValue': [value: string]
  submit: []
}>()
</script>
