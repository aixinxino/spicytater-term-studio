<template>
  <div class="term-flow-demo">
    <header class="term-flow-demo__header">
      <div>
        <span>{{ flow.eyebrow }}</span>
        <h3>{{ flow.title }}</h3>
        <p v-if="flow.description">{{ flow.description }}</p>
      </div>
      <button type="button" :aria-label="playing ? '暂停演示' : '播放演示'" @click="togglePlaying">
        <Pause v-if="playing" :size="15" aria-hidden="true" />
        <Play v-else :size="15" aria-hidden="true" />
        {{ playing ? '暂停' : '播放' }}
      </button>
    </header>

    <div class="term-flow-demo__stage">
      <ol
        class="term-flow-demo__journey"
        aria-label="完整流程步骤"
        :style="{ '--step-count': flow.steps.length }"
      >
        <li
          v-for="(step, index) in flow.steps"
          :key="`${step.actor}-${index}`"
          :data-active="index === activeStep"
          :data-complete="index < activeStep"
        >
          <button type="button" @click="selectStep(index)">
            <span>{{ actorFor(step.actor).shortLabel || actorFor(step.actor).label.slice(0, 1) }}</span>
            <small>{{ actorFor(step.actor).label }}</small>
            <strong>{{ step.title }}</strong>
          </button>
          <i v-if="index < flow.steps.length - 1" aria-hidden="true">
            <b :data-travelled="index < activeStep"></b>
          </i>
        </li>
      </ol>

      <section class="term-flow-demo__detail" aria-live="polite">
        <div class="term-flow-demo__detail-index">
          <span>{{ String(activeStep + 1).padStart(2, '0') }}</span>
          <small>/ {{ String(flow.steps.length).padStart(2, '0') }}</small>
        </div>
        <div>
          <small>现在轮到 · {{ activeActor.label }}</small>
          <strong>{{ activeStepData.title }}</strong>
          <p>{{ activeStepData.description }}</p>
        </div>
        <button type="button" @click="advance">
          <RotateCcw v-if="isComplete" :size="15" aria-hidden="true" />
          <ArrowRight v-else :size="15" aria-hidden="true" />
          {{ isComplete ? '再看一次' : '下一步' }}
        </button>
      </section>
    </div>

    <footer>
      <span :style="{ width: `${progress}%` }"></span>
      <strong v-if="isComplete">{{ flow.completionLabel }}</strong>
      <small v-else>跟着蓝色节点看，当前是谁在接手一目了然。</small>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ArrowRight from 'lucide-vue-next/dist/esm/icons/arrow-right.js'
import Pause from 'lucide-vue-next/dist/esm/icons/pause.js'
import Play from 'lucide-vue-next/dist/esm/icons/play.js'
import RotateCcw from 'lucide-vue-next/dist/esm/icons/rotate-ccw.js'

interface FlowActor {
  key: string
  label: string
  shortLabel?: string
  description?: string
}

interface FlowStep {
  title: string
  actor: string
  description: string
}

interface FlowConfig {
  eyebrow: string
  title: string
  description: string
  completionLabel: string
  actors: FlowActor[]
  steps: FlowStep[]
}

const props = defineProps<{ config?: Record<string, unknown> }>()
const activeStep = ref(0)
const playing = ref(false)
let playTimer: ReturnType<typeof setInterval> | undefined

const flow = computed<FlowConfig>(() => {
  const actors = Array.isArray(props.config?.actors)
    ? props.config.actors
      .map((item) => {
        const actor = item as Partial<FlowActor>
        return {
          key: String(actor.key || '').trim(),
          label: String(actor.label || '').trim(),
          shortLabel: String(actor.shortLabel || '').trim(),
          description: String(actor.description || '').trim(),
        }
      })
      .filter(actor => actor.key && actor.label)
    : []
  const steps = Array.isArray(props.config?.steps)
    ? props.config.steps
      .map((item) => {
        const step = item as Partial<FlowStep>
        return {
          title: String(step.title || '').trim(),
          actor: String(step.actor || '').trim(),
          description: String(step.description || '').trim(),
        }
      })
      .filter(step => step.title && step.actor && step.description)
    : []
  const safeActors = actors.length
    ? actors
    : [{ key: 'process', label: '流程', shortLabel: '流', description: '等待补充参与方' }]
  const safeSteps = steps.length
    ? steps
    : [{ title: '等待补充步骤', actor: safeActors[0]!.key, description: '这段演示尚未配置流程数据。' }]
  return {
    eyebrow: String(props.config?.eyebrow || '把过程摊开看'),
    title: String(props.config?.title || '一次操作到底经过了谁？'),
    description: String(props.config?.description || ''),
    completionLabel: String(props.config?.completionLabel || '流程完成，结果已经回到页面'),
    actors: safeActors,
    steps: safeSteps,
  }
})

