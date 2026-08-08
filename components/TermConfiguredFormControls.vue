<template>
  <div class="form-control-grid" :class="[`is-${presentation}`, `has-${items.length}-items`]">
    <TermFormControlSubject
      v-for="item in items"
      :key="item.id"
      :item="item"
      :kind="item.kind || variant"
    />
  </div>
</template>

<script setup lang="ts">
import type { ConfiguredDemoFormControlItem } from '~/types/term-configured-demo'

withDefaults(defineProps<{
  items: ConfiguredDemoFormControlItem[]
  variant?: string
  presentation?: string
}>(), {
  variant: '',
  presentation: 'types',
})
</script>

<style scoped>
.form-control-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.form-control-grid.has-2-items,
.form-control-grid.has-4-items {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-control-grid.has-1-items {
  grid-template-columns: minmax(0, 1fr);
}

.form-control-grid.has-1-items > .form-subject {
  width: 100%;
}

@media (max-width: 720px) {
  .form-control-grid,
  .form-control-grid.has-2-items,
  .form-control-grid.has-4-items {
    grid-template-columns: 1fr;
  }
}
</style>
