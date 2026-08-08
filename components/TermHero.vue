<template>
  <header class="mb-6 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] px-5 py-6 sm:px-7 sm:py-7">
    <div class="flex flex-wrap items-center gap-3">
      <h1 class="text-4xl font-black tracking-[-0.04em] sm:text-5xl">{{ term.title }}</h1>
      <UiButton size="sm" variant="secondary" :aria-label="`朗读词条 ${term.title}`" @click="speakTerm">
        <template #icon><Volume2 :size="16" aria-hidden="true" /></template>
        {{ speaking ? '正在朗读' : '朗读词条' }}
      </UiButton>
    </div>
    <p class="mt-4 max-w-3xl leading-7 text-[var(--ui-text-muted)]">{{ term.scene }}</p>
    <div class="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <UiBadge tone="info">{{ term.category }}</UiBadge>
      <span class="text-sm text-[var(--ui-text-muted)]">约 {{ term.duration }} 分钟 · 从真实需求理解</span>
    </div>
  </header>
</template>

<script setup lang="ts">
import Volume2 from 'lucide-vue-next/dist/esm/icons/volume-2.js'
import type { TermEntry } from '~/data/terms'
const props = defineProps<{ term: TermEntry }>()
const appMessage = useAppMessage()
const speaking = ref(false)

function speakTerm() {
  if (!import.meta.client || !('speechSynthesis' in window)) {
    appMessage.error('当前浏览器不支持语音播放')
    return
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(props.term.title)
  utterance.lang = 'en-US'
  utterance.rate = 0.88
  utterance.pitch = 1
  const voices = window.speechSynthesis.getVoices()
  utterance.voice = voices.find(voice => /Microsoft/i.test(voice.name) && /^en[-_]/i.test(voice.lang))
    || voices.find(voice => /^en[-_]/i.test(voice.lang))
    || null
  utterance.onstart = () => { speaking.value = true }
  utterance.onend = () => { speaking.value = false }
  utterance.onerror = () => { speaking.value = false }
  window.speechSynthesis.speak(utterance)
}

onBeforeUnmount(() => {
  if (import.meta.client) window.speechSynthesis?.cancel()
})

</script>
