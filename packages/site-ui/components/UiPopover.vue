<template>
  <span
    ref="root"
    class="ui-popover"
    @click.capture="handleTriggerClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
  >
    <slot name="trigger" :open="open" />
  </span>
  <Teleport to="body">
    <Transition name="ui-popover">
      <div
        v-if="open"
        :id="panelId"
        ref="panel"
        class="ui-popover__panel"
        :class="[`ui-popover__panel--${tone}`, panelClass]"
        :style="panelStyle"
        :role="panelRole"
        :aria-label="ariaLabel || undefined"
        :aria-labelledby="!ariaLabel && panelRole === 'dialog' ? triggerLabelId : undefined"
        @click.stop
        @mouseenter="handlePanelEnter"
        @mouseleave="handlePanelLeave"
        @focusin="handlePanelEnter"
        @focusout="handlePanelFocusOut"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: undefined },
  trigger: { type: String, default: 'click', validator: value => ['click', 'hover'].includes(value) },
  placement: { type: String, default: 'bottom-end', validator: value => ['bottom', 'bottom-end', 'bottom-start', 'top', 'top-end', 'top-start', 'left', 'right'].includes(value) },
  offset: { type: Number, default: 8 },
  zIndex: { type: Number, default: 12000 },
  disabled: Boolean,
  panelClass: { type: [String, Array, Object], default: '' },
  tone: { type: String, default: 'default', validator: value => ['default', 'raw', 'tooltip'].includes(value) },
  openDelay: { type: Number, default: 120 },
  closeDelay: { type: Number, default: 100 },
  stopPropagation: { type: Boolean, default: false },
  role: { type: String, default: 'auto', validator: value => ['auto', 'dialog', 'menu', 'tooltip', 'status', 'none'].includes(value) },
  ariaLabel: { type: String, default: '' },
})

const emit = defineEmits(['update:show', 'open', 'close'])
const root = ref(null)
const panel = ref(null)
const internalOpen = ref(false)
const panelStyle = ref({})
const instanceId = useId()
const panelId = `${instanceId}-popover`
const generatedTriggerId = `${instanceId}-trigger`
const triggerLabelId = ref('')
let openTimer
let closeTimer
let panelResizeObserver
const controlled = computed(() => props.show !== undefined)
const open = computed(() => controlled.value ? props.show : internalOpen.value)
const panelRole = computed(() => {
  if (props.role !== 'auto') return props.role === 'none' ? undefined : props.role
  if (props.tone === 'tooltip' || props.trigger === 'hover') return 'tooltip'
  return 'dialog'
})

function setOpen(value) {
  if (props.disabled || open.value === value) return
  if (!controlled.value) internalOpen.value = value
  emit('update:show', value)
  emit(value ? 'open' : 'close')
}

function triggerElement() {
  return root.value?.querySelector('button,a,[tabindex],input,select,textarea') || root.value
}

function syncTriggerAccessibility() {
  const trigger = triggerElement()
  if (!trigger) return
  if (!trigger.id) trigger.id = generatedTriggerId
  triggerLabelId.value = trigger.id
  if (panelRole.value === 'tooltip') {
    trigger.setAttribute('aria-describedby', panelId)
    if (trigger === root.value && !trigger.hasAttribute('tabindex')) trigger.tabIndex = 0
  } else {
    trigger.setAttribute('aria-controls', panelId)
    trigger.setAttribute('aria-expanded', String(open.value))
    if (panelRole.value === 'menu') trigger.setAttribute('aria-haspopup', 'menu')
    if (panelRole.value === 'dialog') trigger.setAttribute('aria-haspopup', 'dialog')
  }
}

function clearTriggerAccessibility() {
  const trigger = triggerElement()
  if (!trigger) return
  if (trigger.getAttribute('aria-describedby') === panelId) trigger.removeAttribute('aria-describedby')
  if (trigger.getAttribute('aria-controls') === panelId) trigger.removeAttribute('aria-controls')
  trigger.removeAttribute('aria-expanded')
  if (['menu', 'dialog'].includes(trigger.getAttribute('aria-haspopup'))) trigger.removeAttribute('aria-haspopup')
}

function resolveZIndex() {
  let current = root.value
  let ancestor = 0
  while (current && current !== document.body) {
    const value = Number.parseInt(window.getComputedStyle(current).zIndex, 10)
    if (Number.isFinite(value)) ancestor = Math.max(ancestor, value)
    current = current.parentElement
  }
  return Math.max(props.zIndex, ancestor + 100)
}

