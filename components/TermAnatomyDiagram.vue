<template>
  <section class="grid min-w-0 gap-4 rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 shadow-[0_16px_40px_rgba(30,45,85,.08)] sm:grid-cols-[minmax(0,.92fr)_minmax(300px,1.08fr)] sm:gap-5 sm:p-5">
    <div
      ref="stageRef"
      class="relative flex min-w-0 w-full min-h-56 items-center justify-center rounded-[8px] bg-[color-mix(in_srgb,var(--ui-action-soft)_42%,var(--ui-surface-muted))] p-8 sm:min-h-64"
      @click="handleTargetClick"
      @pointerover="handleTargetHover"
      @pointerleave="clearPreview()"
      @keydown.enter="handleTargetConfirm"
      @keydown.space="handleTargetConfirm"
    >
      <slot name="preview" :active-key="activeKey" />
      <div
        ref="stageHighlightRef"
        data-anatomy-highlight="preview"
        class="anatomy-highlight pointer-events-none absolute z-10 box-border rounded-[6px] border-2 border-[var(--ui-action)] bg-[color-mix(in_srgb,var(--ui-action-soft)_20%,transparent)] opacity-0 shadow-[0_0_0_3px_color-mix(in_srgb,var(--ui-action)_12%,transparent)] will-change-transform"
        aria-hidden="true"
      />
      <component
        :is="props.interactive ? 'button' : 'span'"
        v-for="part in parts"
        :key="part.key"
        type="button"
        class="absolute z-20 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-[11px] font-extrabold shadow-[0_5px_14px_rgba(35,54,110,.22)] transition"
        :class="[
          activeKey === part.key ? 'scale-110 bg-[var(--ui-action)] text-white' : 'bg-[color-mix(in_srgb,var(--ui-action)_84%,white)] text-white',
          props.interactive ? 'cursor-pointer hover:scale-105' : 'cursor-default',
        ]"
        :style="markerStyles[part.key]"
        :aria-label="`查看${part.title}`"
        :aria-pressed="props.interactive ? selectedKey === part.key : undefined"
        @pointerenter="previewPart(part.key)"
        @focus="previewPart(part.key, false)"
        @blur="clearPreview(false)"
        @click.stop="selectPart(part.key, $event.detail !== 0)"
      >
        {{ part.number }}
      </component>
    </div>

    <div ref="explanationRef" class="relative grid min-w-0 content-center gap-2" role="list" aria-label="组成结构说明" @pointerleave="clearPreview()">
      <div
        ref="explanationHighlightRef"
        data-anatomy-highlight="explanation"
        class="anatomy-highlight pointer-events-none absolute z-0 box-border rounded-[6px] border-2 border-[var(--ui-action)] bg-[color-mix(in_srgb,var(--ui-action-soft)_20%,transparent)] opacity-0 shadow-[0_0_0_3px_color-mix(in_srgb,var(--ui-action)_12%,transparent)] will-change-transform"
        aria-hidden="true"
      />
      <component
        :is="props.interactive ? 'button' : 'div'"
        v-for="part in parts"
        :key="part.key"
        type="button"
        :data-anatomy-explanation="part.key"
        class="relative z-10 grid min-h-16 w-full grid-cols-[2rem_minmax(0,1fr)] items-center gap-3 rounded-[6px] border px-3 py-2.5 text-left transition sm:grid-cols-[2rem_minmax(100px,.42fr)_minmax(0,1fr)]"
        :class="[
          activeKey === part.key
            ? 'border-[color-mix(in_srgb,var(--ui-action)_38%,var(--ui-border))] bg-[color-mix(in_srgb,var(--ui-action-soft)_62%,var(--ui-surface))] shadow-[0_7px_18px_rgba(52,75,145,.08)]'
            : 'border-transparent bg-transparent',
          props.interactive ? 'hover:border-[var(--ui-border)] hover:bg-[var(--ui-surface-muted)]' : '',
        ]"
        :aria-pressed="props.interactive ? selectedKey === part.key : undefined"
        role="listitem"
        @pointerenter="previewPart(part.key)"
        @focus="previewPart(part.key, false)"
        @blur="clearPreview(false)"
        @click="selectPart(part.key, $event.detail !== 0)"
      >
        <span
          class="grid size-7 place-items-center rounded-full text-xs font-extrabold"
          :class="activeKey === part.key ? 'bg-[var(--ui-action)] text-white' : 'bg-[var(--ui-action-soft)] text-[var(--ui-action)]'"
        >
          {{ part.number }}
        </span>
        <span class="min-w-0">
          <strong class="text-sm text-[var(--ui-text)]">{{ part.title }}</strong>
          <small v-if="part.english" class="ml-2 font-mono text-[10px] text-[var(--ui-text-muted)]">{{ part.english }}</small>
        </span>
        <span class="col-span-2 text-xs leading-5 text-[var(--ui-text-muted)] sm:col-span-1">{{ part.description }}</span>
      </component>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermAnatomyPart } from '~/types/term-anatomy'

