<template>
  <textarea
    v-bind="$attrs"
    ref="textareaRef"
    :id="id || undefined"
    class="ui-textarea"
    :class="{ 'ui-textarea--invalid': resolvedInvalid, 'ui-textarea--autosize': autosize }"
    :value="modelValue"
    :name="name || undefined"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="normalizedMaxlength"
    :rows="normalizedRows"
    :aria-invalid="resolvedInvalid || undefined"
    :aria-describedby="resolvedDescribedby"
    @input="handleInput"
    @change="$emit('change', $event)"
    @focus="$emit('focus', $event)"
    @blur="$emit('blur', $event)"
  />
</template>

<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'
import { uiFormFieldKey } from './formFieldContext'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, default: '' },
  name: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  invalid: Boolean,
  maxlength: { type: [Number, String], default: null },
  rows: { type: [Number, String], default: 1 },
  autosize: { type: Boolean, default: true },
  maxHeight: { type: [Number, String], default: null },
})

const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])
const textareaRef = ref(null)
const attrs = useAttrs()
const formField = inject(uiFormFieldKey, null)
const resolvedInvalid = computed(() => props.invalid || formField?.invalid.value || false)
const resolvedDescribedby = computed(() => attrs['aria-describedby'] || formField?.describedby.value)
const normalizedMaxlength = computed(() => {
  if (props.maxlength === null || props.maxlength === undefined || props.maxlength === '') return undefined
  const value = Number(props.maxlength)
  return Number.isFinite(value) && value >= 0 ? value : undefined
})
const normalizedRows = computed(() => {
  const value = Number(props.rows)
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1
})
let resizeObserver = null
let lastWidth = 0

function resizeToContent() {
  const textarea = textareaRef.value
  if (!textarea) return
  if (!props.autosize) {
    textarea.style.height = ''
    textarea.style.overflowY = ''
    return
  }

  textarea.style.height = 'auto'
  const configuredMax = Number(props.maxHeight)
  const maxHeight = Number.isFinite(configuredMax) && configuredMax > 0 ? configuredMax : Number.POSITIVE_INFINITY
  textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
  textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden'
}

function handleInput(event) {
  emit('update:modelValue', event.target.value)
  emit('input', event)
  resizeToContent()
}

watch(
  () => props.modelValue,
  () => nextTick(resizeToContent),
)

watch(
  () => [normalizedRows.value, props.autosize, props.maxHeight],
  () => nextTick(resizeToContent),
)

onMounted(() => {
  resizeToContent()

  if (typeof ResizeObserver === 'undefined') return
  resizeObserver = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width || 0
    if (width === lastWidth) return
    lastWidth = width
    resizeToContent()
  })
  resizeObserver.observe(textareaRef.value)
})

onBeforeUnmount(() => resizeObserver?.disconnect())

defineExpose({
  focus: options => textareaRef.value?.focus(options),
  getElement: () => textareaRef.value,
})
</script>

<style scoped>
.ui-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 42px;
  overflow-y: auto;
  padding: 10px 12px;
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: var(--ui-surface);
  color: var(--ui-text);
  font: inherit;
  font-size: 13px;
  line-height: 1.6;
  outline: 0;
  resize: vertical;
}

.ui-textarea--autosize {
  overflow-y: hidden;
  resize: none;
}

.ui-textarea:focus {
  border-color: var(--ui-action);
}

.ui-textarea:focus-visible {
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
}

.ui-textarea--invalid { border-color: var(--ui-danger); }
.ui-textarea--invalid:focus { border-color: var(--ui-danger); }
.ui-textarea--invalid:focus-visible { box-shadow: 0 0 0 3px var(--ui-danger-focus-ring); }
.ui-textarea:read-only { background: var(--ui-surface-muted); }

.ui-textarea:disabled {
  cursor: not-allowed;
  opacity: .6;
}
</style>
