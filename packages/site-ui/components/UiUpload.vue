<template>
  <div
    class="ui-upload"
    :class="[`ui-upload--${status}`, { 'ui-upload--disabled': disabled, 'ui-upload--readonly': readonly }]"
    v-bind="$attrs"
  >
    <div class="ui-upload__row">
      <div class="ui-upload__copy">
        <span v-if="label" class="ui-upload__label">{{ label }}</span>
        <strong class="ui-upload__value">{{ fileName || placeholder }}</strong>
        <span v-if="detail" class="ui-upload__detail">{{ detail }}</span>
      </div>
      <UiButton
        type="button"
        variant="outline"
        size="sm"
        :disabled="disabled || readonly"
        :aria-label="buttonLabel"
        @click="openPicker"
      >
        <template #icon>
          <UploadIcon :size="15" aria-hidden="true" />
        </template>
        {{ buttonLabel }}
      </UiButton>
    </div>
    <UiProgress
      v-if="progress !== null || status === 'processing'"
      :value="progress ?? 0"
      :label="statusLabel"
      :unit="unit"
      :show-value="progress !== null"
      :indeterminate="status === 'processing' && progress === null"
      :tone="progressTone"
      size="sm"
    />
    <p v-if="statusMessage" class="ui-upload__message" :class="`ui-upload__message--${statusTone}`">
      {{ statusMessage }}
    </p>
    <input
      ref="inputRef"
      class="ui-upload__input"
      type="file"
      :aria-label="label || buttonLabel || '上传文件'"
      :accept="accept || undefined"
      :disabled="disabled || readonly"
      @change="handleChange"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import UploadIcon from 'lucide-vue-next/dist/esm/icons/upload.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '尚未选择文件' },
  detail: { type: String, default: '' },
  buttonLabel: { type: String, default: '选择文件' },
  accept: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  status: { type: String, default: 'idle', validator: value => ['idle', 'processing', 'success', 'error'].includes(value) },
  progress: { type: Number, default: null },
  unit: { type: String, default: '%' },
  statusLabel: { type: String, default: '' },
  statusMessage: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const inputRef = ref(null)
const fileName = computed(() => props.modelValue)
const statusTone = computed(() => props.status === 'error' ? 'danger' : props.status === 'success' ? 'success' : 'neutral')
const progressTone = computed(() => props.status === 'error' ? 'danger' : props.status === 'success' ? 'success' : 'action')

function openPicker() {
  if (props.disabled || props.readonly) return
  inputRef.value?.click()
}

function handleChange(event) {
  const file = event.target?.files?.[0]
  if (!file) return
  emit('update:modelValue', file.name)
  emit('change', file)
}
</script>

<style scoped>
.ui-upload {
  position: relative;
  display: grid;
  gap: 12px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  padding: 14px;
  box-sizing: border-box;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface);
  color: var(--ui-text);
}

.ui-upload__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.ui-upload__copy {
  min-width: 0;
  display: grid;
  gap: 3px;
}

.ui-upload__label,
.ui-upload__detail,
.ui-upload__message {
  color: var(--ui-text-muted);
  font-size: var(--ui-control-font-size-sm);
}

.ui-upload__value {
  overflow: hidden;
  color: var(--ui-text);
  font-size: var(--ui-control-font-size-md);
  font-weight: var(--ui-control-font-weight);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ui-upload__message {
  margin: 0;
}

.ui-upload__message--success { color: var(--ui-success); }
.ui-upload__message--danger { color: var(--ui-danger); }
.ui-upload__input {
  position: absolute;
  width: 1px !important;
  height: 1px !important;
  inline-size: 1px !important;
  block-size: 1px !important;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  border: 0;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
}
.ui-upload--disabled { opacity: var(--ui-control-disabled-opacity); }
.ui-upload--error { border-color: color-mix(in srgb, var(--ui-danger) 42%, var(--ui-border)); }
.ui-upload--success { border-color: color-mix(in srgb, var(--ui-success) 42%, var(--ui-border)); }

@media (max-width: 520px) {
  .ui-upload__row { align-items: flex-start; flex-direction: column; }
  .ui-upload__row .ui-button { width: 100%; }
}
</style>
