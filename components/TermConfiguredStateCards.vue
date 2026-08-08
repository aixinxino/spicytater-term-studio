<template>
  <div class="configured-grid configured-grid--states">
    <form v-for="card in cards" :key="card.id" class="configured-card configured-card--state" @submit.prevent>
      <input v-if="card.input?.type === 'password'" type="text" autocomplete="username" tabindex="-1" aria-hidden="true" class="sr-only">
      <header class="configured-card__header">
        <div class="configured-card__heading">
          <span v-if="card.eyebrow">{{ card.eyebrow }}</span>
          <strong>{{ card.title }}</strong>
        </div>
        <span class="configured-badge" :class="toneClass(stateFor(card).tone)">
          {{ stateFor(card).badge || '等待操作' }}
        </span>
      </header>

      <div v-if="card.link" class="configured-state-link mt-3 grid gap-1">
        <a
          :data-configured-state-link="card.id"
          :href="card.link.href"
          :target="card.link.target"
          :rel="card.link.rel"
          :aria-current="card.link.ariaCurrent"
          :aria-disabled="card.link.ariaDisabled || statePhase(card.id) === 'processing' ? 'true' : undefined"
          :tabindex="card.link.ariaDisabled || statePhase(card.id) === 'processing' ? -1 : undefined"
          class="flex min-h-11 min-w-0 items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-2 text-sm font-extrabold text-[var(--ui-action)] underline decoration-2 underline-offset-4 transition hover:border-[var(--ui-action)] hover:bg-[var(--ui-action-soft)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[color-mix(in_srgb,var(--ui-action)_28%,transparent)]"
          :class="card.link.ariaDisabled || statePhase(card.id) === 'processing' ? 'cursor-not-allowed opacity-70' : ''"
          @click="handleLinkActivation($event, card)"
        >
          <component :is="configuredDemoIcon(card.link.external ? 'arrow-up-right' : 'link-2')" :size="16" class="shrink-0" aria-hidden="true" />
          <span class="min-w-0 break-words">{{ card.link.label }}</span>
        </a>
        <small class="break-all text-xs leading-5 text-[var(--ui-text-muted)]">href={{ card.link.href }}</small>
      </div>

      <label v-if="card.input" class="configured-card__input-label">
        {{ card.input.label || '输入内容' }}
        <span class="relative flex min-h-11 items-center rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] focus-within:border-[var(--ui-action)] focus-within:ring-4 focus-within:ring-[color-mix(in_srgb,var(--ui-action)_14%,transparent)]">
          <textarea
            v-if="card.input.type === 'textarea'"
            :value="stateInput(card.id)"
            :rows="card.input.rows || 4"
            :inputmode="card.input.inputMode"
            :maxlength="card.input.maxLength"
            :minlength="card.input.minLength"
            :wrap="card.input.wrap || 'soft'"
            :placeholder="card.input.placeholder"
            :aria-invalid="card.input.ariaInvalid || statePhase(card.id) === 'failure' ? 'true' : undefined"
            :disabled="card.input.disabled || statePhase(card.id) === 'processing'"
            class="min-h-28 min-w-0 flex-1 resize-y border-0 bg-transparent px-3 py-2 text-sm leading-6 text-[var(--ui-text)] outline-none"
            @input="updateStateInput(card, $event)"
          />
          <input
            v-else
            :value="stateInput(card.id)"
            :type="resolvedInputType(card)"
            :inputmode="card.input.inputMode"
            :autocomplete="card.input.type === 'password' ? 'new-password' : undefined"
            :maxlength="card.input.maxLength"
            :minlength="card.input.minLength"
            :placeholder="card.input.placeholder"
            :aria-invalid="card.input.ariaInvalid || statePhase(card.id) === 'failure' ? 'true' : undefined"
            :disabled="card.input.disabled || statePhase(card.id) === 'processing'"
            class="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm text-[var(--ui-text)] outline-none"
            @input="updateStateInput(card, $event)"
          >
          <button v-if="card.input.clearable && stateInput(card.id)" type="button" class="grid size-10 shrink-0 place-items-center rounded-[var(--ui-radius-control)] text-[var(--ui-text-muted)] hover:bg-[var(--ui-surface-muted)]" :aria-label="card.input.clearLabel || '清除输入'" :disabled="card.input.disabled || statePhase(card.id) === 'processing'" @click="clearInput(card)">
            <component :is="configuredDemoIcon('x')" :size="16" aria-hidden="true" />
          </button>
          <button v-if="card.input.visibility === 'masked-by-default'" type="button" class="grid size-10 shrink-0 place-items-center rounded-[var(--ui-radius-control)] text-[var(--ui-text-muted)] hover:bg-[var(--ui-surface-muted)]" :aria-label="inputVisible(card.id) ? '隐藏密码' : (card.input.toggleLabel || '显示密码')" :disabled="card.input.disabled || statePhase(card.id) === 'processing'" @click="toggleVisibility(card)">
            <component :is="configuredDemoIcon(inputVisible(card.id) ? 'eye-off' : (card.input.toggleIcon || 'eye'))" :size="16" aria-hidden="true" />
          </button>
        </span>
      </label>

      <div v-if="card.value" class="configured-card__value">
        <strong>{{ statePhase(card.id) === 'success' ? (card.value.activeTitle || card.value.title) : card.value.title }}</strong>
        <span>{{ statePhase(card.id) === 'success' ? (card.value.activeDetail || card.value.detail) : card.value.detail }}</span>
      </div>

      <label v-if="failureToggle" class="configured-card__failure-toggle">
        <input
          v-model="failureEnabled"
          type="checkbox"
          :disabled="isAnyStateProcessing"
        >
        <span>{{ failureToggle.label || '模拟失败' }}</span>
      </label>

      <button
        type="button"
        class="configured-action configured-action--primary"
        :class="toneClass(stateFor(card).tone)"
        :disabled="card.input?.disabled || statePhase(card.id) === 'processing' || !stateActionReady(card)"
        @focus="focusState(card.id, true)"
        @blur="focusState(card.id, false)"
        @click="runStateAction(card)"
      >
        <component
          :is="configuredDemoIcon(stateFor(card).buttonIcon || card.action?.icon)"
          :class="{ 'is-spinning': statePhase(card.id) === 'processing' }"
          aria-hidden="true"
        />
        {{ stateFor(card).buttonLabel || card.action?.label || '执行操作' }}
      </button>

      <p v-if="stateFor(card).helper || card.helper" class="configured-card__helper">{{ stateFor(card).helper || card.helper }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import type {
  ConfiguredDemoCard,
  ConfiguredDemoFailureToggle,
  ConfiguredDemoPhase,
  ConfiguredDemoState,
  ConfiguredDemoTone,
} from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = defineProps<{
  cards: ConfiguredDemoCard[]
  failureToggle?: ConfiguredDemoFailureToggle
}>()

const statePhases = reactive<Record<string, ConfiguredDemoPhase>>({})
const stateFocus = reactive<Record<string, boolean>>({})
const stateInputs = reactive<Record<string, string>>({})
const inputVisibility = reactive<Record<string, boolean>>({})
const stateTimers = new Map<string, ReturnType<typeof setTimeout>>()
const stateMessages = new Map<string, { destroy: () => void }>()
const failureEnabled = ref(Boolean(props.failureToggle?.defaultChecked))
const appMessage = useAppMessage()

const isAnyStateProcessing = computed(() => props.cards.some(card => statePhase(card.id) === 'processing'))
const failureToggle = computed(() => props.failureToggle)

function toneClass(tone?: ConfiguredDemoTone) {
  return `is-${tone || 'neutral'}`
}

function statePhase(id: string) {
  return statePhases[id] || 'idle'
}

function stateFor(card: ConfiguredDemoCard): ConfiguredDemoState {
  const phase = statePhase(card.id)
  if (phase === 'idle' && stateFocus[card.id]) return card.states?.focused || card.states?.idle || {}
  if (phase === 'idle' && card.input && stateActionReady(card)) return card.states?.ready || card.states?.idle || {}
  return card.states?.[phase] || card.states?.idle || {}
}

function stateInput(id: string) {
  return stateInputs[id] ?? ''
}

function inputVisible(id: string) {
  return inputVisibility[id] === true
}

function resolvedInputType(card: ConfiguredDemoCard) {
  if (card.input?.type === 'password' && inputVisible(card.id)) return 'text'
  return card.input?.type || 'text'
}

function stateActionReady(card: ConfiguredDemoCard) {
  if (!card.input) return true
  const value = stateInput(card.id).trim()
  const pattern = card.action?.requiredPattern
  if (!pattern) return Boolean(value)
  try {
    return new RegExp(pattern).test(value)
  } catch {
    return Boolean(value)
  }
}

function updateStateInput(card: ConfiguredDemoCard, event: Event) {
  stateInputs[card.id] = (event.target as HTMLInputElement).value
  if (statePhase(card.id) === 'success' || statePhase(card.id) === 'failure') statePhases[card.id] = 'idle'
}

function clearInput(card: ConfiguredDemoCard) {
  stateInputs[card.id] = ''
  if (statePhase(card.id) === 'success' || statePhase(card.id) === 'failure') statePhases[card.id] = 'idle'
}

function toggleVisibility(card: ConfiguredDemoCard) {
  inputVisibility[card.id] = !inputVisible(card.id)
}

function focusState(id: string, focused: boolean) {
  stateFocus[id] = focused
}

function clearStateTimer(id: string) {
  const timer = stateTimers.get(id)
  if (timer) clearTimeout(timer)
  stateTimers.delete(id)
}

function clearStateMessage(id: string) {
  stateMessages.get(id)?.destroy()
  stateMessages.delete(id)
}

function showStateMessage(card: ConfiguredDemoCard, phase: ConfiguredDemoPhase) {
  const state = card.states?.[phase]
  if (!state?.feedback) return
  clearStateMessage(card.id)
  const type = phase === 'processing' ? 'loading' : phase === 'failure' ? 'error' : phase === 'success' ? 'success' : 'info'
  stateMessages.set(card.id, appMessage[type](state.feedback, {
    title: state.badge || (type === 'loading' ? '处理中' : type === 'success' ? '操作完成' : '操作失败'),
    closable: type !== 'loading',
  }))
}

function runStateAction(card: ConfiguredDemoCard) {
  const id = card.id
  const action = card.action || {}
  const phase = statePhase(id)
  if (phase === 'processing' || !stateActionReady(card)) return

  if (action.kind === 'toggle') {
    statePhases[id] = phase === 'success' ? 'idle' : 'success'
    showStateMessage(card, statePhases[id])
    return
  }
  if (phase === 'success' && action.kind === 'retry') {
    statePhases[id] = 'idle'
    clearStateMessage(id)
    return
  }
  if (phase === 'success' && action.kind !== 'retry') {
    statePhases[id] = 'idle'
    clearStateMessage(id)
    if (action.clearInputOnSuccess) stateInputs[id] = ''
    return
  }

  statePhases[id] = 'processing'
  showStateMessage(card, 'processing')
  clearStateTimer(id)
  const result: ConfiguredDemoPhase = action.kind === 'retry' && props.failureToggle && failureEnabled.value ? 'failure' : 'success'
  const timer = setTimeout(() => {
    statePhases[id] = result
    if (action.broadcast && card.linkedGroup) {
      props.cards.filter(item => item.linkedGroup === card.linkedGroup).forEach((item) => {
        statePhases[item.id] = result
      })
    }
    showStateMessage(card, result)
    stateTimers.delete(id)
  }, boundedDuration(action.durationMs, 850))
  stateTimers.set(id, timer)
}

function handleLinkActivation(event: MouseEvent, card: ConfiguredDemoCard) {
  const link = card.link
  if (!link) return
  event.preventDefault()
  if (link.ariaDisabled) {
    statePhases[card.id] = 'failure'
    showStateMessage(card, 'failure')
    return
  }
  runStateAction(card)
}

function boundedDuration(value: number | undefined, fallback: number) {
  return Math.min(2000, Math.max(300, Number.isFinite(Number(value)) ? Number(value) : fallback))
}

function clearTimers() {
  stateTimers.forEach(timer => clearTimeout(timer))
  stateTimers.clear()
}

function clearMessages() {
  stateMessages.forEach(message => message.destroy())
  stateMessages.clear()
}

function resetStates() {
  Object.keys(statePhases).forEach(key => delete statePhases[key])
  Object.keys(stateFocus).forEach(key => delete stateFocus[key])
  Object.keys(stateInputs).forEach(key => delete stateInputs[key])
  Object.keys(inputVisibility).forEach(key => delete inputVisibility[key])
  failureEnabled.value = Boolean(props.failureToggle?.defaultChecked)
  clearTimers()
  clearMessages()
  props.cards.forEach((card) => {
    if (card.input?.initialValue !== undefined) stateInputs[card.id] = card.input.initialValue
  })
}

watch(() => props.cards, resetStates, { deep: true })
onMounted(resetStates)
onBeforeUnmount(() => {
  clearTimers()
  clearMessages()
})
</script>
