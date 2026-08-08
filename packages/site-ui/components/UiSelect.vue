<template>
  <span ref="rootRef" class="ui-select" :class="{ 'ui-select--readonly': readonly }">
    <button
      ref="triggerRef"
      v-bind="$attrs"
      type="button"
      class="ui-select__trigger"
      :class="{ 'ui-select__trigger--open': open, 'ui-select__trigger--invalid': invalid }"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="listboxId"
      :aria-activedescendant="open && activeIndex >= 0 ? optionId(activeIndex) : undefined"
      :aria-required="required || undefined"
      :aria-readonly="readonly || undefined"
      :disabled="disabled"
      @click="toggle"
      @keydown="handleTriggerKeydown"
    >
      <span :class="{ 'ui-select__placeholder': !selectedOption }">
        {{ selectedOption?.label || placeholder }}
      </span>
      <ChevronDown aria-hidden="true" />
    </button>
    <input v-if="name" type="hidden" :name="name" :value="modelValue" />
  </span>

  <Teleport to="body">
    <Transition name="ui-select-menu">
      <div
        v-if="open"
        :id="listboxId"
        ref="panelRef"
        class="ui-select__menu"
        role="listbox"
        :style="panelStyle"
      >
        <button
          v-for="(option, index) in options"
          :id="optionId(index)"
          :key="option.value"
          type="button"
          class="ui-select__option"
          :class="{
            'ui-select__option--active': index === activeIndex,
            'ui-select__option--selected': option.value === modelValue,
          }"
          role="option"
          tabindex="-1"
          :aria-selected="option.value === modelValue"
          :disabled="option.disabled"
          @mouseenter="activeIndex = index"
          @mousedown.prevent
          @click="selectOption(option)"
        >
          <span>{{ option.label }}</span>
          <Check v-if="option.value === modelValue" aria-hidden="true" />
        </button>
        <p v-if="!options.length" class="ui-select__empty">{{ emptyText }}</p>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import Check from 'lucide-vue-next/dist/esm/icons/check.js'
import ChevronDown from 'lucide-vue-next/dist/esm/icons/chevron-down.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '请选择' },
  emptyText: { type: String, default: '暂无可选项' },
  name: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  required: Boolean,
  invalid: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change', 'open', 'close'])
const rootRef = ref(null)
const triggerRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const activeIndex = ref(-1)
const panelStyle = ref({})
const instanceId = useId()
const listboxId = `${instanceId}-listbox`
const selectedOption = computed(() => props.options.find(option => option.value === props.modelValue))

function optionId(index) {
  return `${instanceId}-option-${index}`
}

function setOpen(value) {
  if (open.value === value || (value && (props.disabled || props.readonly))) return
  open.value = value
  emit(value ? 'open' : 'close')
  if (value) {
    const selectedIndex = props.options.findIndex(option => option.value === props.modelValue && !option.disabled)
    activeIndex.value = selectedIndex >= 0 ? selectedIndex : firstEnabledIndex()
    nextTick(updatePosition)
  }
}

function toggle() {
  setOpen(!open.value)
}

function firstEnabledIndex() {
  return props.options.findIndex(option => !option.disabled)
}

function moveActive(direction) {
  if (!props.options.length) return
  let next = activeIndex.value
  for (let count = 0; count < props.options.length; count += 1) {
    next = (next + direction + props.options.length) % props.options.length
    if (!props.options[next]?.disabled) {
      activeIndex.value = next
      panelRef.value?.querySelector(`#${CSS.escape(optionId(next))}`)?.scrollIntoView({ block: 'nearest' })
      return
    }
  }
}

function handleTriggerKeydown(event) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) setOpen(true)
    else moveActive(event.key === 'ArrowDown' ? 1 : -1)
    return
  }
  if ((event.key === 'Enter' || event.key === ' ') && open.value) {
    event.preventDefault()
    const option = props.options[activeIndex.value]
    if (option && !option.disabled) selectOption(option)
    return
  }
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    setOpen(false)
    nextTick(() => triggerRef.value?.focus({ preventScroll: true }))
    return
  }
  if (event.key === 'Tab') setOpen(false)
}

function selectOption(option) {
  if (option.disabled) return
  emit('update:modelValue', option.value)
  emit('change', option.value)
  setOpen(false)
  nextTick(() => triggerRef.value?.focus({ preventScroll: true }))
}

