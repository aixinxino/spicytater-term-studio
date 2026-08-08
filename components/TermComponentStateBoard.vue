<template>
  <div class="component-state-board" data-component-state-board>
    <section class="component-state-board__live" aria-labelledby="component-state-live-title">
      <header class="component-state-board__card-head">
        <div>
          <span v-if="card?.eyebrow" class="component-state-board__eyebrow">{{ card.eyebrow }}</span>
          <h3 id="component-state-live-title">{{ card?.title || '借伞状态' }}</h3>
        </div>
        <span class="component-state-board__badge" :class="`is-${currentState.tone || 'neutral'}`" data-state-badge>
          {{ currentState.badge || '待操作' }}
        </span>
      </header>

      <div class="component-state-board__metrics" aria-label="借伞结果">
        <div class="component-state-board__metric">
          <span>可借数量</span>
          <strong>{{ available }} 把</strong>
        </div>
        <div class="component-state-board__metric">
          <span>归还时间</span>
          <strong>{{ returnAt || '尚未查询' }}</strong>
        </div>
      </div>

      <div class="component-state-board__action-area">
        <button
          type="button"
          class="component-state-board__primary"
          :disabled="isProcessing"
          :aria-label="actionLabel"
          data-state-action
          @click="runAction"
        >
          <component :is="configuredDemoIcon(actionIcon)" :class="{ 'is-spinning': isProcessing }" aria-hidden="true" />
          {{ actionLabel }}
        </button>
        <div v-if="failureToggle" class="component-state-board__failure-control">
          <UiSwitch v-model="failureEnabled" :disabled="isProcessing" aria-label="测试失败分支" />
          <span>
            <strong>{{ failureToggle.label || '测试失败分支' }}</strong>
            <small>关闭后可重试成功</small>
          </span>
        </div>
      </div>

      <p class="component-state-board__feedback" :class="`is-${currentState.tone || 'neutral'}`" aria-live="polite" data-state-feedback>
        {{ feedbackText }}
      </p>
      <p class="component-state-board__hint">{{ hintText }}</p>
    </section>

    <aside class="component-state-board__ledger" aria-labelledby="component-state-ledger-title">
      <div class="component-state-board__ledger-head">
        <div>
          <span class="component-state-board__eyebrow">状态轨迹</span>
          <h3 id="component-state-ledger-title">同一张卡的四个阶段</h3>
        </div>
        <span class="component-state-board__ledger-count">{{ visitedStateCount }}/4</span>
      </div>
      <ol class="component-state-board__states">
        <li v-for="state in stateRows" :key="state.id" :class="{ 'is-current': phase === state.id, 'is-visited': trail.includes(state.id) }" :data-state-row="state.id">
          <span class="component-state-board__state-marker" aria-hidden="true"><component :is="configuredDemoIcon(state.icon)" :size="15" /></span>
          <span class="component-state-board__state-copy">
            <strong>{{ state.badge }}</strong>
            <small>{{ state.description }}</small>
          </span>
          <span v-if="phase === state.id" class="component-state-board__current-mark">当前</span>
        </li>
      </ol>
      <div class="component-state-board__trail" aria-live="polite">
        <span>本次迁移</span>
        <strong>{{ trailLabels.join(' → ') }}</strong>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import type { ConfiguredDemoCard, ConfiguredDemoFailureToggle, ConfiguredDemoPhase, ConfiguredDemoState } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = defineProps<{
  cards: ConfiguredDemoCard[]
  failureToggle?: ConfiguredDemoFailureToggle
}>()

const card = computed(() => props.cards[0])
const phase = ref<ConfiguredDemoPhase>('idle')
const failureEnabled = ref(false)
const available = ref(4)
const returnAt = ref('')
const trail = ref<ConfiguredDemoPhase[]>(['idle'])
const timer = ref<ReturnType<typeof setTimeout> | undefined>()

type ComponentStateRow = ConfiguredDemoState & {
  id: ConfiguredDemoPhase
  icon: string
  description: string
}

