<template>
  <canvas ref="canvas" class="pointer-events-none fixed inset-0 z-[10020] block h-screen w-screen" aria-hidden="true" />
</template>

<script setup lang="ts">
type ConfettiModule = typeof import('canvas-confetti')

type ConfettiInstance = ReturnType<ConfettiModule['create']>

const props = defineProps<{ trigger: number }>()
const canvas = ref<HTMLCanvasElement>()
const colors = ['#2563eb', '#60a5fa', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#facc15']
let launch: ConfettiInstance | null = null

function burst() {
  if (!launch) return
  launch.reset()

  const particleCount = window.innerWidth < 640 ? 48 : 72
  const commonOptions = {
    particleCount,
    spread: 58,
    startVelocity: 34,
    decay: 0.94,
    gravity: 0.42,
    ticks: 430,
    scalar: 0.9,
    colors,
  }

  void launch({
    ...commonOptions,
    angle: 58,
    drift: 0.08,
    origin: { x: 0, y: 0.78 },
  })
  void launch({
    ...commonOptions,
    angle: 122,
    drift: -0.08,
    origin: { x: 1, y: 0.78 },
  })
}

onMounted(async () => {
  if (!canvas.value) return
  const { default: confetti } = await import('canvas-confetti') as unknown as { default: ConfettiModule }
  if (!canvas.value) return
  launch = confetti.create(canvas.value, {
    resize: true,
    useWorker: true,
    disableForReducedMotion: true,
  })
})

watch(() => props.trigger, (value, previous) => {
  if (value > previous) nextTick(burst)
})

onBeforeUnmount(() => {
  launch?.reset()
  launch = null
})
</script>
