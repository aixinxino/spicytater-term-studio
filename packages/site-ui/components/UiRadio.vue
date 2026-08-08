<template>
  <span class="ui-radio" :data-anatomy-part="part || undefined" :class="{ 'ui-radio--readonly': readonly, 'ui-radio--disabled': disabled }">
    <input
      v-bind="$attrs"
      ref="inputRef"
      class="ui-radio__input"
      type="radio"
      :name="name || undefined"
      :value="value"
      :checked="checked"
      :disabled="disabled || readonly"
      :aria-readonly="readonly || undefined"
      @change="handleChange"
      @click="handleClick"
    >
    <span class="ui-radio__indicator" :class="indicatorClass" :data-anatomy-part="indicatorPart || undefined" aria-hidden="true">
      <span />
    </span>
  </span>
</template>

<script setup>
import { computed, ref } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: '' },
  value: { type: [String, Number, Boolean], required: true },
  name: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  part: { type: String, default: '' },
  indicatorPart: { type: String, default: '' },
  indicatorClass: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const inputRef = ref(null)
const checked = computed(() => Object.is(props.modelValue, props.value))

function handleChange(event) {
  if (props.readonly) return
  emit('update:modelValue', props.value)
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
.ui-radio {
  position: relative;
  display: inline-grid;
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  place-items: center;
  color: var(--ui-action);
}
.ui-radio__input {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
  opacity: 0;
}
.ui-radio__indicator {
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border: 2px solid var(--ui-border-strong);
  border-radius: 50%;
  background: var(--ui-surface);
  transition: border-color .16s ease, background .16s ease, box-shadow .16s ease;
}
.ui-radio__indicator > span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ui-action);
  opacity: 0;
  transition: opacity .16s ease;
}
.ui-radio:has(.ui-radio__input:checked) .ui-radio__indicator {
  border-color: var(--ui-action);
}
.ui-radio:has(.ui-radio__input:checked) .ui-radio__indicator > span {
  opacity: 1;
}
.ui-radio:has(.ui-radio__input:focus-visible) .ui-radio__indicator {
  border-color: var(--ui-action);
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
}
.ui-radio--readonly .ui-radio__input,
.ui-radio--disabled .ui-radio__input {
  cursor: default;
}
.ui-radio--disabled {
  opacity: var(--ui-control-disabled-opacity);
}
.ui-radio--readonly .ui-radio__indicator {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .ui-radio__indicator,
  .ui-radio__indicator > span { transition: none; }
}
</style>
