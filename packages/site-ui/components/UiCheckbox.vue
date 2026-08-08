<template>
  <span class="ui-checkbox" :data-anatomy-part="part || undefined" :class="{ 'ui-checkbox--readonly': readonly, 'ui-checkbox--disabled': disabled }">
    <input
      v-bind="$attrs"
      ref="inputRef"
      class="ui-checkbox__input"
      type="checkbox"
      :name="name || undefined"
      :value="value"
      :checked="checked"
      :disabled="disabled || readonly"
      :aria-readonly="readonly || undefined"
      :aria-checked="indeterminate ? 'mixed' : checked ? 'true' : 'false'"
      @change="handleChange"
      @click="handleClick"
    >
    <span class="ui-checkbox__indicator" :class="indicatorClass" :data-anatomy-part="indicatorPart || undefined" aria-hidden="true">
      <span v-if="indeterminate" class="ui-checkbox__dash" />
      <Check v-else :size="13" stroke-width="3" />
    </span>
  </span>
</template>

<script setup>
import { computed, ref } from 'vue'
import Check from 'lucide-vue-next/dist/esm/icons/check.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [Boolean, String, Number], default: false },
  value: { type: [String, Number, Boolean], default: true },
  name: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  indeterminate: Boolean,
  part: { type: String, default: '' },
  indicatorPart: { type: String, default: '' },
  indicatorClass: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const inputRef = ref(null)
const checked = computed(() => typeof props.modelValue === 'boolean' ? props.modelValue : Object.is(props.modelValue, props.value))

function handleChange(event) {
  if (props.readonly) return
  emit('update:modelValue', !checked.value)
  emit('change', event)
}

function handleClick(event) {
  if (!props.readonly) return
  event.preventDefault()
  event.stopPropagation()
}

defineExpose({ focus: options => inputRef.value?.focus(options), getElement: () => inputRef.value })
</script>

<style scoped>
.ui-checkbox {
  position: relative;
  display: inline-grid;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  place-items: center;
  color: var(--ui-action);
}
.ui-checkbox__input {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
  opacity: 0;
}
.ui-checkbox__indicator {
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border: 2px solid var(--ui-border-strong);
  border-radius: var(--ui-radius-control-sm, 5px);
  background: var(--ui-surface);
  color: var(--ui-surface);
  transition: border-color .16s ease, background-color .16s ease, box-shadow .16s ease;
}
.ui-checkbox__indicator > svg { opacity: 0; transition: opacity .16s ease; }
.ui-checkbox__dash { width: 9px; height: 2px; border-radius: 999px; background: currentColor; }
.ui-checkbox:has(.ui-checkbox__input:checked) .ui-checkbox__indicator,
.ui-checkbox:has(.ui-checkbox__input[aria-checked='mixed']) .ui-checkbox__indicator {
  border-color: var(--ui-action);
  background: var(--ui-action);
}
.ui-checkbox:has(.ui-checkbox__input:checked) .ui-checkbox__indicator > svg { opacity: 1; }
.ui-checkbox:has(.ui-checkbox__input:focus-visible) .ui-checkbox__indicator {
  border-color: var(--ui-action);
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
}
.ui-checkbox--readonly .ui-checkbox__input,
.ui-checkbox--disabled .ui-checkbox__input { cursor: default; }
.ui-checkbox--disabled { opacity: var(--ui-control-disabled-opacity); }
@media (prefers-reduced-motion: reduce) {
  .ui-checkbox__indicator,
  .ui-checkbox__indicator > svg { transition: none; }
}
</style>
