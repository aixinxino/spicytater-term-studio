<template>
  <div ref="rootRef" class="ui-time-picker" :class="{ 'ui-time-picker--disabled': disabled, 'ui-time-picker--readonly': readonly }">
    <span v-if="label" class="ui-time-picker__label">{{ label }}</span>
    <button
      ref="triggerRef"
      v-bind="$attrs"
      type="button"
      class="ui-time-picker__trigger"
      :disabled="disabled || readonly"
      :aria-readonly="readonly || undefined"
      :aria-expanded="open"
      :aria-controls="panelId"
      aria-haspopup="dialog"
      @click="toggle"
      @keydown.esc="close"
    >
      <span>{{ modelValue || placeholder }}</span>
      <ChevronUp v-if="open" :size="16" aria-hidden="true" />
      <ChevronDown v-else :size="16" aria-hidden="true" />
    </button>
  </div>

  <Teleport to="body">
    <Transition name="ui-time-picker-panel">
      <div v-if="open" :id="panelId" ref="panelRef" class="ui-time-picker__panel" role="dialog" aria-label="选择时间" :style="panelStyle">
        <div class="ui-time-picker__columns">
          <div><strong>小时</strong><button v-for="hour in hours" :key="hour" type="button" :class="{ 'is-selected': hourValue === hour }" @click="hourValue = hour">{{ hour }}</button></div>
          <div><strong>分钟</strong><button v-for="minute in minutes" :key="minute" type="button" :class="{ 'is-selected': minuteValue === minute }" @click="minuteValue = minute">{{ minute }}</button></div>
        </div>
        <button type="button" class="ui-time-picker__confirm" :disabled="!hourValue || !minuteValue" @click="confirm">确认 {{ composedValue || '时间' }}</button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, useId, watch } from 'vue'
import ChevronDown from 'lucide-vue-next/dist/esm/icons/chevron-down.js'
import ChevronUp from 'lucide-vue-next/dist/esm/icons/chevron-up.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '选择时间' },
  disabled: Boolean,
  readonly: Boolean,
  hours: { type: Array, default: () => Array.from({ length: 10 }, (_, index) => String(index + 9).padStart(2, '0')) },
  minutes: { type: Array, default: () => ['00', '15', '30', '45'] },
})

const emit = defineEmits(['update:modelValue', 'change', 'open', 'close'])
useAttrs()
const rootRef = ref(null)
const triggerRef = ref(null)
const panelRef = ref(null)
const panelStyle = ref({})
const instanceId = useId()
const panelId = `${instanceId}-time-panel`
const open = ref(false)
const hourValue = ref('')
const minuteValue = ref('')
const composedValue = computed(() => hourValue.value && minuteValue.value ? `${hourValue.value}:${minuteValue.value}` : '')

function syncValue(value) {
  const [hour, minute] = String(value || '').split(':')
  hourValue.value = hour || ''
  minuteValue.value = minute || ''
}

function toggle() {
  if (props.disabled || props.readonly) return
  setOpen(!open.value)
}

function close() {
  setOpen(false)
}

function setOpen(value) {
  if (open.value === value || (value && (props.disabled || props.readonly))) return
  if (value) syncValue(props.modelValue)
  open.value = value
  emit(value ? 'open' : 'close')
  if (value) nextTick(updatePosition)
}

function updatePosition() {
  if (!open.value || !triggerRef.value || !panelRef.value || typeof window === 'undefined') return
  const anchor = triggerRef.value.getBoundingClientRect()
  const panelWidth = Math.min(Math.max(anchor.width, 260), 320)
  const panelHeight = panelRef.value.offsetHeight
  const edge = 10
  const gap = 8
  const spaceBelow = Math.max(0, window.innerHeight - anchor.bottom - edge)
  const spaceAbove = Math.max(0, anchor.top - edge)
  const placeAbove = spaceBelow < panelHeight && spaceAbove > spaceBelow
  const left = Math.max(edge, Math.min(anchor.left, window.innerWidth - panelWidth - edge))
  const maxTop = Math.max(edge, window.innerHeight - edge - panelHeight)
  const top = placeAbove
    ? Math.max(edge, Math.min(anchor.top - panelHeight - gap, maxTop))
    : Math.max(edge, Math.min(anchor.bottom + gap, maxTop))
  panelStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    width: `${Math.round(panelWidth)}px`,
  }
}

function handleOutside(event) {
  if (rootRef.value?.contains(event.target) || panelRef.value?.contains(event.target)) return
  close()
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    nextTick(() => triggerRef.value?.focus({ preventScroll: true }))
  }
}

function confirm() {
  if (!composedValue.value) return
  emit('update:modelValue', composedValue.value)
  emit('change', composedValue.value)
  close()
}

watch(() => props.modelValue, syncValue, { immediate: true })

watch(open, (value) => {
  if (typeof document === 'undefined') return
  if (value) {
    document.addEventListener('pointerdown', handleOutside, true)
    document.addEventListener('keydown', handleKeydown)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
  } else {
    document.removeEventListener('pointerdown', handleOutside, true)
    document.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('resize', updatePosition)
    window.removeEventListener('scroll', updatePosition, true)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutside, true)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})
</script>

<style scoped>
.ui-time-picker { position: relative; display: grid; gap: 7px; width: 100%; color: var(--ui-text); }
.ui-time-picker__label { font-size: var(--ui-control-font-size-sm); font-weight: var(--ui-control-font-weight); }
.ui-time-picker__trigger { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 44px; padding: 0 13px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); color: var(--ui-text); font: inherit; font-weight: var(--ui-control-font-weight); cursor: pointer; }
.ui-time-picker__trigger:hover:not(:disabled), .ui-time-picker__trigger:focus-visible { border-color: var(--ui-action); outline: none; box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-time-picker__trigger span { overflow: hidden; color: var(--ui-text); text-overflow: ellipsis; white-space: nowrap; }
.ui-time-picker__trigger span:empty { color: var(--ui-text-muted); }
.ui-time-picker__panel { position: fixed; z-index: 12100; box-sizing: border-box; display: grid; gap: 12px; padding: 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); box-shadow: var(--ui-shadow-md, var(--ui-shadow-sm)); }
.ui-time-picker__columns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ui-time-picker__columns > div { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.ui-time-picker__columns strong { grid-column: 1 / -1; color: var(--ui-text-muted); font-size: 11px; }
.ui-time-picker__columns button { min-height: 32px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); color: var(--ui-text); font-size: 12px; font-weight: 700; cursor: pointer; }
.ui-time-picker__columns button:hover, .ui-time-picker__columns button.is-selected { border-color: var(--ui-action); background: var(--ui-action-soft); color: var(--ui-action); }
.ui-time-picker__confirm { min-height: 38px; border: 0; border-radius: var(--ui-radius-control); background: var(--ui-action); color: var(--ui-action-contrast); font: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }
.ui-time-picker__confirm:disabled { cursor: not-allowed; opacity: var(--ui-control-disabled-opacity); }
.ui-time-picker--disabled { opacity: var(--ui-control-disabled-opacity); }
.ui-time-picker--readonly .ui-time-picker__trigger { cursor: default; }
.ui-time-picker-panel-enter-active, .ui-time-picker-panel-leave-active { transition: opacity .15s ease, transform .15s ease; }
.ui-time-picker-panel-enter-from, .ui-time-picker-panel-leave-to { opacity: 0; transform: translateY(-3px) scale(.985); }
@media (prefers-reduced-motion: reduce) { .ui-time-picker-panel-enter-active, .ui-time-picker-panel-leave-active { transition: none; } }
</style>
