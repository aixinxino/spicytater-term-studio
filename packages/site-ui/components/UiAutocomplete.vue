<template>
  <div ref="rootRef" class="ui-autocomplete" :class="{ 'ui-autocomplete--preview': previewOpen }">
    <label v-if="label" class="ui-autocomplete__label" :for="resolvedId">{{ label }}</label>
    <div class="ui-autocomplete__control">
      <input
        ref="inputRef"
        v-bind="$attrs"
        :id="resolvedId"
        :value="modelValue"
        type="text"
        role="combobox"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :aria-expanded="visibleOpen"
        :aria-controls="listboxId"
        :aria-activedescendant="activeIndex >= 0 ? optionId(activeIndex) : undefined"
        autocomplete="off"
        @input="handleInput"
        @focus="openIfNeeded"
        @keydown="handleKeydown"
      >
    </div>
    <Teleport to="body">
      <Transition name="ui-autocomplete-menu">
        <div v-if="visibleOpen" :id="listboxId" ref="panelRef" class="ui-autocomplete__menu" role="listbox" :style="panelStyle">
          <button v-for="(option, index) in filteredOptions" :id="optionId(index)" :key="option.value" type="button" role="option" tabindex="-1" :aria-selected="activeIndex === index" :disabled="previewOpen || disabled || readonly" @mousedown.prevent @mouseenter="activeIndex = index" @click="selectOption(option)">
            <span>{{ option.label }}</span>
            <small v-if="option.detail">{{ option.detail }}</small>
          </button>
          <p v-if="!filteredOptions.length" class="ui-autocomplete__empty">{{ emptyText }}</p>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, useId, watch } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  id: { type: String, default: '' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '输入关键词' },
  emptyText: { type: String, default: '没有相关候选' },
  previewOpen: Boolean,
  disabled: Boolean,
  readonly: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change', 'open', 'close'])
const attrs = useAttrs()
const rootRef = ref(null)
const inputRef = ref(null)
const panelRef = ref(null)
const panelStyle = ref({})
const open = ref(false)
const activeIndex = ref(-1)
const instanceId = useId()
const resolvedId = computed(() => props.id || attrs.id || `${instanceId}-input`)
const listboxId = `${instanceId}-listbox`
const visibleOpen = computed(() => props.previewOpen || open.value)
const filteredOptions = computed(() => {
  const query = String(props.modelValue || '').trim().toLocaleLowerCase()
  return query ? props.options.filter(option => String(option.label).toLocaleLowerCase().includes(query)) : props.options
})

function optionId(index) { return `${instanceId}-option-${index}` }
function setOpen(value) {
  if (props.disabled || props.readonly || open.value === value) return
  open.value = value
  activeIndex.value = -1
  emit(value ? 'open' : 'close')
}
function openIfNeeded() { if (filteredOptions.value.length) setOpen(true) }
function handleInput(event) { emit('update:modelValue', event.target.value); nextTick(() => { openIfNeeded(); updatePosition() }) }
function selectOption(option) {
  emit('update:modelValue', option.value)
  emit('change', option.value, option)
  setOpen(false)
  nextTick(() => inputRef.value?.focus({ preventScroll: true }))
}
function handleKeydown(event) {
  if (event.key === 'Escape') { event.preventDefault(); setOpen(false); nextTick(() => inputRef.value?.focus({ preventScroll: true })); return }
  if (event.key === 'ArrowDown' && filteredOptions.value.length) { event.preventDefault(); setOpen(true); activeIndex.value = (activeIndex.value + 1) % filteredOptions.value.length }
  if (event.key === 'ArrowUp' && filteredOptions.value.length) { event.preventDefault(); setOpen(true); activeIndex.value = (activeIndex.value - 1 + filteredOptions.value.length) % filteredOptions.value.length }
  if (event.key === 'Enter' && activeIndex.value >= 0) { event.preventDefault(); selectOption(filteredOptions.value[activeIndex.value]) }
  if (event.key === 'Tab') setOpen(false)
}
function updatePosition() {
  if (!visibleOpen.value || !inputRef.value || !panelRef.value || typeof window === 'undefined') return
  const anchor = inputRef.value.getBoundingClientRect()
  const edge = 10
  const gap = 7
  const preferredHeight = Math.min(panelRef.value.scrollHeight, 220)
  const spaceBelow = Math.max(0, window.innerHeight - anchor.bottom - edge)
  const spaceAbove = Math.max(0, anchor.top - edge)
  const placeAbove = spaceBelow < Math.min(preferredHeight, 180) && spaceAbove > spaceBelow
  const availableSpace = Math.max(44, (placeAbove ? spaceAbove : spaceBelow) - gap)
  const maxHeight = Math.min(220, availableSpace)
  const width = Math.min(anchor.width, window.innerWidth - edge * 2)
  const left = Math.max(edge, Math.min(anchor.left, window.innerWidth - edge - width))
  const maxTop = Math.max(edge, window.innerHeight - edge - maxHeight)
  const top = placeAbove
    ? Math.max(edge, Math.min(anchor.top - Math.min(preferredHeight, maxHeight) - gap, maxTop))
    : Math.max(edge, Math.min(anchor.bottom + gap, maxTop))
  panelStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    width: `${Math.round(width)}px`,
    maxHeight: `${Math.round(maxHeight)}px`,
  }
}
function handleOutside(event) {
  if (rootRef.value?.contains(event.target) || panelRef.value?.contains(event.target)) return
  setOpen(false)
}

