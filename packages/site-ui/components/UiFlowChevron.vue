<template>
  <span class="ui-flow-chevron" aria-hidden="true">
    <ChevronRight
      v-for="index in count"
      :key="index"
      :style="{ animationDelay: `${(index - 1) * delay}ms` }"
    />
  </span>
</template>

<script setup>
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'

defineProps({
  count: { type: Number, default: 3 },
  delay: { type: Number, default: 180 },
})
</script>
