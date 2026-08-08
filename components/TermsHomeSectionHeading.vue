<template>
  <header class="terms-flat-section-heading">
    <div>
      <p>{{ eyebrow }}</p>
      <h2>{{ title }}</h2>
    </div>
    <span>{{ description }}</span>
    <slot />
  </header>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description: string
}>()
</script>
