<script setup lang="ts">
import CircleCheck from 'lucide-vue-next/dist/esm/icons/circle-check.js'
import CircleX from 'lucide-vue-next/dist/esm/icons/circle-x.js'
import Info from 'lucide-vue-next/dist/esm/icons/info.js'
import RotateCcw from 'lucide-vue-next/dist/esm/icons/rotate-ccw.js'
import TriangleAlert from 'lucide-vue-next/dist/esm/icons/triangle-alert.js'
import X from 'lucide-vue-next/dist/esm/icons/x.js'
import SharedAppMessageHost from '../packages/site-ui/components/AppMessageHost.vue'

const icons = {
  success: CircleCheck,
  error: CircleX,
  warning: TriangleAlert,
  info: Info,
  loading: RotateCcw,
  close: X,
}
</script>

<template>
  <SharedAppMessageHost :icons="icons" />
</template>
