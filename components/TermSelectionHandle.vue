<template>
  <Teleport to="body">
    <UiIconButton
      v-if="open"
      ref="handle"
      class="fixed z-[11990] shadow-[var(--ui-shadow-hover)]"
      :style="{ left: `${x}px`, top: `${y}px` }"
      label="打开选中文字的操作"
      title="提问或修改"
      size="sm"
      variant="secondary"
      @pointerdown.prevent.stop
      @click="$emit('activate')"
    >
      <Plus :size="16" aria-hidden="true" />
    </UiIconButton>
  </Teleport>
</template>

<script setup lang="ts">
import Plus from 'lucide-vue-next/dist/esm/icons/plus.js'
import type { ComponentPublicInstance } from 'vue'

defineProps<{
  open: boolean
  x: number
  y: number
}>()
const emit = defineEmits<{
  activate: []
  dismiss: []
}>()
const handle = ref<ComponentPublicInstance>()

function dismissOutside(event: PointerEvent) {
  if ((handle.value?.$el as HTMLElement | undefined)?.contains(event.target as Node)) return
  emit('dismiss')
}
function dismiss() {
  emit('dismiss')
}
onMounted(() => {
  document.addEventListener('pointerdown', dismissOutside, true)
  window.addEventListener('resize', dismiss)
  window.addEventListener('scroll', dismiss, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', dismissOutside, true)
  window.removeEventListener('resize', dismiss)
  window.removeEventListener('scroll', dismiss, true)
})
</script>