const activeStepData = computed(() => flow.value.steps[activeStep.value] || flow.value.steps[0]!)
const activeActor = computed(() => actorFor(activeStepData.value.actor))
const isComplete = computed(() => activeStep.value === flow.value.steps.length - 1)
const progress = computed(() => ((activeStep.value + 1) / flow.value.steps.length) * 100)

function actorFor(key: string) {
  return flow.value.actors.find(actor => actor.key === key)
    || { key, label: '当前环节', shortLabel: '·', description: '' }
}

function selectStep(index: number) {
  activeStep.value = index
  stopPlaying()
}

function advance() {
  activeStep.value = isComplete.value ? 0 : activeStep.value + 1
}

function togglePlaying() {
  if (playing.value) {
    stopPlaying()
    return
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    advance()
    return
  }
  playing.value = true
  playTimer = setInterval(() => {
    if (isComplete.value) {
      stopPlaying()
      return
    }
    activeStep.value += 1
  }, 3200)
}

function stopPlaying() {
  playing.value = false
  if (playTimer) clearInterval(playTimer)
  playTimer = undefined
}

watch(flow, () => {
  activeStep.value = 0
  stopPlaying()
})
onBeforeUnmount(stopPlaying)
</script>

<style scoped>
.term-flow-demo {
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 1.25rem;
  background: var(--ui-surface);
  box-shadow: 0 1.25rem 3.5rem color-mix(in srgb, var(--ui-action) 8%, transparent);
}

.term-flow-demo__header {
  padding: 1.25rem 1.35rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  border-bottom: 1px solid var(--ui-border);
}

.term-flow-demo__header > div {
  display: grid;
  gap: .28rem;
}

.term-flow-demo__header span {
  color: var(--ui-action);
  font-size: .7rem;
  font-weight: 800;
}

.term-flow-demo__header h3 {
  margin: 0;
  color: var(--ui-text);
  font-size: 1.08rem;
}

.term-flow-demo__header p {
  margin: 0;
  color: var(--ui-text-muted);
  font-size: .78rem;
  line-height: 1.55;
}

.term-flow-demo__header > button,
.term-flow-demo__detail > button {
  display: inline-flex;
  min-height: 2.25rem;
  align-items: center;
  justify-content: center;
  gap: .35rem;
  border: 1px solid var(--ui-border);
  border-radius: .7rem;
  background: var(--ui-surface);
  color: var(--ui-text);
  cursor: pointer;
  font-size: .72rem;
  font-weight: 700;
}

.term-flow-demo__header > button {
  padding: .45rem .7rem;
}

.term-flow-demo__stage {
  padding: 1.35rem;
  background:
    radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--ui-action) 8%, transparent), transparent 54%),
    var(--ui-surface-muted);
}

.term-flow-demo__journey {
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(var(--step-count, 6), minmax(0, 1fr));
  list-style: none;
}

.term-flow-demo__journey li {
  position: relative;
  min-width: 0;
}

.term-flow-demo__journey li > button {
  position: relative;
  z-index: 2;
  width: 100%;
  padding: .4rem .28rem;
  display: grid;
  place-items: center;
  gap: .24rem;
  border: 0;
  background: transparent;
  color: var(--ui-text-muted);
  cursor: pointer;
  text-align: center;
}

.term-flow-demo__journey li > button > span {
  width: 2.35rem;
  height: 2.35rem;
  display: grid;
  place-items: center;
  border: 2px solid var(--ui-border);
  border-radius: 999px;
  background: var(--ui-surface);
  font-size: .72rem;
  font-weight: 800;
  transition: transform .25s ease, border-color .25s ease, background .25s ease, color .25s ease;
}

.term-flow-demo__journey small {
  font-size: .62rem;
}