function updatePosition() {
  const anchorElement = triggerElement()
  if (!anchorElement || !panel.value) return
  const anchor = anchorElement.getBoundingClientRect()
  const panelWidth = panel.value.offsetWidth
  const panelHeight = panel.value.offsetHeight
  const gap = props.offset
  const edge = 10
  let left = anchor.right - panelWidth
  let top = anchor.bottom + gap
  if (props.placement === 'bottom' || props.placement === 'top') left = anchor.left + (anchor.width - panelWidth) / 2
  if (props.placement.endsWith('start')) left = anchor.left
  if (props.placement.startsWith('top')) top = anchor.top - panelHeight - gap
  if (props.placement === 'left') { left = anchor.left - panelWidth - gap; top = anchor.top + (anchor.height - panelHeight) / 2 }
  if (props.placement === 'right') { left = anchor.right + gap; top = anchor.top + (anchor.height - panelHeight) / 2 }
  left = Math.min(Math.max(edge, left), window.innerWidth - panelWidth - edge)
  top = Math.min(Math.max(edge, top), window.innerHeight - panelHeight - edge)
  panelStyle.value = { left: `${Math.round(left)}px`, top: `${Math.round(top)}px`, zIndex: resolveZIndex() }
}

async function afterOpen() {
  await nextTick()
  if (!open.value || typeof window === 'undefined' || typeof document === 'undefined') return
  syncTriggerAccessibility()
  updatePosition()
  observePanelSize()
  document.addEventListener('pointerdown', handleOutside, true)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
}

function removeListeners() {
  panelResizeObserver?.disconnect()
  panelResizeObserver = null
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  document.removeEventListener('pointerdown', handleOutside, true)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
}

function observePanelSize() {
  panelResizeObserver?.disconnect()
  if (typeof ResizeObserver === 'undefined' || !panel.value) return
  panelResizeObserver = new ResizeObserver(updatePosition)
  panelResizeObserver.observe(panel.value)
}

function handleOutside(event) {
  if (root.value?.contains(event.target) || panel.value?.contains(event.target)) return
  setOpen(false)
}
function handleKeydown(event) {
  if (event.key !== 'Escape') return
  setOpen(false)
  nextTick(() => triggerElement()?.focus?.({ preventScroll: true }))
}
function handleTriggerClick(event) {
  if (props.trigger !== 'click') return
  if (props.stopPropagation) event.stopPropagation()
  setOpen(!open.value)
}
function scheduleOpen() { clearTimeout(closeTimer); openTimer = setTimeout(() => setOpen(true), props.openDelay) }
function scheduleClose() {
  clearTimeout(openTimer)
  closeTimer = setTimeout(() => {
    if (typeof document === 'undefined') return
    const focused = document.activeElement
    if (focused && (root.value?.contains(focused) || panel.value?.contains(focused))) return
    setOpen(false)
  }, props.closeDelay)
}
function handleMouseEnter() { if (props.trigger === 'hover') scheduleOpen() }
function handleMouseLeave() { if (props.trigger === 'hover') scheduleClose() }
function handleFocusIn() { if (props.trigger === 'hover') scheduleOpen() }
function handleFocusOut(event) { if (props.trigger === 'hover' && !panel.value?.contains(event.relatedTarget)) scheduleClose() }
function handlePanelEnter() { if (props.trigger === 'hover') clearTimeout(closeTimer) }
function handlePanelLeave() { if (props.trigger === 'hover') scheduleClose() }
function handlePanelFocusOut(event) {
  if (props.trigger !== 'hover') return
  if (root.value?.contains(event.relatedTarget) || panel.value?.contains(event.relatedTarget)) return
  scheduleClose()
}

watch(open, value => {
  syncTriggerAccessibility()
  if (value) afterOpen()
  else removeListeners()
}, { immediate: true })
watch(() => [props.placement, props.offset], () => { if (open.value) nextTick(updatePosition) })
watch(panelRole, syncTriggerAccessibility)
onMounted(syncTriggerAccessibility)
onBeforeUnmount(() => { clearTimeout(openTimer); clearTimeout(closeTimer); removeListeners(); clearTriggerAccessibility() })
</script>

<style scoped>
.ui-popover { display: inline-flex; }
:where(.ui-popover__panel) { position: fixed; box-sizing: border-box; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); color: var(--ui-text); box-shadow: 0 18px 48px rgba(15,23,42,.16),0 3px 10px rgba(15,23,42,.07); }
:where(.ui-popover__panel--raw) { border: 0; background: transparent; box-shadow: none; }
:where(.ui-popover__panel--tooltip) { max-width: 240px; padding: 7px 10px; border: 0; border-radius: 8px; background: var(--ui-text); color: var(--ui-surface); font-size: 11px; line-height: 1.4; box-shadow: 0 8px 24px rgba(15,23,42,.18); pointer-events: none; }
.ui-popover-enter-active,.ui-popover-leave-active { transition: opacity .15s ease, transform .15s ease; }
.ui-popover-enter-from,.ui-popover-leave-to { opacity: 0; transform: translateY(-3px) scale(.985); }
@media (prefers-reduced-motion: reduce) { .ui-popover-enter-active,.ui-popover-leave-active { transition: none; } }
</style>