function updatePosition() {
  if (!open.value || !triggerRef.value || !panelRef.value) return
  const anchor = triggerRef.value.getBoundingClientRect()
  const edge = 10
  const gap = 6
  const preferredHeight = Math.min(panelRef.value.scrollHeight, 280)
  const spaceBelow = Math.max(0, window.innerHeight - anchor.bottom - edge)
  const spaceAbove = Math.max(0, anchor.top - edge)
  const placeAbove = spaceBelow < Math.min(preferredHeight, 180) && spaceAbove > spaceBelow
  const availableSpace = Math.max(44, (placeAbove ? spaceAbove : spaceBelow) - gap)
  const maxHeight = Math.min(280, availableSpace)
  const left = Math.max(edge, Math.min(anchor.left, window.innerWidth - edge - anchor.width))
  const top = placeAbove
    ? Math.max(edge, anchor.top - Math.min(preferredHeight, maxHeight) - gap)
    : Math.min(anchor.bottom + gap, window.innerHeight - edge - maxHeight)
  panelStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    width: `${Math.round(anchor.width)}px`,
    maxHeight: `${Math.round(maxHeight)}px`,
  }
}

function handleOutside(event) {
  if (rootRef.value?.contains(event.target) || panelRef.value?.contains(event.target)) return
  setOpen(false)
}

watch(open, (value) => {
  if (typeof document === 'undefined') return
  if (value) {
    document.addEventListener('pointerdown', handleOutside, true)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
  } else {
    document.removeEventListener('pointerdown', handleOutside, true)
    window.removeEventListener('resize', updatePosition)
    window.removeEventListener('scroll', updatePosition, true)
  }
})

watch(() => [props.disabled, props.readonly], ([disabled, readonly]) => {
  if (disabled || readonly) setOpen(false)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutside, true)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})

defineExpose({ focus: options => triggerRef.value?.focus(options), close: () => setOpen(false) })
</script>

<style scoped>
.ui-select {
  display: block;
  width: 100%;
}

.ui-select__trigger {
  box-sizing: border-box;
  width: 100%;
  min-height: var(--ui-control-height-md);
  padding: 0 var(--ui-control-padding-md);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface);
  color: var(--ui-text);
  font: inherit;
  font-size: var(--ui-control-font-size-md);
  font-weight: var(--ui-control-font-weight);
  text-align: left;
  outline: 0;
  cursor: pointer;
  transition: border-color .18s ease, box-shadow .18s ease, background .18s ease;
}

.ui-select__trigger:hover:not(:disabled) {
  border-color: var(--ui-border-strong);
}

.ui-select__trigger:focus,
.ui-select__trigger--open {
  border-color: var(--ui-action);
}

.ui-select__trigger:focus-visible,
.ui-select__trigger--open {
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
}

.ui-select__trigger--invalid {
  border-color: var(--ui-danger);
}

.ui-select__trigger:disabled {
  cursor: not-allowed;
  opacity: var(--ui-control-disabled-opacity);
}

.ui-select--readonly .ui-select__trigger {
  cursor: default;
}

.ui-select__trigger svg {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
  color: var(--ui-text-muted);
  transition: transform .18s ease;
}

.ui-select__trigger--open svg {
  transform: rotate(180deg);
}

.ui-select__placeholder {
  color: var(--ui-text-muted);
}

.ui-select__menu {
  position: fixed;
  z-index: 12100;
  box-sizing: border-box;
  padding: 6px;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--ui-border);
  border-radius: calc(var(--ui-radius-control) + 2px);
  background: var(--ui-surface);
  box-shadow: 0 18px 48px rgba(15, 23, 42, .16), 0 3px 10px rgba(15, 23, 42, .07);
}

.ui-select__option {
  width: 100%;
  min-height: 38px;
  padding: 8px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--ui-text-secondary);
  font: inherit;
  font-size: var(--ui-control-font-size-md);
  text-align: left;
  cursor: pointer;
}

.ui-select__option--active {
  background: var(--ui-surface-muted);
  color: var(--ui-text);
}

.ui-select__option--selected {
  color: var(--ui-action);
  font-weight: 600;
}

.ui-select__option:disabled {
  cursor: not-allowed;
  opacity: var(--ui-control-disabled-opacity);
}

.ui-select__option svg {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
}

.ui-select__empty {
  margin: 0;
  padding: 14px 10px;
  color: var(--ui-text-muted);
  font-size: var(--ui-control-font-size-md);
  text-align: center;
}

.ui-select-menu-enter-active,
.ui-select-menu-leave-active {
  transition: opacity .14s ease, transform .14s ease;
}

.ui-select-menu-enter-from,
.ui-select-menu-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(.99);
}

@media (prefers-reduced-motion: reduce) {
  .ui-select__trigger,
  .ui-select__trigger svg,
  .ui-select-menu-enter-active,
  .ui-select-menu-leave-active {
    transition: none;
  }
}
</style>
