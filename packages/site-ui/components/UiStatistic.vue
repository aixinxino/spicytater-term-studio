<template>
  <article
    v-bind="$attrs"
    class="ui-statistic"
    :class="[`ui-statistic--${variant}`, `ui-statistic--trend-${trendTone}`]"
    data-statistic-container
    :aria-label="ariaLabel || undefined"
  >
    <header class="ui-statistic__header">
      <div class="ui-statistic__label" data-statistic-label>
        <slot name="label" :label="label">
          {{ label }}
        </slot>
      </div>
      <div v-if="trend || trendLabel || $slots.trend" class="ui-statistic__trend" data-statistic-trend>
        <slot name="trend" :trend="trend" :trend-label="trendLabel">
          <b>{{ trend }}</b>
          <small>{{ trendLabel }}</small>
        </slot>
      </div>
    </header>

    <div class="ui-statistic__value" data-statistic-value>
      <slot name="value" :value="value">
        <strong>{{ value }}</strong>
      </slot>
      <slot name="unit" :unit="unit">
        <span v-if="unit" data-statistic-unit>{{ unit }}</span>
      </slot>
    </div>

    <p v-if="helper || $slots.helper" class="ui-statistic__helper" data-statistic-helper>
      <slot name="helper" :helper="helper">
        {{ helper }}
      </slot>
    </p>
  </article>
</template>

<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  label: { type: String, default: '' },
  value: { type: [String, Number], default: '' },
  unit: { type: String, default: '' },
  trend: { type: String, default: '' },
  trendLabel: { type: String, default: '' },
  helper: { type: String, default: '' },
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'featured', 'compact'].includes(value),
  },
  trendTone: {
    type: String,
    default: 'success',
    validator: (value) => ['neutral', 'success', 'danger'].includes(value),
  },
  ariaLabel: { type: String, default: '' },
})
</script>

<style scoped>
.ui-statistic {
  display: grid;
  min-width: 0;
  gap: 14px;
  width: 100%;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
  color: var(--ui-text);
  padding: 18px 20px;
}

.ui-statistic__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  min-width: 0;
}

.ui-statistic__label {
  min-width: 0;
  color: var(--ui-action);
  font-size: var(--ui-control-font-size-sm);
  font-weight: var(--font-weight-bold);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.ui-statistic__trend {
  display: grid;
  flex: 0 0 auto;
  justify-items: end;
  gap: 2px;
  text-align: right;
}

.ui-statistic__trend b {
  color: var(--ui-success);
  font-size: var(--ui-control-font-size-sm);
  font-weight: var(--font-weight-bold);
  line-height: 1.4;
  white-space: nowrap;
}

.ui-statistic--trend-neutral .ui-statistic__trend b { color: var(--ui-text-muted); }
.ui-statistic--trend-danger .ui-statistic__trend b { color: var(--ui-danger); }

.ui-statistic__trend small,
.ui-statistic__helper {
  color: var(--ui-text-muted);
  font-size: var(--ui-control-font-size-sm);
  line-height: 1.5;
}

.ui-statistic__value {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 8px;
}

.ui-statistic__value strong {
  min-width: 0;
  color: var(--ui-text);
  font-size: clamp(40px, 6vw, 64px);
  font-weight: var(--font-weight-bold);
  letter-spacing: -.05em;
  line-height: .95;
  overflow-wrap: anywhere;
}

.ui-statistic__value span {
  flex: 0 0 auto;
  color: var(--ui-text-muted);
  font-size: var(--ui-control-font-size-md);
  font-weight: var(--font-weight-bold);
}

.ui-statistic__helper {
  margin: 0;
}

.ui-statistic--featured {
  border-color: color-mix(in srgb, var(--ui-action) 22%, var(--ui-border));
  background: var(--ui-surface-muted);
  padding: clamp(20px, 4vw, 30px);
}

.ui-statistic--featured .ui-statistic__value strong {
  font-size: clamp(48px, 8vw, 78px);
}

.ui-statistic--compact {
  gap: 9px;
  border-radius: var(--ui-radius-control);
  padding: 12px 14px;
}

.ui-statistic--compact .ui-statistic__value strong {
  font-size: clamp(32px, 5vw, 46px);
}

.ui-statistic--compact .ui-statistic__header {
  gap: 8px;
}

@media (max-width: 480px) {
  .ui-statistic__header {
    flex-direction: column;
    gap: 8px;
  }

  .ui-statistic__trend {
    justify-items: start;
    text-align: left;
  }
}
</style>