const stateRows = computed<ComponentStateRow[]>(() => {
  const states = card.value?.states || {}
  return [
    { id: 'idle', icon: 'circle', ...states.idle, description: states.idle?.helper || '可以开始一次借伞查询。', badge: states.idle?.badge || '待操作' },
    { id: 'processing', icon: 'loader-circle', ...states.processing, description: states.processing?.helper || '按钮暂时禁用，数量还未改变。', badge: states.processing?.badge || '正在查询' },
    { id: 'success', icon: 'check-circle-2', ...states.success, description: states.success?.helper || '可借数量变为 3 把并留下归还时间。', badge: states.success?.badge || '借伞成功' },
    { id: 'failure', icon: 'circle-alert', ...states.failure, description: states.failure?.helper || '数量保持 4 把，关闭测试后可以重试。', badge: states.failure?.badge || '查询失败' },
  ]
})
const currentState = computed<ConfiguredDemoState>(() => card.value?.states?.[phase.value] || card.value?.states?.idle || {})
const isProcessing = computed(() => phase.value === 'processing')
const actionLabel = computed(() => {
  if (phase.value === 'processing') return card.value?.action?.processingLabel || '正在查询'
  if (phase.value === 'success') return '再次演示'
  if (phase.value === 'failure') return card.value?.action?.failureLabel || '再次借伞'
  return card.value?.action?.label || '开始借伞'
})
const actionIcon = computed(() => {
  if (phase.value === 'processing') return card.value?.action?.processingIcon || 'refresh-cw'
  if (phase.value === 'success') return 'rotate-ccw'
  if (phase.value === 'failure') return 'rotate-ccw'
  return card.value?.action?.icon || 'send'
})
const feedbackText = computed(() => {
  if (phase.value === 'success') return '借伞成功，归还时间已记录。'
  if (phase.value === 'failure') return card.value?.states?.failure?.feedback || '查询失败，请重试'
  if (phase.value === 'processing') return card.value?.states?.processing?.feedback || '正在查询，结果尚未返回。'
  return card.value?.states?.idle?.feedback || '尚未显示借伞结果。'
})
const hintText = computed(() => {
  if (phase.value === 'success') return '成功才会更新数量；再次演示会回到待操作。'
  if (phase.value === 'failure') return '失败没有扣减数量；关闭失败测试后，再次借伞即可恢复。'
  if (phase.value === 'processing') return '当前查询未完成，按钮和失败测试暂时不能重复操作。'
  return '失败测试默认关闭；先开始一次查询，再观察状态如何迁移。'
})
const trailLabels = computed(() => trail.value.map(id => stateRows.value.find(state => state.id === id)?.badge || id))
const visitedStateCount = computed(() => new Set(trail.value).size)

function moveTo(next: ConfiguredDemoPhase) {
  phase.value = next
  if (trail.value[trail.value.length - 1] !== next) trail.value.push(next)
}

function reset() {
  if (timer.value) clearTimeout(timer.value)
  timer.value = undefined
  available.value = 4
  returnAt.value = ''
  trail.value = ['idle']
  phase.value = 'idle'
}

function runAction() {
  if (isProcessing.value) return
  if (phase.value === 'success') {
    reset()
    return
  }
  moveTo('processing')
  timer.value = setTimeout(() => {
    if (failureEnabled.value) {
      moveTo('failure')
    } else {
      available.value = 3
      returnAt.value = '18:00'
      moveTo('success')
    }
    timer.value = undefined
  }, Math.min(1200, Math.max(500, Number(card.value?.action?.durationMs) || 700)))
}

onBeforeUnmount(() => {
  if (timer.value) clearTimeout(timer.value)
})
</script>

<style scoped>
.component-state-board {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(300px, .92fr);
  gap: 16px;
  width: 100%;
}

.component-state-board__live,
.component-state-board__ledger {
  min-width: 0;
  border: 1px solid var(--ui-border);
  border-radius: 12px;
  background: var(--ui-surface);
  padding: 18px;
}

