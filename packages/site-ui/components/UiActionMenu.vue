<template>
  <span ref="root" class="ui-action-menu">
    <slot v-if="$slots.trigger" name="trigger" :open="open" :toggle="toggleMenu" :open-menu="openMenu" :close-menu="closeMenu" />
    <UiMoreButton
      v-else
      ref="trigger"
      class="ui-action-menu__trigger"
      :orientation="orientation"
      :size="size"
      :label="label"
      :expanded="open"
      aria-haspopup="menu"
      :disabled="disabled || !visibleOptions.length"
      @click="toggleMenu"
      @keydown.down.prevent="openMenu"
    />

    <Teleport to="body">
      <Transition name="ui-action-menu">
        <div
          v-if="open"
          ref="menu"
          class="ui-action-menu__panel"
          role="menu"
          :style="panelStyle"
          @keydown="handleMenuKeydown"
        >
          <template v-for="option in visibleOptions" :key="option.key">
            <span v-if="option.type === 'divider'" class="ui-action-menu__divider" role="separator"></span>
            <button
              v-else
              class="ui-action-menu__item"
              :class="option.tone ? `ui-action-menu__item--${option.tone}` : ''"
              type="button"
              role="menuitem"
              :disabled="option.disabled"
              @click="selectOption(option)"
            >
              <UiIcon v-if="option.icon"><component :is="option.icon" /></UiIcon>
              <span>{{ option.label }}</span>
            </button>
          </template>
        </div>
      </Transition>
    </Teleport>
  </span>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import UiIcon from './UiIcon.vue'
import UiMoreButton from './UiMoreButton.vue'

const props = defineProps({
  options: { type: Array, default: () => [] },
  label: { type: String, default: '更多操作' },
  orientation: { type: String, default: 'vertical', validator: (value) => ['horizontal', 'vertical'].includes(value) },
  placement: {
    type: String,
    default: 'auto-end',
    validator: (value) => ['auto-end', 'bottom-end', 'bottom-start', 'top-end', 'top-start'].includes(value),
  },
  minWidth: { type: Number, default: 168 },
  zIndex: { type: Number, default: 12000 },
  size: { type: String, default: 'md', validator: (value) => ['sm', 'md', 'lg'].includes(value) },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['select', 'update:open'])
const root = ref(null)
const trigger = ref(null)
const menu = ref(null)
const open = ref(false)
const panelStyle = ref({})
const visibleOptions = computed(() => props.options.filter((option) => option && option.hidden !== true))

function updatePosition() {
  const triggerNode = triggerElement()
  if (!triggerNode) return
  const rect = triggerNode.getBoundingClientRect()
  const width = Math.max(props.minWidth, menu.value?.offsetWidth || 0)
  const height = menu.value?.offsetHeight || (visibleOptions.value.length * 38 + 16)
  const gap = 8
  const viewportGap = 10
  const wantsTop = props.placement.startsWith('top')
    || (props.placement === 'auto-end' && rect.bottom + gap + height > window.innerHeight - viewportGap && rect.top > height + gap)
  const alignStart = props.placement.endsWith('start')
  const preferredLeft = alignStart ? rect.left : rect.right - width
  const left = Math.min(Math.max(viewportGap, preferredLeft), window.innerWidth - width - viewportGap)
  const top = wantsTop ? rect.top - height - gap : rect.bottom + gap
  panelStyle.value = {
    minWidth: `${props.minWidth}px`,
    left: `${Math.round(left)}px`,
    top: `${Math.max(viewportGap, Math.round(top))}px`,
    zIndex: resolvePanelZIndex(),
  }
}

function resolvePanelZIndex() {
  let current = triggerElement()
  let ancestorZIndex = 0
  while (current && current !== document.body) {
    const value = Number.parseInt(window.getComputedStyle(current).zIndex, 10)
    if (Number.isFinite(value)) ancestorZIndex = Math.max(ancestorZIndex, value)
    current = current.parentElement
  }
  return Math.max(props.zIndex, ancestorZIndex + 100)
}

function triggerElement() {
  return trigger.value?.getElement?.() || root.value?.querySelector('button,a,[tabindex]') || root.value
}

async function openMenu() {
  if (props.disabled || !visibleOptions.value.length || open.value) return
  open.value = true
  emit('update:open', true)
  await nextTick()
  updatePosition()
  menu.value?.querySelector('button:not(:disabled)')?.focus({ preventScroll: true })
  document.addEventListener('pointerdown', handleOutside, true)
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
}

function closeMenu({ restoreFocus = false } = {}) {
  if (!open.value) return
  open.value = false
  emit('update:open', false)
  document.removeEventListener('pointerdown', handleOutside, true)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
  if (restoreFocus) nextTick(() => triggerElement()?.focus({ preventScroll: true }))
}

function toggleMenu() {
  if (open.value) closeMenu()
  else openMenu()
}

function handleOutside(event) {
  if (root.value?.contains(event.target) || menu.value?.contains(event.target)) return
  closeMenu()
}

function selectOption(option) {
  if (option.disabled) return
  // 先完整退出菜单层，再交给业务组件打开 Dialog/Drawer。
  // 否则菜单的 nextTick 焦点恢复会和新弹层的自动聚焦、焦点锁产生竞态。
  closeMenu()
  emit('select', option.key, option)
}

function handleMenuKeydown(event) {
  const items = Array.from(menu.value?.querySelectorAll('button:not(:disabled)') || [])
  const index = items.indexOf(document.activeElement)
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu({ restoreFocus: true })
  } else if (event.key === 'ArrowDown' && items.length) {
    event.preventDefault()
    items[(index + 1) % items.length].focus()
  } else if (event.key === 'ArrowUp' && items.length) {
    event.preventDefault()
    items[(index - 1 + items.length) % items.length].focus()
  }
}

