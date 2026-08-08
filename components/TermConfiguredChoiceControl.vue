<template>
  <fieldset class="configured-choice-control" :disabled="disabled">
    <legend>{{ control.legend || control.label || '选择项目' }}</legend>
    <UiSelect v-if="control.type === 'select'" :model-value="selectedValue" :options="selectOptions" :placeholder="control.placeholder || '请选择'" :disabled="disabled" @update:model-value="chooseValue" />
    <template v-else>
      <label v-for="option in control.options" :key="option.id" class="configured-choice-control__option">
        <UiRadio v-if="control.type === 'radio'" :name="control.name || 'configured-choice'" :model-value="selectedValue" :value="option.id" :aria-label="option.label" :disabled="disabled || option.disabled" @update:model-value="chooseValue" />
        <UiCheckbox v-else :name="control.name || 'configured-choice'" :model-value="selectedValues.includes(option.id)" :value="option.id" :aria-label="option.label" :disabled="disabled || option.disabled" @update:model-value="toggleOption(option.id, $event)" />
        <span><strong>{{ option.label }}</strong><small v-if="option.detail">{{ option.detail }}</small></span>
      </label>
    </template>
    <p v-if="selectedLabels.length" class="configured-choice-control__result" aria-live="polite">{{ control.localResult?.replace('{selectedLabels}', selectedLabels.join('、')).replace('{selectedLabel}', selectedLabels[0] || '') || `当前选择：${selectedLabels.join('、')}` }}</p>
  </fieldset>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ConfiguredDemoChoiceControl } from '~/types/term-configured-demo'

const props = withDefaults(defineProps<{ control: ConfiguredDemoChoiceControl; modelValue?: string | string[] | null; disabled?: boolean }>(), { modelValue: '', disabled: false })
const emit = defineEmits<{ 'update:modelValue': [value: string | string[]] }>()
const selectedValues = computed(() => Array.isArray(props.modelValue) ? props.modelValue : props.modelValue ? [String(props.modelValue)] : [])
const selectedValue = computed(() => selectedValues.value[0] || '')
const selectedLabels = computed(() => props.control.options.filter(option => selectedValues.value.includes(option.id)).map(option => option.label))
const selectOptions = computed(() => props.control.options.map(option => ({ value: option.id, label: option.label, disabled: option.disabled })))
function chooseValue(value: unknown) { emit('update:modelValue', String(value ?? '')) }
function toggle(id: string, checked: unknown) { const next = new Set(selectedValues.value); if (checked) next.add(id); else next.delete(id); emit('update:modelValue', [...next]) }
function toggleOption(id: string, checked: unknown) { toggle(id, checked) }
</script>

<style scoped>
.configured-choice-control { display: grid; gap: 8px; margin: 14px 0 0; padding: 0; border: 0; }
.configured-choice-control legend { margin-bottom: 2px; color: var(--ui-text); font-size: 12px; font-weight: 700; }
.configured-choice-control__option { display: grid; grid-template-columns: 20px minmax(0, 1fr); align-items: center; gap: 9px; min-height: 42px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 8px 10px; cursor: pointer; }
.configured-choice-control__option:has(:checked) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.configured-choice-control__option > span:last-child { display: grid; min-width: 0; gap: 2px; }
.configured-choice-control__option strong { color: var(--ui-text); font-size: 13px; }
.configured-choice-control__option small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.configured-choice-control__result { margin: 2px 0 0; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 9px 10px; color: var(--ui-text-muted); font-size: 12px; font-weight: 700; }
</style>
