<template>
  <button
    type="button"
    class="ui-reaction-button"
    :class="[`ui-reaction-button--${variant}`, { 'is-active': active, 'is-bursting': bursting }]"
    :style="accentStyle"
    :aria-label="ariaLabel"
    :aria-pressed="active"
    :disabled="disabled"
    @click="handleClick"
  >
    <span class="ui-reaction-button__content">
      <span class="ui-reaction-button__visual" :class="{ 'ui-reaction-button__visual--emoji': !hasIcon }" aria-hidden="true">
        <slot v-if="hasIcon" name="icon" />
        <template v-else>{{ emoji }}</template>
      </span>
      <span v-if="showText" class="ui-reaction-button__label-wrap">
        <Transition name="ui-reaction-label">
          <span :key="labelText" class="ui-reaction-button__label">{{ labelText }}</span>
        </Transition>
      </span>
      <span v-if="showCount" class="ui-reaction-button__counter" aria-hidden="true">
        <Transition :name="rollTransition">
          <span :key="normalizedCount" class="ui-reaction-button__number">{{ normalizedCount }}</span>
        </Transition>
      </span>
    </span>
    <span v-if="bursting" :key="burstKey" class="ui-reaction-button__burst" aria-hidden="true">
      <i v-for="particle in 3" :key="particle">
        <slot v-if="hasIcon" name="icon" />
        <template v-else>{{ emoji }}</template>
      </i>
    </span>
  </button>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, useSlots, watch } from 'vue'

defineOptions({ name: 'UiReactionButton' })

const props = defineProps({
  active: { type: Boolean, default: false },
  count: { type: [Number, String], default: 0 },
  disabled: { type: Boolean, default: false },
  emoji: { type: String, default: '' },
  accent: { type: String, default: '' },
  label: { type: String, default: '表情互动' },
  activeLabel: { type: String, default: '' },
  showCount: { type: Boolean, default: true },
  variant: { type: String, default: 'compact' },
})

const emit = defineEmits(['click'])
const slots = useSlots()
const direction = ref('up')
const bursting = ref(false)
const burstKey = ref(0)
let burstTimer = 0

const normalizedCount = computed(() => Math.max(0, Number(props.count || 0)))
const hasIcon = computed(() => Boolean(slots.icon))
const showText = computed(() => ['detail', 'action', 'favorite'].includes(props.variant))
const labelText = computed(() => (props.active && props.activeLabel) ? props.activeLabel : props.label)
const rollTransition = computed(() => direction.value === 'down' ? 'ui-reaction-roll-down' : 'ui-reaction-roll-up')
const ariaLabel = computed(() => `${props.label}${props.emoji ? ` ${props.emoji}` : ''}，当前 ${normalizedCount.value}`)
const accentStyle = computed(() => ({
  '--reaction-accent': props.accent || ({
    '👍': '#4f76f6',
    '🔥': '#f39a2d',
    '💡': '#d89b18',
    '🤔': '#7b70e8',
    '🤩': '#d75db2',
    '💩': '#9a7048',
    '❤️': '#ef4444',
  })[props.emoji] || 'var(--ui-action, #5f82ff)',
  '--reaction-count-width': `${Math.max(2, String(normalizedCount.value).length)}ch`,
}))

watch(normalizedCount, (next, previous) => {
  if (next === previous) return
  direction.value = next > previous ? 'up' : 'down'
})

function playBurst() {
  bursting.value = false
  burstKey.value += 1
  requestAnimationFrame(() => { bursting.value = true })
  window.clearTimeout(burstTimer)
  burstTimer = window.setTimeout(() => { bursting.value = false }, 820)
}

function handleClick(event) {
  if (!props.active && !props.disabled) playBurst()
  emit('click', event)
}

onBeforeUnmount(() => window.clearTimeout(burstTimer))
</script>

