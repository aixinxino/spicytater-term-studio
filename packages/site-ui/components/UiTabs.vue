<template>
  <div class="ui-tabs" :class="{ 'ui-tabs--scrollable': scrollable, 'ui-tabs--compact': compact }">
    <div
      ref="tablistRef"
      class="ui-tabs__list"
      role="tablist"
      :aria-label="ariaLabel"
      :aria-orientation="orientation"
      :data-anatomy-part="anatomyParts.tablist || undefined"
    >
      <button
        v-for="(item, index) in items"
        :key="item.id"
        :ref="element => setTabRef(element, index)"
        type="button"
        class="ui-tabs__tab"
        role="tab"
        :id="tabId(item.id)"
        :aria-controls="panelId(item.id)"
        :aria-selected="activeId === item.id"
        :aria-disabled="disabled || item.disabled ? 'true' : undefined"
        :disabled="disabled || item.disabled"
        :tabindex="activeId === item.id ? 0 : -1"
        :data-anatomy-part="activeId === item.id ? anatomyParts.active || undefined : index === 0 ? anatomyParts.tab || undefined : undefined"
        @click="select(item.id)"
        @keydown="handleKeydown($event, index)"
      >
        <span class="ui-tabs__tab-label">{{ item.label }}</span>
      </button>
    </div>

    <div
      v-if="activeItem"
      :id="panelId(activeItem.id)"
      class="ui-tabs__panel"
      role="tabpanel"
      :aria-labelledby="tabId(activeItem.id)"
      tabindex="0"
      :data-anatomy-part="anatomyParts.tabpanel || undefined"
    >
      <slot name="panel" :item="activeItem" :active-id="activeId">
        <strong v-if="activeItem.summary">{{ activeItem.summary }}</strong>
        <ul v-if="activeItem.items?.length">
          <li v-for="item in activeItem.items" :key="item">{{ item }}</li>
        </ul>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' },
  defaultValue: { type: String, default: '' },
  ariaLabel: { type: String, default: '标签页' },
  orientation: { type: String, default: 'horizontal', validator: value => ['horizontal', 'vertical'].includes(value) },
  scrollable: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  anatomyParts: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'change'])
const internalValue = ref(props.defaultValue || '')
const tabRefs = ref([])

const fallbackItem = computed(() => props.items.find(item => !item?.disabled) || props.items[0])
const activeId = computed(() => {
  const preferred = props.modelValue || internalValue.value
  if (props.items.some(item => item?.id === preferred && !item?.disabled)) return preferred
  return fallbackItem.value?.id || ''
})
const activeItem = computed(() => props.items.find(item => item?.id === activeId.value) || fallbackItem.value)

function tabId(id) {
  return `ui-tabs-tab-${String(id).replace(/[^a-zA-Z0-9_-]/g, '-')}`
}

function panelId(id) {
  return `ui-tabs-panel-${String(id).replace(/[^a-zA-Z0-9_-]/g, '-')}`
}

function setTabRef(element, index) {
  if (element) tabRefs.value[index] = element
}

function select(id) {
  const item = props.items.find(entry => entry?.id === id)
  if (!item || item.disabled || props.disabled || id === activeId.value) return
  internalValue.value = id
  emit('update:modelValue', id)
  emit('change', item)
}

function enabledIndexes() {
  return props.items
    .map((item, index) => (item?.disabled ? -1 : index))
    .filter(index => index >= 0)
}

function handleKeydown(event, index) {
  const horizontal = props.orientation === 'horizontal'
  const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown'
  const previousKey = horizontal ? 'ArrowLeft' : 'ArrowUp'
  let targetIndex = -1
  const indexes = enabledIndexes()
  const currentPosition = indexes.indexOf(index)
  if (event.key === nextKey) targetIndex = indexes[(currentPosition + 1) % indexes.length]
  if (event.key === previousKey) targetIndex = indexes[(currentPosition - 1 + indexes.length) % indexes.length]
  if (event.key === 'Home') targetIndex = indexes[0]
  if (event.key === 'End') targetIndex = indexes[indexes.length - 1]
  if (targetIndex < 0) return
  event.preventDefault()
  const target = props.items[targetIndex]
  select(target.id)
  tabRefs.value[targetIndex]?.focus()
}
</script>

<style scoped>
.ui-tabs {
  display: grid;
  min-width: 0;
  gap: 12px;
  width: 100%;
}

.ui-tabs__list {
  display: flex;
  min-width: 0;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid var(--ui-border);
  scrollbar-width: thin;
}

.ui-tabs__tab {
  flex: 0 0 auto;
  min-height: 40px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: var(--ui-radius-control) var(--ui-radius-control) 0 0;
  background: transparent;
  padding: 8px 12px;
  color: var(--ui-text-muted);
  cursor: pointer;
  font: inherit;
  font-size: var(--ui-control-font-size-sm);
  font-weight: var(--font-weight-semibold);
  line-height: 1.4;
  transition: color .16s ease, background-color .16s ease, border-color .16s ease;
}

.ui-tabs__tab:hover:not(:disabled) { background: var(--ui-action-soft); color: var(--ui-action); }
.ui-tabs__tab[aria-selected='true'] { border-bottom-color: var(--ui-action); background: var(--ui-action-soft); color: var(--ui-action); font-weight: var(--font-weight-bold); }
.ui-tabs__tab:focus-visible { outline: 0; box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-tabs__tab:disabled { cursor: not-allowed; opacity: .58; }
.ui-tabs--compact .ui-tabs__list { gap: 2px; }
.ui-tabs--compact .ui-tabs__tab { min-height: 34px; padding: 6px 9px; font-size: var(--ui-control-font-size-xs); }

.ui-tabs__panel {
  display: grid;
  min-width: 0;
  gap: 7px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface-muted);
  padding: 14px 16px;
  color: var(--ui-text);
}

.ui-tabs__panel:focus-visible { outline: 0; box-shadow: 0 0 0 3px var(--ui-focus-ring); }
.ui-tabs__panel strong { color: var(--ui-text); font-size: var(--ui-control-font-size-md); font-weight: var(--font-weight-bold); }
.ui-tabs__panel ul { display: grid; gap: 4px; margin: 0; padding-left: 18px; color: var(--ui-text-muted); font-size: var(--ui-control-font-size-sm); line-height: 1.5; }

@media (max-width: 480px) {
  .ui-tabs__tab { min-height: 38px; padding-inline: 10px; }
  .ui-tabs__panel { padding: 12px; }
}
</style>