.term-flow-demo__journey strong {
  max-width: 7rem;
  overflow: hidden;
  color: var(--ui-text-secondary);
  font-size: .67rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.term-flow-demo__journey li[data-active="true"] > button > span {
  border-color: var(--ui-action);
  background: var(--ui-action);
  color: white;
  transform: scale(1.12);
  box-shadow: 0 .55rem 1.15rem color-mix(in srgb, var(--ui-action) 22%, transparent);
}

.term-flow-demo__journey li[data-active="true"] strong {
  color: var(--ui-action);
}

.term-flow-demo__journey li[data-complete="true"] > button > span {
  border-color: color-mix(in srgb, var(--ui-success) 70%, var(--ui-border));
  background: var(--ui-success-soft);
  color: var(--ui-success);
}

.term-flow-demo__journey i {
  position: absolute;
  z-index: 1;
  top: 1.55rem;
  left: 50%;
  width: 100%;
  height: 2px;
  overflow: hidden;
  background: var(--ui-border);
}

.term-flow-demo__journey i b {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--ui-action);
  transform: translateX(-100%);
  transition: transform .3s ease;
}

.term-flow-demo__journey i b[data-travelled="true"] {
  transform: translateX(0);
}

.term-flow-demo__detail {
  margin-top: 1.2rem;
  min-height: 7.2rem;
  padding: 1rem 1.05rem;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  border: 1px solid color-mix(in srgb, var(--ui-action) 25%, var(--ui-border));
  border-radius: 1rem;
  background: var(--ui-surface);
}

.term-flow-demo__detail-index {
  display: flex;
  align-items: baseline;
  color: var(--ui-action);
}

.term-flow-demo__detail-index span {
  font-size: 1.75rem;
  font-weight: 800;
}

.term-flow-demo__detail-index small {
  color: var(--ui-text-muted);
  font-size: .68rem;
}

.term-flow-demo__detail > div:nth-child(2) {
  display: grid;
  gap: .22rem;
}

.term-flow-demo__detail > div:nth-child(2) small {
  color: var(--ui-action);
  font-size: .67rem;
  font-weight: 700;
}

.term-flow-demo__detail > div:nth-child(2) strong {
  color: var(--ui-text);
  font-size: .92rem;
}

.term-flow-demo__detail p {
  margin: 0;
  color: var(--ui-text-muted);
  font-size: .76rem;
  line-height: 1.6;
}

.term-flow-demo__detail > button {
  padding: .55rem .72rem;
  border-color: var(--ui-action);
  background: var(--ui-action);
  color: white;
}

.term-flow-demo > footer {
  position: relative;
  min-height: 2.6rem;
  padding: .75rem 1.35rem;
  display: flex;
  align-items: center;
  border-top: 1px solid var(--ui-border);
}

.term-flow-demo > footer > span {
  position: absolute;
  top: -1px;
  left: 0;
  height: 2px;
  background: var(--ui-action);
  transition: width .3s ease;
}

.term-flow-demo > footer small {
  color: var(--ui-text-muted);
  font-size: .68rem;
}

.term-flow-demo > footer strong {
  color: var(--ui-success);
  font-size: .72rem;
}

@media (max-width: 760px) {
  .term-flow-demo__stage {
    padding: 1rem;
  }
  .term-flow-demo__journey {
    grid-template-columns: 1fr;
    gap: .25rem;
  }
  .term-flow-demo__journey li > button {
    grid-template-columns: 2.35rem 4rem minmax(0, 1fr);
    justify-items: start;
    text-align: left;
  }
  .term-flow-demo__journey strong {
    max-width: none;
    white-space: normal;
  }
  .term-flow-demo__journey i {
    top: 2.5rem;
    left: 1.45rem;
    width: 2px;
    height: 1.1rem;
  }
  .term-flow-demo__journey i b {
    transform: translateY(-100%);
  }
  .term-flow-demo__journey i b[data-travelled="true"] {
    transform: translateY(0);
  }
  .term-flow-demo__detail {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .term-flow-demo__detail > button {
    grid-column: 1 / -1;
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .term-flow-demo *,
  .term-flow-demo *::before,
  .term-flow-demo *::after {
    scroll-behavior: auto !important;
    transition: none !important;
  }
}
</style>
