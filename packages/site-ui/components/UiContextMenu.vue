<template>
  <Teleport to="body">
    <Transition name="ui-context-menu">
      <div
        v-if="open"
        ref="menu"
        class="ui-context-menu"
        role="menu"
        :aria-label="label"
        :style="panelStyle"
        @contextmenu.prevent
        @keydown="handleKeydown"
      >
        <template v-for="option in visibleOptions" :key="option.key">
          <span v-if="option.type === 'divider'" class="ui-context-menu__divider" role="separator"></span>
          <button
            v-else
            type="button"
            role="menuitem"
            class="ui-context-menu__item"
            :class="option.tone ? `ui-context-menu__item--${option.tone}` : ''"
            :disabled="option.disabled"
            @click="select(option)"
          >
            <UiIcon v-if="option.icon"><component :is="option.icon" /></UiIcon>
            <span>{{ option.label }}</span>
          </button>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import UiIcon from './UiIcon.vue'

const props = defineProps({
  open: Boolean,
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  options: { type: Array, default: () => [] },
  label: { type: String, default: '上下文操作' },
  minWidth: { type: Number, default: 168 },
  zIndex: { type: Number, default: 12000 },
})
const emit = defineEmits(['update:open', 'select'])
const menu = ref(null)
const panelStyle = ref({})
const visibleOptions = computed(() => props.options.filter(option => option && option.hidden !== true))
let mounted = false
let listening = false

async function positionAndFocus() {
  if (!mounted) return
  await nextTick()
  if (!menu.value) return
  const edge = 10
  const width = Math.max(props.minWidth, menu.value.offsetWidth)
  const height = menu.value.offsetHeight
  const left = Math.min(Math.max(edge, props.x), window.innerWidth - width - edge)
  const top = Math.min(Math.max(edge, props.y), window.innerHeight - height - edge)
  panelStyle.value = {
    minWidth: `${props.minWidth}px`,
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    zIndex: props.zIndex,
  }
  menu.value.querySelector('button:not(:disabled)')?.focus({ preventScroll: true })
}
function close() {
  emit('update:open', false)
}
function select(option) {
  if (option.disabled) return
  emit('select', option.key, option)
  close()
}
function handleOutside(event) {
  if (!menu.value?.contains(event.target)) close()
}
function handleKeydown(event) {
  const items = Array.from(menu.value?.querySelectorAll('button:not(:disabled)') || [])
  const index = items.indexOf(document.activeElement)
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  } else if (event.key === 'ArrowDown' && items.length) {
    event.preventDefault()
    items[(index + 1) % items.length].focus()
  } else if (event.key === 'ArrowUp' && items.length) {
    event.preventDefault()
    items[(index - 1 + items.length) % items.length].focus()
  }
}
function bind() {
  if (!mounted || listening) return
  listening = true
  document.addEventListener('pointerdown', handleOutside, true)
  window.addEventListener('resize', close)
  window.addEventListener('scroll', close, true)
}
function unbind() {
  if (!listening) return
  listening = false
  document.removeEventListener('pointerdown', handleOutside, true)
  window.removeEventListener('resize', close)
  window.removeEventListener('scroll', close, true)
}
watch(() => [props.open, props.x, props.y], ([open]) => {
  if (!mounted) return
  unbind()
  if (!open) return
  bind()
  positionAndFocus()
}, { immediate: true })
onMounted(() => {
  mounted = true
  if (!props.open) return
  bind()
  positionAndFocus()
})
onBeforeUnmount(() => {
  mounted = false
  unbind()
})
</script>

<style scoped>
.ui-context-menu {
  position: fixed;
  display: grid;
  gap: 2px;
  padding: 6px;
  border: 1px solid color-mix(in srgb, var(--ui-border) 88%, transparent);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
  box-shadow: var(--ui-shadow-panel);
}
.ui-context-menu__item {
  display: flex;
  min-height: 36px;
  align-items: center;
  gap: 9px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--ui-radius-control);
  background: transparent;
  color: var(--ui-text);
  font: inherit;
  font-size: 13px;
  font-weight: var(--font-weight-semibold);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.ui-context-menu__item:hover:not(:disabled),
.ui-context-menu__item:focus-visible {
  background: color-mix(in srgb, var(--ui-action) 8%, var(--ui-surface));
  color: var(--ui-action);
  outline: none;
}
.ui-context-menu__item:disabled { cursor: not-allowed; opacity: var(--ui-control-disabled-opacity); }
.ui-context-menu__item :deep(.ui-icon) { width: 22px; height: 22px; font-size: 14px; }
.ui-context-menu__divider { height: 1px; margin: 4px; background: var(--ui-border); }
.ui-context-menu-enter-active,
.ui-context-menu-leave-active { transition: opacity .12s ease, transform .12s ease; }
.ui-context-menu-enter-from,
.ui-context-menu-leave-to { opacity: 0; transform: scale(.98); }
@media (prefers-reduced-motion: reduce) {
  .ui-context-menu-enter-active,
  .ui-context-menu-leave-active { transition: none; }
}
</style>