.component-state-board__live { display: grid; gap: 16px; align-content: start; }
.component-state-board__card-head,
.component-state-board__ledger-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.component-state-board__eyebrow { display: block; color: var(--ui-text-muted); font-size: 11px; font-weight: 800; letter-spacing: .04em; }
.component-state-board h3 { margin: 4px 0 0; color: var(--ui-text); font-size: 18px; line-height: 1.35; }
.component-state-board__badge,
.component-state-board__current-mark { border-radius: 7px; font-size: 11px; font-weight: 800; line-height: 1; }
.component-state-board__badge { flex: 0 0 auto; padding: 8px 9px; border: 1px solid var(--ui-border); color: var(--ui-text-secondary); background: var(--ui-surface-muted); }
.component-state-board__badge.is-info { border-color: color-mix(in srgb, var(--ui-action) 28%, var(--ui-border)); color: var(--ui-action); background: var(--ui-action-soft); }
.component-state-board__badge.is-success { border-color: color-mix(in srgb, #16845b 28%, var(--ui-border)); color: #14754f; background: #e9f8f0; }
.component-state-board__badge.is-danger { border-color: color-mix(in srgb, #c43c4d 28%, var(--ui-border)); color: #b3263a; background: #fff0f2; }
.component-state-board__metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.component-state-board__metric { min-width: 0; padding: 12px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); }
.component-state-board__metric span { display: block; color: var(--ui-text-muted); font-size: 11px; font-weight: 700; }
.component-state-board__metric strong { display: block; margin-top: 5px; color: var(--ui-text); font-size: 18px; line-height: 1.25; }
.component-state-board__action-area { display: grid; gap: 10px; }
.component-state-board__primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 10px 14px; border: 1px solid var(--ui-action); border-radius: 9px; background: var(--ui-action); color: #fff; font: inherit; font-weight: 800; cursor: pointer; }
.component-state-board__primary:hover:not(:disabled) { filter: brightness(.96); }
.component-state-board__primary:focus-visible { outline: 3px solid var(--ui-focus-ring); outline-offset: 2px; }
.component-state-board__primary:disabled { cursor: not-allowed; opacity: .62; }
.component-state-board__failure-control { display: flex; align-items: center; gap: 10px; min-width: 0; padding-top: 2px; }
.component-state-board__failure-control > span { display: grid; gap: 2px; min-width: 0; }
.component-state-board__failure-control strong { color: var(--ui-text); font-size: 12px; }
.component-state-board__failure-control small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.component-state-board__feedback { margin: 0; min-height: 22px; color: var(--ui-text-secondary); font-size: 13px; font-weight: 800; line-height: 1.5; }
.component-state-board__feedback.is-success { color: #14754f; }
.component-state-board__feedback.is-danger { color: #b3263a; }
.component-state-board__feedback.is-info { color: var(--ui-action); }
.component-state-board__hint { margin: -7px 0 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.55; }
.component-state-board__ledger { display: grid; gap: 14px; align-content: start; }
.component-state-board__ledger-count { flex: 0 0 auto; color: var(--ui-text-muted); font-size: 12px; font-weight: 800; }
.component-state-board__states { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.component-state-board__states li { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 9px; min-height: 52px; padding: 9px 10px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); }
.component-state-board__states li.is-current { border-color: color-mix(in srgb, var(--ui-action) 45%, var(--ui-border)); background: var(--ui-action-soft); }
.component-state-board__states li.is-visited:not(.is-current) { border-color: color-mix(in srgb, var(--ui-action) 20%, var(--ui-border)); }
.component-state-board__state-marker { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 7px; color: var(--ui-text-muted); background: var(--ui-surface); }
.is-current .component-state-board__state-marker { color: var(--ui-action); }
.component-state-board__state-copy { display: grid; gap: 2px; min-width: 0; }
.component-state-board__state-copy strong { color: var(--ui-text); font-size: 13px; }
.component-state-board__state-copy small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.component-state-board__current-mark { padding: 5px 6px; color: var(--ui-action); background: var(--ui-surface); }
.component-state-board__trail { display: grid; gap: 5px; padding-top: 2px; border-top: 1px solid var(--ui-border); }
.component-state-board__trail span { color: var(--ui-text-muted); font-size: 11px; font-weight: 700; }
.component-state-board__trail strong { color: var(--ui-text-secondary); font-size: 12px; line-height: 1.5; }

@media (max-width: 720px) {
  .component-state-board { grid-template-columns: 1fr; }
}

@media (max-width: 390px) {
  .component-state-board__live,
  .component-state-board__ledger { padding: 14px; }
  .component-state-board__metrics { gap: 8px; }
  .component-state-board__metric { padding: 10px; }
  .component-state-board__metric strong { font-size: 16px; }
  .component-state-board__states li { grid-template-columns: 24px minmax(0, 1fr); }
  .component-state-board__current-mark { grid-column: 2; justify-self: start; }
}

@media (prefers-reduced-motion: reduce) {
  .component-state-board__primary { transition: none; }
}
</style>
