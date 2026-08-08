<template>
  <section v-if="currentProgress" id="learning-start" class="terms-flat-resume" data-home-reveal>
    <div>
      <span>回到上次看到的位置</span>
      <h2>{{ currentProgress.termTitle }}</h2>
      <p>已读 {{ currentProgress.progressPercent }}%，从保存的位置继续。</p>
    </div>
    <i><b :style="{ width: `${currentProgress.progressPercent}%` }" /></i>
    <UiButton :to="targetPath">接着查看</UiButton>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const api = useTermsApi()
const currentProgress = ref<Awaited<ReturnType<typeof api.myActivity>>['progress'][number] | null>(null)
const targetPath = computed(() => {
  if (!currentProgress.value) return '/'
  const anchor = currentProgress.value.nodeId ? `#node-${currentProgress.value.nodeId}` : ''
  return `/${currentProgress.value.termSlug}${anchor}`
})

async function loadProgress() {
  if (!api.isAuthenticated.value) {
    currentProgress.value = null
    return
  }
  try {
    const activity = await api.myActivity()
    currentProgress.value = activity.progress.find(item => item.progressPercent < 100) || null
  } catch {
    currentProgress.value = null
  }
}

watch([api.sessionReady, api.isAuthenticated], () => void loadProgress(), { immediate: true })
</script>
