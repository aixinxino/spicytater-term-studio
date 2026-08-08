<template>
  <UiSurface v-if="isAuthenticated" class="my-8" variant="soft" compact>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="font-bold">这个需求暂时没做完？稍后回来继续看</h2>
        <p class="mt-1 text-sm leading-6 text-[var(--ui-text-muted)]">主动开启后，7 天和 21 天没有继续查看时各提醒一次；再次打开词条会重新计算，读完后不再发送。</p>
      </div>
      <div class="flex shrink-0 items-center gap-3">
        <span class="text-sm font-semibold">{{ enabled ? '已开启' : '默认关闭' }}</span>
        <UiSwitch v-model="enabled" :disabled="saving" @change="save" />
      </div>
    </div>
    <p v-if="message" class="mt-3 text-xs text-[var(--ui-text-muted)]">{{ message }}</p>
  </UiSurface>
</template>

<script setup lang="ts">
const props = defineProps<{ slug: string; firstNodeId: string }>()
const api = useTermsApi()
const { isAuthenticated } = api
const enabled = ref(false)
const saving = ref(false)
const message = ref('')

async function load() {
  if (!isAuthenticated.value) return
  try {
    const activity = await api.myActivity()
    enabled.value = Boolean(activity.progress.find(item => item.termSlug === props.slug)?.reminderEnabled)
  } catch {
    enabled.value = false
  }
}
async function save(value: boolean) {
  saving.value = true
  message.value = ''
  try {
    if (value) await api.updateNotificationPreferences({ learningReminderEmailEnabled: true })
    await api.saveProgress(props.slug, props.firstNodeId, 10, value)
    enabled.value = value
    message.value = value ? '词条回看提醒已开启。' : '这个词条的回看提醒已关闭。'
  } catch (error: unknown) {
    enabled.value = !value
    message.value = termsApiErrorMessage(error, '保存提醒设置失败。')
  } finally {
    saving.value = false
  }
}
watch(isAuthenticated, () => void load(), { immediate: true })
</script>
