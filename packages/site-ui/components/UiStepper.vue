<template>
  <nav :class="rootClasses" :aria-label="ariaLabel">
    <button
      v-for="(step, index) in steps"
      :key="stepKey(step, index)"
      type="button"
      :class="{
        active: activeIndex === index,
        done: isDone(step, index),
        invalid: isInvalid(step, index),
      }"
      :aria-current="activeIndex === index ? 'step' : undefined"
      :disabled="disabled || step.disabled"
      @click="handleStepClick(step, index)"
    >
      <span>{{ formatStepNumber(index) }}</span>
      <b>{{ stepTitle(step, index) }}</b>
    </button>
  </nav>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  steps: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: 0 },
  doneKeys: { type: Array, default: () => [] },
  invalidKeys: { type: Array, default: () => [] },
  inferDoneFromActive: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false },
  ariaLabel: { type: String, default: '步骤' },
  classPrefix: { type: String, default: 'ui-stepper' },
  variant: { type: String, default: 'tabs', validator: value => ['tabs', 'progress'].includes(value) },
})

const emit = defineEmits(['step-click', 'update:activeIndex'])

const rootClasses = computed(() => [
  'ui-stepper',
  `ui-stepper--${props.variant}`,
  props.classPrefix !== 'ui-stepper' ? props.classPrefix : '',
])

function stepKey(step, index) {
  return step?.key ?? index
}

function stepTitle(step, index) {
  return step?.title ?? String(index + 1)
}

function formatStepNumber(index) {
  return String(index + 1).padStart(2, '0')
}

function hasKey(keys, step, index) {
  const key = stepKey(step, index)
  return keys.includes(key) || keys.includes(index)
}

function isDone(step, index) {
  if (hasKey(props.doneKeys, step, index)) return true
  return props.inferDoneFromActive && props.activeIndex > index
}

function isInvalid(step, index) {
  return hasKey(props.invalidKeys, step, index)
}

function handleStepClick(step, index) {
  if (props.disabled || step?.disabled) return
  emit('update:activeIndex', index)
  emit('step-click', { step, index })
}
</script>

<style scoped>
.ui-stepper {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
  gap: 8px;
  padding: 6px;
  margin-bottom: 20px;
  border: 1px solid var(--ui-border);
  border-radius: 16px;
  background: color-mix(in srgb, var(--ui-surface) 86%, var(--ui-surface-muted));
}

.ui-stepper button {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 8px 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--ui-text-muted);
  cursor: pointer;
  transition: var(--transition-base);
}

.ui-stepper button:disabled {
  cursor: not-allowed;
  opacity: 0.58;
}

.ui-stepper button span {
  display: inline-grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border-radius: 9px;
  background: var(--ui-surface-muted);
  color: var(--ui-text-muted);
  font-size: 11px;
  font-weight: var(--font-weight-bold);
}

.ui-stepper button b {
  font-size: 13px;
  font-weight: var(--font-weight-bold);
}

.ui-stepper button.active {
  background: var(--ui-action);
  color: #fff;
  box-shadow: 0 12px 26px color-mix(in srgb, var(--ui-action) 22%, transparent);
}

.ui-stepper button.active span {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.ui-stepper button.done span {
  background: color-mix(in srgb, var(--ui-action) 16%, transparent);
  color: var(--ui-action);
}

.ui-stepper button.invalid:not(.active) span {
  background: color-mix(in srgb, var(--ui-danger, #ef4444) 14%, transparent);
  color: var(--ui-danger, #ef4444);
}

.ui-stepper button.invalid:not(.active) b {
  color: var(--ui-danger, #ef4444);
}

.ui-stepper button.invalid.active {
  background: var(--ui-danger, #ef4444);
  box-shadow: 0 12px 26px color-mix(in srgb, var(--ui-danger, #ef4444) 22%, transparent);
}

:global([data-theme='dark']) .ui-stepper {
  background: var(--ui-surface);
  border-color: var(--ui-border);
}

@media(max-width:767px){
  .ui-stepper {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 6px;
    scrollbar-width: none;
  }

  .ui-stepper::-webkit-scrollbar {
    display: none;
  }

  .ui-stepper button {
    flex: 0 0 auto;
    min-width: 54px;
    min-height: 36px;
    padding: 7px 10px;
  }

  .ui-stepper button.active {
    min-width: 92px;
  }

  .ui-stepper button b {
    display: none;
  }

  .ui-stepper button.active b {
    display: inline;
    font-size: 12px;
  }
}

.ui-stepper--progress {
  display: flex;
  gap: 0;
  padding: 0 6px;
  border: 0;
  background: transparent;
}

.ui-stepper--progress button {
  position: relative;
  flex: 1 1 0;
  flex-direction: column;
  gap: 3px;
  justify-content: center;
  min-width: 0;
  min-height: 60px;
  padding: 6px 12px;
  border-radius: 0;
}

.ui-stepper--progress button::after {
  position: absolute;
  z-index: 0;
  top: 21px;
  right: calc(-50% + 22px);
  left: calc(50% + 22px);
  height: 2px;
  background: var(--ui-border);
  content: '';
  transition: background .18s ease;
}

.ui-stepper--progress button:last-child::after {
  display: none;
}

.ui-stepper--progress button span,
.ui-stepper--progress button b {
  position: relative;
  z-index: 1;
}

.ui-stepper--progress button span {
  width: 30px;
  height: 30px;
  border: 2px solid var(--ui-border);
  border-radius: 50%;
  background: var(--ui-surface);
}

.ui-stepper--progress button.active {
  background: transparent;
  color: var(--ui-action);
  box-shadow: none;
}

.ui-stepper--progress button.active span {
  border-color: var(--ui-action);
  background: var(--ui-action);
  color: #fff;
  box-shadow: 0 0 0 4px var(--ui-action-soft);
}

.ui-stepper--progress button.done::after {
  background: var(--ui-action);
}

.ui-stepper--progress button.done span {
  border-color: color-mix(in srgb, var(--ui-action) 45%, var(--ui-border));
  background: var(--ui-action-soft);
  color: var(--ui-action);
}

.ui-stepper--progress button.active span,
.ui-stepper--progress button.active.done span {
  border-color: var(--ui-action);
  background: var(--ui-action);
  color: #fff;
  box-shadow: 0 0 0 4px var(--ui-action-soft);
}

.ui-stepper--progress button.invalid:not(.active) span {
  border-color: color-mix(in srgb, var(--ui-danger) 45%, var(--ui-border));
}

.ui-stepper--progress button.invalid.active {
  background: transparent;
  color: var(--ui-danger);
  box-shadow: none;
}

.ui-stepper--progress button.invalid.active span {
  border-color: var(--ui-danger);
  background: var(--ui-danger-soft);
  color: var(--ui-danger);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--ui-danger) 8%, transparent);
}

@media(max-width:767px) {
  .ui-stepper--progress {
    padding-inline: 0;
    overflow: visible;
  }

  .ui-stepper--progress button,
  .ui-stepper--progress button.active {
    min-width: 0;
    padding-inline: 4px;
  }

  .ui-stepper--progress button b,
  .ui-stepper--progress button.active b {
    display: none;
  }
}
</style>