<style scoped>
.ui-reaction-button {
  position: relative;
  min-width: 42px;
  height: 30px;
  padding: 0 7px;
  display: inline-grid;
  place-items: center;
  overflow: visible;
  border: 1px solid color-mix(in srgb, var(--ui-text) 6%, transparent);
  border-radius: 10px;
  background: var(--ui-surface, #fff);
  color: var(--ui-text-secondary);
  box-shadow: 0 5px 16px rgba(15, 23, 42, 0.045), 0 0 0 1px rgba(255, 255, 255, 0.18), inset 0 1px rgba(255, 255, 255, 0.38);
  cursor: pointer;
  transition: transform 160ms ease, border-color 180ms ease, background 180ms ease, color 180ms ease, box-shadow 180ms ease;
}

.ui-reaction-button:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, var(--reaction-accent) 24%, transparent);
  box-shadow: 0 8px 22px color-mix(in srgb, var(--reaction-accent) 11%, transparent), 0 0 0 1px color-mix(in srgb, var(--reaction-accent) 5%, transparent);
}

.ui-reaction-button:active:not(:disabled) { transform: translateY(0) scale(0.95); }
.ui-reaction-button:disabled { cursor: default; opacity: 0.56; }

.ui-reaction-button.is-active {
  border-color: color-mix(in srgb, var(--reaction-accent) 38%, transparent);
  background: color-mix(in srgb, var(--reaction-accent) 12%, var(--ui-surface, #fff));
  color: var(--reaction-accent);
  box-shadow: 0 7px 22px color-mix(in srgb, var(--reaction-accent) 14%, transparent), 0 0 0 1px color-mix(in srgb, var(--reaction-accent) 6%, transparent), inset 0 1px rgba(255, 255, 255, 0.34);
}

.ui-reaction-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  line-height: 1;
}

.ui-reaction-button__visual {
  width: 14px;
  height: 14px;
  display: inline-grid;
  place-items: center;
  line-height: 14px;
  transform-origin: 50% 75%;
}

.ui-reaction-button__visual--emoji { font-size: 12px; }
.ui-reaction-button__visual :deep(svg) {
  width: 14px;
  height: 14px;
  display: block;
  fill: none;
  stroke: currentColor;
  transition: fill 180ms ease, stroke 180ms ease;
}

.ui-reaction-button.is-active .ui-reaction-button__visual :deep(svg) { fill: currentColor; }

.ui-reaction-button.is-bursting .ui-reaction-button__visual {
  animation: ui-reaction-pop 360ms cubic-bezier(.2, .9, .25, 1.35);
}

.ui-reaction-button__counter {
  position: relative;
  width: var(--reaction-count-width, 2ch);
  min-width: var(--reaction-count-width, 2ch);
  height: 14px;
  display: inline-grid;
  place-items: center;
  overflow: hidden;
  font-size: 12px;
  line-height: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: var(--font-weight-bold);
}

.ui-reaction-button__label {
  grid-area: 1 / 1;
  overflow: hidden;
  color: var(--ui-text);
  font-size: 12px;
  font-weight: var(--font-weight-bold);
  line-height: 1.2;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-reaction-button__label-wrap {
  min-width: 0;
  display: inline-grid;
  overflow: hidden;
}

.ui-reaction-button__number {
  grid-area: 1 / 1;
  backface-visibility: hidden;
  will-change: transform, opacity;
}
.ui-reaction-button__burst { position: absolute; z-index: 20; inset: 0; overflow: visible; pointer-events: none; }
.ui-reaction-button__burst i { position: absolute; top: 6px; left: 8px; display: grid; width: 13px; height: 13px; place-items: center; color: var(--reaction-accent); font-size: 13px; font-style: normal; opacity: 0; animation: ui-reaction-float 760ms cubic-bezier(.16,.72,.2,1) both; }
.ui-reaction-button__burst i :deep(svg) { width: 100%; height: 100%; fill: currentColor; stroke: currentColor; }
.ui-reaction-button__burst i:nth-child(2) { left: 14px; font-size: 10px; animation-delay: 55ms; --burst-x: 8px; --burst-y: -42px; --burst-rotate: 14deg; }
.ui-reaction-button__burst i:nth-child(3) { left: 4px; font-size: 9px; animation-delay: 105ms; --burst-x: -7px; --burst-y: -34px; --burst-rotate: -13deg; }

.ui-reaction-roll-up-enter-active,
.ui-reaction-roll-up-leave-active,
.ui-reaction-roll-down-enter-active,
.ui-reaction-roll-down-leave-active { transition: transform 180ms cubic-bezier(.2,.8,.3,1), opacity 160ms ease; }
.ui-reaction-roll-up-enter-from { opacity: 0; transform: translateY(115%); }
.ui-reaction-roll-up-leave-to { opacity: 0; transform: translateY(-115%); }
.ui-reaction-roll-down-enter-from { opacity: 0; transform: translateY(-115%); }
.ui-reaction-roll-down-leave-to { opacity: 0; transform: translateY(115%); }
.ui-reaction-label-enter-active,
.ui-reaction-label-leave-active { transition: transform 180ms cubic-bezier(.2,.8,.3,1), opacity 150ms ease; }
.ui-reaction-label-enter-from { opacity: 0; transform: translateY(70%); }
.ui-reaction-label-leave-to { opacity: 0; transform: translateY(-70%); }

.ui-reaction-button--mobile { height: 32px; min-width: 42px; padding-inline: 7px; border-radius: 9px; }
.ui-reaction-button--plain {
  min-width: 28px;
  height: 24px;
  padding: 0 2px;
  border-color: transparent;
  border-radius: 7px;
  background: transparent;
  box-shadow: none;
}
.ui-reaction-button--plain:hover:not(:disabled) {
  border-color: transparent;
  background: color-mix(in srgb, var(--reaction-accent) 8%, transparent);
  box-shadow: none;
}
.ui-reaction-button--plain.is-active {
  border-color: transparent;
  background: color-mix(in srgb, var(--reaction-accent) 10%, transparent);
  box-shadow: none;
}
.ui-reaction-button--action {
  min-width: 72px;
  height: 33px;
  padding: 0 8px;
  border-color: transparent;
  border-radius: 6px;
  background: transparent;
  box-shadow: none;
}
.ui-reaction-button--action:hover:not(:disabled),
.ui-reaction-button--action.is-active {
  border-color: transparent;
  background: color-mix(in srgb, var(--reaction-accent) 9%, transparent);
  box-shadow: none;
}
.ui-reaction-button--action .ui-reaction-button__label,
.ui-reaction-button--action .ui-reaction-button__counter { font-size: 10px; }
.ui-reaction-button--hero {
  min-width: 52px;
  height: 44px;
  padding: 0 11px;
  border-radius: 12px;
}
.ui-reaction-button--hero .ui-reaction-button__content { gap: 6px; }
.ui-reaction-button--hero .ui-reaction-button__visual,
.ui-reaction-button--hero .ui-reaction-button__visual :deep(svg) {
  width: 19px;
  height: 19px;
}
.ui-reaction-button--hero .ui-reaction-button__counter {
  height: 16px;
  font-size: 12px;
  line-height: 16px;
}
.ui-reaction-button--favorite {
  width: 100%;
  min-width: 0;
  height: 40px;
  padding: 0 12px;
}
.ui-reaction-button--rail {
  width: 100%;
  height: 66px;
  min-height: 66px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
.ui-reaction-button--rail .ui-reaction-button__content {
  flex-direction: column;
  gap: 4px;
}
.ui-reaction-button--rail .ui-reaction-button__visual,
.ui-reaction-button--rail .ui-reaction-button__visual :deep(svg) {
  width: 19px;
  height: 19px;
}
.ui-reaction-button--rail:hover:not(:disabled),
.ui-reaction-button--rail.is-active {
  transform: none;
  border-color: transparent;
  background: color-mix(in srgb, var(--reaction-accent) 9%, var(--ui-surface, #fff));
  box-shadow: none;
}
.ui-reaction-button--rail:active:not(:disabled) { transform: none; }
.ui-reaction-button--rail .ui-reaction-button__counter { font-size: 9px; }
.ui-reaction-button--mobile-bar {
  width: 100%;
  min-width: 0;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
.ui-reaction-button--mobile-bar .ui-reaction-button__content {
  flex-direction: column;
  gap: 2px;
}
.ui-reaction-button--mobile-bar .ui-reaction-button__visual,
.ui-reaction-button--mobile-bar .ui-reaction-button__visual :deep(svg) {
  width: 18px;
  height: 18px;
}
.ui-reaction-button--mobile-bar:hover:not(:disabled),
.ui-reaction-button--mobile-bar.is-active {
  transform: none;
  border-color: transparent;
  background: transparent;
  box-shadow: none;
}
.ui-reaction-button--mobile-bar:active:not(:disabled) { transform: none; }
.ui-reaction-button--mobile-bar .ui-reaction-button__counter { font-size: 10px; }
.ui-reaction-button--picker { width: 100%; height: 32px; min-width: 0; padding-inline: 7px; border-radius: 8px; }
.ui-reaction-button--sheet { width: 100%; height: 64px; min-width: 0; border-radius: 12px; }
.ui-reaction-button--sheet .ui-reaction-button__content { gap: 8px; }
.ui-reaction-button--sheet .ui-reaction-button__emoji { width: 26px; height: 26px; font-size: 22px; line-height: 26px; }
.ui-reaction-button--sheet .ui-reaction-button__counter { height: 16px; font-size: 12px; line-height: 16px; }
.ui-reaction-button--sheet .ui-reaction-button__burst i { left: 28px; font-size: 18px; }
.ui-reaction-button--sheet .ui-reaction-button__burst i:nth-child(2) { left: 43px; font-size: 13px; }
.ui-reaction-button--sheet .ui-reaction-button__burst i:nth-child(3) { left: 18px; font-size: 12px; }

.ui-reaction-button--detail {
  width: 100%;
  min-width: 0;
  min-height: 58px;
  height: auto;
  padding: 9px 12px;
  border-radius: 10px;
}

.ui-reaction-button--detail .ui-reaction-button__content {
  width: 100%;
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
}

.ui-reaction-button--detail .ui-reaction-button__label-wrap { min-width: 0; }
.ui-reaction-button--detail .ui-reaction-button__visual { width: 20px; height: 20px; font-size: 18px; line-height: 20px; }
.ui-reaction-button--detail .ui-reaction-button__visual :deep(svg) { width: 20px; height: 20px; }
.ui-reaction-button--detail .ui-reaction-button__counter { height: 16px; color: var(--ui-text-secondary); font-size: 13px; line-height: 16px; }
.ui-reaction-button--detail.is-active .ui-reaction-button__label,
.ui-reaction-button--detail.is-active .ui-reaction-button__counter { color: var(--reaction-accent); }

@keyframes ui-reaction-pop {
  0% { transform: scale(1) rotate(0); }
  45% { transform: scale(1.28) rotate(-8deg); }
  72% { transform: scale(.94) rotate(3deg); }
  100% { transform: scale(1) rotate(0); }
}

@keyframes ui-reaction-float {
  0% { opacity: 0; transform: translate3d(0, 2px, 0) scale(.62) rotate(0); }
  18% { opacity: 1; }
  62% { opacity: .9; }
  100% { opacity: 0; transform: translate3d(var(--burst-x, 3px), var(--burst-y, -48px), 0) scale(1.12) rotate(var(--burst-rotate, 8deg)); }
}

html[data-theme='dark'][data-theme-scope='site'] .ui-reaction-button {
  border-color: color-mix(in srgb, #8ba4ff 11%, transparent);
  background: #121c30;
  color: #aab7ce;
  box-shadow: 0 7px 20px rgba(0, 0, 0, 0.16), 0 0 0 1px rgba(139, 164, 255, 0.025), inset 0 1px rgba(255, 255, 255, 0.025);
}

html[data-theme='dark'][data-theme-scope='site'] .ui-reaction-button.is-active {
  border-color: color-mix(in srgb, var(--reaction-accent) 42%, transparent);
  background: color-mix(in srgb, var(--reaction-accent) 16%, #121c30);
  color: color-mix(in srgb, var(--reaction-accent) 82%, #fff);
}

@media (prefers-reduced-motion: reduce) {
  .ui-reaction-button,
  .ui-reaction-button__visual,
  .ui-reaction-button__visual :deep(svg),
  .ui-reaction-button__label,
  .ui-reaction-button__number { animation: none !important; transition: none !important; }
  .ui-reaction-button__burst { display: none; }
}
</style>