const props = withDefaults(defineProps<{
  parts: TermAnatomyPart[]
  interactive?: boolean
}>(), {
  interactive: true,
})
const stageRef = ref<HTMLElement>()
const explanationRef = ref<HTMLElement>()
const stageHighlightRef = ref<HTMLElement>()
const explanationHighlightRef = ref<HTMLElement>()
const selectedKey = ref('')
const previewKey = ref('')
const markerStyles = ref<Record<string, Record<string, string>>>({})
const activeKey = computed(() => props.interactive
  ? previewKey.value || selectedKey.value || props.parts[0]?.key || ''
  : '')

type HighlightRect = {
  left: number
  top: number
  width: number
  height: number
}

type MarkerPosition = {
  key: string
  x: number
  y: number
}

const prefersReducedMotion = ref(false)
let resizeObserver: ResizeObserver | null = null
let frame = 0
let measureAnimationRequested = false
let animateNextSelection = true
let leftHighlightAnimation: Animation | null = null
let rightHighlightAnimation: Animation | null = null
let reducedMotionQuery: MediaQueryList | null = null
let reducedMotionListener: (() => void) | null = null
let resizeListener: (() => void) | null = null
let disposed = true
let previewTimer: ReturnType<typeof setTimeout> | null = null

function escapedPartKey(key: string) {
  return typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(key) : key.replace(/["\\]/g, '\\$&')
}
function partTarget(key: string) {
  const part = props.parts.find(item => item.key === key)
  const selector = part?.targetSelector || `[data-anatomy-part="${escapedPartKey(key)}"]`
  try {
    const scopedTarget = stageRef.value?.querySelector<HTMLElement>(selector)
    if (scopedTarget) return scopedTarget
    return typeof document !== 'undefined' ? document.querySelector<HTMLElement>(selector) : undefined
  } catch {
    const fallbackSelector = `[data-anatomy-part="${escapedPartKey(key)}"]`
    const scopedTarget = stageRef.value?.querySelector<HTMLElement>(fallbackSelector)
    if (scopedTarget) return scopedTarget
    return typeof document !== 'undefined' ? document.querySelector<HTMLElement>(fallbackSelector) : undefined
  }
}
function explanationTarget(key: string) {
  return explanationRef.value?.querySelector<HTMLElement>(`[data-anatomy-explanation="${escapedPartKey(key)}"]`)
}
function targetKey(target: EventTarget | null) {
  if (!(target instanceof Element)) return ''
  return target.closest<HTMLElement>('[data-anatomy-part]')?.dataset.anatomyPart || ''
}
function selectPart(key: string, animate = true) {
  if (!props.interactive) return
  if (!props.parts.some(part => part.key === key)) return
  if (previewTimer) {
    clearTimeout(previewTimer)
    previewTimer = null
  }
  animateNextSelection = animate
  selectedKey.value = key
  previewKey.value = ''
}
function previewPart(key: string, animate = true) {
  if (!props.interactive) return
  if (!props.parts.some(part => part.key === key) || previewKey.value === key) return
  if (!animate) {
    if (previewTimer) {
      clearTimeout(previewTimer)
      previewTimer = null
    }
    animateNextSelection = false
    previewKey.value = key
    return
  }
  if (previewTimer) clearTimeout(previewTimer)
  previewTimer = setTimeout(() => {
    previewTimer = null
    if (disposed || !props.interactive || !props.parts.some(part => part.key === key)) return
    animateNextSelection = true
    previewKey.value = key
  }, 120)
}
function clearPreview(animate = true) {
  if (previewTimer) {
    clearTimeout(previewTimer)
    previewTimer = null
  }
  if (!previewKey.value) return
  animateNextSelection = animate
  previewKey.value = ''
}
function handleTargetClick(event: MouseEvent) {
  if (!props.interactive) return
  const key = targetKey(event.target)
  if (key) selectPart(key, event.detail !== 0)
}
function handleTargetHover(event: PointerEvent) {
  if (!props.interactive) return
  if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
  const key = targetKey(event.target)
  if (key) previewPart(key)
}
function handleTargetConfirm(event: KeyboardEvent) {
  if (!props.interactive) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  const target = event.target
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
  const key = targetKey(target)
  if (!key) return
  event.preventDefault()
  selectPart(key, false)
}

function killHighlightAnimations() {
  leftHighlightAnimation?.cancel()
  rightHighlightAnimation?.cancel()
  leftHighlightAnimation = null
  rightHighlightAnimation = null
}

function measuredHighlight(container: DOMRect, target: DOMRect): HighlightRect {
  const inset = 4
  return {
    left: target.left - container.left - inset,
    top: target.top - container.top - inset,
    width: target.width + inset * 2,
    height: target.height + inset * 2,
  }
}

function clampMarker(value: number, maximum: number) {
  return Math.max(14, Math.min(Math.max(14, maximum - 14), value))
}

function separateMarkers(positions: MarkerPosition[], stageRect: DOMRect) {
  const minimumDistance = 42
  const maxX = stageRect.width
  const maxY = stageRect.height

  // 标注位置仍然从真实 DOM 部件计算，但同一条边缘上的编号必须留出
  // 一个完整圆标的空间。用圆心排斥而不是只沿单一轴移动，避免 4、5
  // 在窄卡片或角落被 clamp 回同一个位置。
  for (let pass = 0; pass < 18; pass += 1) {
    let moved = false
    for (let index = 0; index < positions.length; index += 1) {
      for (let nextIndex = index + 1; nextIndex < positions.length; nextIndex += 1) {
        const first = positions[index]!
        const second = positions[nextIndex]!
        let deltaX = second.x - first.x
        let deltaY = second.y - first.y
        let distance = Math.hypot(deltaX, deltaY)
        if (distance >= minimumDistance) continue

        if (distance < 0.001) {
          const angle = ((nextIndex + 1) * 1.37) % (Math.PI * 2)
          deltaX = Math.cos(angle)
          deltaY = Math.sin(angle)
          distance = 1
        }
        const shift = (minimumDistance - distance) / 2 + 1
        const unitX = deltaX / distance
        const unitY = deltaY / distance
        first.x = clampMarker(first.x - unitX * shift, maxX)
        first.y = clampMarker(first.y - unitY * shift, maxY)
        second.x = clampMarker(second.x + unitX * shift, maxX)
        second.y = clampMarker(second.y + unitY * shift, maxY)

        // If a boundary absorbed the movement on one axis, make a second
        // perpendicular nudge so the two markers cannot remain stacked.
        const nextDistance = Math.hypot(second.x - first.x, second.y - first.y)
        if (nextDistance < minimumDistance) {
          const perpendicularX = -unitY
          const perpendicularY = unitX
          const side = nextIndex % 2 === 0 ? 1 : -1
          const nudge = (minimumDistance - nextDistance) / 2 + 1
          first.x = clampMarker(first.x - perpendicularX * nudge * side, maxX)
          first.y = clampMarker(first.y - perpendicularY * nudge * side, maxY)
          second.x = clampMarker(second.x + perpendicularX * nudge * side, maxX)
          second.y = clampMarker(second.y + perpendicularY * nudge * side, maxY)
        }
        moved = true
      }
    }
    if (!moved) break
  }
}

function moveHighlight(element: HTMLElement | undefined, next: HighlightRect | null, animate: boolean) {
  if (!element || !next) {
    if (element) element.style.opacity = '0'
    return null
  }
  const wasVisible = element.style.opacity === '1'
  const visualBefore = wasVisible ? element.getBoundingClientRect() : null
  element.getAnimations().forEach(animation => animation.cancel())
  element.style.left = `${next.left}px`
  element.style.top = `${next.top}px`
  element.style.width = `${next.width}px`
  element.style.height = `${next.height}px`
  element.style.opacity = '1'
  element.style.transform = 'translate3d(0,0,0) scale(1,1)'
  if (!animate || prefersReducedMotion.value || !visualBefore?.width || !visualBefore.height) {
    return null
  }
  const visualAfter = element.getBoundingClientRect()
  const deltaX = visualBefore.left - visualAfter.left
  const deltaY = visualBefore.top - visualAfter.top
  const scaleX = visualBefore.width / visualAfter.width
  const scaleY = visualBefore.height / visualAfter.height
  return element.animate([
    { transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`, transformOrigin: 'top left' },
    { transform: 'translate3d(0, 0, 0) scale(1, 1)', transformOrigin: 'top left' },
  ], {
    duration: 280,
    easing: 'cubic-bezier(.16, 1.18, .3, 1)',
    fill: 'none',
  })
}

function scheduleMeasure(animate = false) {
  if (disposed) return
  measureAnimationRequested = measureAnimationRequested || animate
  if (frame) cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    frame = 0
    const shouldAnimate = measureAnimationRequested
    measureAnimationRequested = false
    measureDiagram(shouldAnimate)
  })
}

function measureDiagram(animate = false) {
  if (disposed) return
  const stage = stageRef.value
  const explanation = explanationRef.value
  if (!stage || !explanation) return
  const stageRect = stage.getBoundingClientRect()
  const positions: MarkerPosition[] = []
  for (const part of props.parts) {
    const target = partTarget(part.key)
    if (!target) continue
    const rect = target.getBoundingClientRect()
    const placement = part.placement || 'top'
    let x = rect.left - stageRect.left + rect.width / 2
    let y = rect.top - stageRect.top - 12
    if (placement === 'right') {
      x = rect.right - stageRect.left + 12
      y = rect.top - stageRect.top + rect.height / 2
    } else if (placement === 'bottom') {
      y = rect.bottom - stageRect.top + 12
    } else if (placement === 'left') {
      x = rect.left - stageRect.left - 12
      y = rect.top - stageRect.top + rect.height / 2
    }
    positions.push({
      key: part.key,
      x: clampMarker(x, stageRect.width),
      y: clampMarker(y, stageRect.height),
    })
  }
  separateMarkers(positions, stageRect)
  const next: Record<string, Record<string, string>> = Object.fromEntries(
    positions.map(position => [position.key, { left: `${position.x}px`, top: `${position.y}px` }]),
  )
  markerStyles.value = next

  const selectedTarget = props.interactive ? partTarget(activeKey.value) : null
  const selectedExplanation = explanationTarget(activeKey.value)
  leftHighlightAnimation = moveHighlight(
    stageHighlightRef.value,
    selectedTarget ? measuredHighlight(stageRect, selectedTarget.getBoundingClientRect()) : null,
    animate,
  )
  rightHighlightAnimation = moveHighlight(
    explanationHighlightRef.value,
    selectedExplanation ? measuredHighlight(explanation.getBoundingClientRect(), selectedExplanation.getBoundingClientRect()) : null,
    animate,
  )
}
function observeTargets() {
  resizeObserver?.disconnect()
  if (typeof ResizeObserver === 'undefined') return
  resizeObserver = new ResizeObserver(() => scheduleMeasure())
  if (stageRef.value) resizeObserver.observe(stageRef.value)
  if (explanationRef.value) resizeObserver.observe(explanationRef.value)
  for (const part of props.parts) {
    const target = partTarget(part.key)
    if (target) resizeObserver.observe(target)
  }
}
async function prepareDiagram() {
  await nextTick()
  if (disposed) return
  if (props.interactive && (!selectedKey.value || !props.parts.some(part => part.key === selectedKey.value))) selectedKey.value = props.parts[0]?.key || ''
  observeTargets()
  scheduleMeasure()
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!disposed) scheduleMeasure()
    })
  }
}

watch(() => props.parts, prepareDiagram, { deep: true })
watch(() => props.interactive, (interactive) => {
  if (!interactive) {
    selectedKey.value = ''
    previewKey.value = ''
  }
  prepareDiagram()
})
watch(activeKey, async () => {
  if (disposed) return
  await nextTick()
  scheduleMeasure(animateNextSelection)
  animateNextSelection = true
}, { flush: 'post' })
onMounted(() => {
  disposed = false
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionListener = () => {
      prefersReducedMotion.value = reducedMotionQuery?.matches === true
      if (prefersReducedMotion.value) {
        killHighlightAnimations()
        scheduleMeasure()
      }
    }
    prefersReducedMotion.value = reducedMotionQuery.matches
    if (typeof reducedMotionQuery.addEventListener === 'function') reducedMotionQuery.addEventListener('change', reducedMotionListener)
    else reducedMotionQuery.addListener(reducedMotionListener)
  }
  void prepareDiagram()
  resizeListener = () => scheduleMeasure()
  window.addEventListener('resize', resizeListener, { passive: true })
})
onBeforeUnmount(() => {
  disposed = true
  if (previewTimer) clearTimeout(previewTimer)
  if (frame) cancelAnimationFrame(frame)
  resizeObserver?.disconnect()
  killHighlightAnimations()
  if (resizeListener && typeof window !== 'undefined') window.removeEventListener('resize', resizeListener)
  if (reducedMotionQuery && reducedMotionListener) {
    if (typeof reducedMotionQuery.removeEventListener === 'function') reducedMotionQuery.removeEventListener('change', reducedMotionListener)
    else reducedMotionQuery.removeListener(reducedMotionListener)
  }
})
</script>
