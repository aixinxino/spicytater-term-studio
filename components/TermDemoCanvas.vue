<template>
  <section class="term-demo-canvas configured-demo relative" :class="{ 'configured-demo--replayable': replayable }">
    <div class="configured-demo__chrome" aria-hidden="true">
      <span class="configured-demo__chrome-dot configured-demo__chrome-dot--close"></span>
      <span class="configured-demo__chrome-dot configured-demo__chrome-dot--minimize"></span>
      <span class="configured-demo__chrome-dot configured-demo__chrome-dot--maximize"></span>
    </div>
    <UiIconButton
      v-if="replayable"
      class="configured-demo__replay"
      data-replay-control="true"
      label="重新播放动画"
      title="重新播放动画"
      variant="ghost"
      size="sm"
      @click="emit('replay')"
    >
      <RotateCcw class="h-4 w-4" aria-hidden="true" />
    </UiIconButton>
    <div class="term-demo-canvas__stage">
      <header v-if="eyebrow || title" class="term-demo-canvas__heading">
        <span v-if="eyebrow">{{ eyebrow }}</span>
        <strong v-if="title">{{ title }}</strong>
      </header>
      <div class="term-demo-canvas__subject">
        <slot />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import RotateCcw from 'lucide-vue-next/dist/esm/icons/rotate-ccw'

defineProps<{
  eyebrow?: string
  title?: string
  replayable?: boolean
}>()
const emit = defineEmits<{
  replay: []
}>()
</script>
