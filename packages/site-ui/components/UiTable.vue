<template>
  <div v-bind="$attrs" class="ui-table" :class="containerClass">
    <table
      v-bind="tableAttrs"
      class="ui-table__table"
      :class="tableClass"
    >
      <caption v-if="caption" class="ui-table__caption">{{ caption }}</caption>
      <slot />
    </table>
  </div>
</template>

<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  caption: { type: String, default: '' },
  containerClass: { type: [String, Array, Object], default: '' },
  tableClass: { type: [String, Array, Object], default: '' },
  tableAttrs: { type: Object, default: () => ({}) },
})
</script>

<style scoped>
.ui-table { min-width: 0; max-width: 100%; overflow-x: auto; }
.ui-table__table { width: 100%; min-width: 0; border-collapse: separate; border-spacing: 0; color: var(--ui-text); font: inherit; }
.ui-table__caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; }
</style>
