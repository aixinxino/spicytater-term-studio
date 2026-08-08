<template>
  <dl
    v-bind="$attrs"
    class="ui-descriptions"
    :class="[`ui-descriptions--${layout}`, `ui-descriptions--${density}`]"
    :aria-label="ariaLabel || undefined"
  >
    <div
      v-for="(item, index) in items"
      :key="item.key || `${index}-${item.label}`"
      class="ui-descriptions__item"
    >
      <dt class="ui-descriptions__label">
        <slot name="label" :item="item" :index="index">
          {{ item.label }}
        </slot>
      </dt>
      <dd class="ui-descriptions__value">
        <slot name="value" :item="item" :index="index">
          {{ item.value }}
        </slot>
      </dd>
    </div>
  </dl>
</template>

<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  items: { type: Array, required: true, default: () => [] },
  layout: {
    type: String,
    default: 'horizontal',
    validator: (value) => ['horizontal', 'vertical'].includes(value),
  },
  density: {
    type: String,
    default: 'regular',
    validator: (value) => ['regular', 'compact'].includes(value),
  },
  ariaLabel: { type: String, default: '' },
})
</script>

<style scoped>
.ui-descriptions {
  display: grid;
  width: 100%;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-control);
  background: var(--ui-surface);
  color: var(--ui-text);
}

.ui-descriptions__item {
  display: grid;
  min-width: 0;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--ui-border);
}

.ui-descriptions__item:last-child {
  border-bottom: 0;
}

.ui-descriptions--horizontal .ui-descriptions__item {
  grid-template-columns: minmax(88px, .7fr) minmax(0, 1.3fr);
  align-items: baseline;
}

.ui-descriptions--vertical .ui-descriptions__item {
  gap: 4px;
}

.ui-descriptions--compact .ui-descriptions__item {
  gap: 8px;
  padding: 8px 10px;
}

.ui-descriptions__label,
.ui-descriptions__value {
  min-width: 0;
  margin: 0;
  font-size: var(--ui-control-font-size-sm);
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.ui-descriptions__label {
  color: var(--ui-text-muted);
  font-weight: var(--font-weight-semibold);
}

.ui-descriptions__value {
  color: var(--ui-text);
  font-weight: var(--font-weight-bold);
}

@media (max-width: 480px) {
  .ui-descriptions--horizontal .ui-descriptions__item {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
