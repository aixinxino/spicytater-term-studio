<template>
  <div
    class="data-loading"
    :class="[`data-loading--${size}`, `data-loading--${tone}`, { 'data-loading--compact': compact }]"
    role="status"
    aria-live="polite"
  >
    <span class="data-loading__dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span v-if="text" class="data-loading__text">{{ text }}</span>
  </div>
</template>

<script setup>
defineProps({
  text: { type: String, default: '加载中...' },
  size: {
    type: String,
    default: 'medium',
    validator: value => ['small', 'medium', 'large'].includes(value),
  },
  compact: Boolean,
  tone: {
    type: String,
    default: 'default',
    validator: value => ['default', 'inverse'].includes(value),
  },
})
</script>

<style scoped>
.data-loading {
  --loading-dot-size: 9px;
  --loading-gap: 7px;
  --loading-min-height: 240px;
  --loading-padding: 24px;
  --loading-text-size: 12px;
  display: flex;
  width: 100%;
  min-height: var(--loading-min-height);
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 13px;
  padding: var(--loading-padding);
  color: var(--ui-text-muted);
}
.data-loading--small {
  --loading-dot-size: 7px;
  --loading-gap: 5px;
  --loading-min-height: 96px;
  --loading-padding: 12px;
  --loading-text-size: 11px;
}
.data-loading--large {
  --loading-dot-size: 11px;
  --loading-gap: 9px;
  --loading-min-height: 320px;
  --loading-padding: 32px;
  --loading-text-size: 13px;
}
.data-loading--compact {
  --loading-min-height: 52px;
  --loading-padding: 8px;
  flex-direction: row;
  gap: 9px;
}
.data-loading--inverse { color: rgba(255, 255, 255, .78); }
.data-loading--inverse .data-loading__dots i { background: #fff; }
.data-loading__dots { display: flex; align-items: center; gap: var(--loading-gap); }
.data-loading__dots i {
  width: var(--loading-dot-size);
  height: var(--loading-dot-size);
  border-radius: 50%;
  background: var(--ui-action);
  animation: data-loading-pulse .9s ease-in-out infinite;
}
.data-loading__dots i:nth-child(2) { animation-delay: .14s; }
.data-loading__dots i:nth-child(3) { animation-delay: .28s; }
.data-loading__text { font-size: var(--loading-text-size); }
@keyframes data-loading-pulse {
  0%, 100% { opacity: .28; transform: translateY(0) scale(.82); }
  50% { opacity: 1; transform: translateY(-3px) scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .data-loading__dots i { animation: none; opacity: .75; }
}
</style>