onBeforeUnmount(() => closeMenu())
</script>

<style scoped>
.ui-action-menu { display: inline-flex; }
.ui-action-menu__panel {
  position: fixed;
  display: grid;
  gap: 2px;
  padding: 6px;
  border: 1px solid color-mix(in srgb, var(--ui-border) 88%, transparent);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
  box-shadow: 0 18px 48px rgba(15, 23, 42, .16),0 3px 10px rgba(15, 23, 42, .07);
}
.ui-action-menu__item {
  display: flex;
  min-height: 38px;
  align-items: center;
  gap: 10px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--ui-text);
  font: inherit;
  font-size: 13px;
  font-weight: var(--font-weight-bold);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.ui-action-menu__item:hover:not(:disabled),.ui-action-menu__item:focus-visible { background: color-mix(in srgb, var(--ui-action) 7%, var(--ui-surface-muted)); color: var(--ui-text); outline: none; }
.ui-action-menu__divider { height: 1px; margin: 4px 5px; background: var(--ui-border); }
.ui-action-menu__item--primary { color: var(--ui-action); }
.ui-action-menu__item--danger { color: var(--ui-danger); }
.ui-action-menu__item--danger:hover:not(:disabled),.ui-action-menu__item--danger:focus-visible { background: color-mix(in srgb, var(--ui-danger) 9%, var(--ui-surface)); color: var(--ui-danger); }
.ui-action-menu__item:disabled { cursor: not-allowed; opacity: .42; }
.ui-action-menu__item :deep(.ui-icon) { width: 24px; height: 24px; flex: 0 0 24px; border-radius: 7px; background: color-mix(in srgb, currentColor 7%, transparent); font-size: 15px; }
.ui-action-menu-enter-active,.ui-action-menu-leave-active { transition: opacity .16s ease, transform .16s ease; transform-origin: top right; }
.ui-action-menu-enter-from,.ui-action-menu-leave-to { opacity: 0; transform: translateY(-4px) scale(.98); }
@media (prefers-reduced-motion: reduce) { .ui-action-menu-enter-active,.ui-action-menu-leave-active { transition: none; } }
</style>