watch(visibleOpen, value => {
  if (typeof document === 'undefined') return
  if (value) {
    nextTick(updatePosition)
    document.addEventListener('pointerdown', handleOutside, true)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
  } else {
    document.removeEventListener('pointerdown', handleOutside, true)
    window.removeEventListener('resize', updatePosition)
    window.removeEventListener('scroll', updatePosition, true)
  }
}, { immediate: true })

watch(() => [props.disabled, props.readonly], ([disabled, readonly]) => {
  if (disabled || readonly) setOpen(false)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutside, true)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})
</script>

<style scoped>
.ui-autocomplete { position: relative; display: grid; gap: 7px; width: 100%; color: var(--ui-text); }
.ui-autocomplete__label { font-size: var(--ui-control-font-size-sm); font-weight: var(--ui-control-font-weight); }
.ui-autocomplete__control { display: flex; min-height: var(--ui-control-height-md); border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); }
.ui-autocomplete__control:focus-within { border-color: var(--ui-action); box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-autocomplete input { width: 100%; min-width: 0; border: 0; background: transparent; padding: 0 var(--ui-control-padding-md); color: var(--ui-text); font: inherit; font-size: var(--ui-control-font-size-md); outline: none; }
.ui-autocomplete input::placeholder { color: var(--ui-text-muted); }
.ui-autocomplete__menu { position: fixed; z-index: 12100; box-sizing: border-box; display: grid; max-height: 220px; overflow: auto; gap: 3px; padding: 6px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); box-shadow: var(--ui-shadow-md, var(--ui-shadow-sm)); }
.ui-autocomplete__menu button { display: grid; gap: 2px; min-height: 38px; border: 0; border-radius: var(--ui-radius-control); background: transparent; padding: 7px 9px; color: var(--ui-text); text-align: left; font: inherit; cursor: pointer; }
.ui-autocomplete__menu button:hover, .ui-autocomplete__menu button[aria-selected='true'] { background: var(--ui-action-soft); color: var(--ui-action); }
.ui-autocomplete__menu button:disabled { cursor: default; }
.ui-autocomplete--preview .ui-autocomplete__menu { pointer-events: none; }
.ui-autocomplete__menu small, .ui-autocomplete__empty { color: var(--ui-text-muted); font-size: 11px; }
.ui-autocomplete__empty { margin: 0; padding: 8px 9px; }
.ui-autocomplete input:disabled { cursor: not-allowed; }
.ui-autocomplete:has(input:disabled) { opacity: var(--ui-control-disabled-opacity); }
.ui-autocomplete-menu-enter-active, .ui-autocomplete-menu-leave-active { transition: opacity .15s ease, transform .15s ease; }
.ui-autocomplete-menu-enter-from, .ui-autocomplete-menu-leave-to { opacity: 0; transform: translateY(-3px) scale(.985); }
@media (prefers-reduced-motion: reduce) { .ui-autocomplete-menu-enter-active, .ui-autocomplete-menu-leave-active { transition: none; } }
</style>
