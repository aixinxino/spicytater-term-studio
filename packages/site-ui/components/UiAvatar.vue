<template>
  <span class="ui-avatar" :class="[`ui-avatar--${size}`, { 'has-status': status }]" role="img" :aria-label="alt">
    <img v-if="src && !imageFailed" :src="src" :alt="alt" @error="imageFailed = true" />
    <span v-else aria-hidden="true">{{ fallback }}</span>
    <span v-if="status" class="ui-avatar__status" :class="`ui-avatar__status--${status}`" aria-hidden="true"></span>
  </span>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '用户头像' },
  fallback: { type: String, default: '?' },
  size: { type: String, default: 'md', validator: value => ['sm', 'md', 'lg', 'xl'].includes(value) },
  status: { type: String, default: '', validator: value => ['', 'online', 'busy', 'offline'].includes(value) },
})

const imageFailed = ref(false)
watch(() => props.src, () => { imageFailed.value = false })
</script>

<style scoped>
.ui-avatar {
  --avatar-size: 40px;
  position: relative;
  display: inline-grid;
  width: var(--avatar-size);
  height: var(--avatar-size);
  flex: 0 0 auto;
  place-items: center;
  overflow: visible;
  border: 1px solid color-mix(in srgb, var(--ui-action) 25%, var(--ui-border));
  border-radius: 50%;
  background: linear-gradient(145deg, var(--ui-action-soft), var(--ui-surface-muted));
  color: var(--ui-action);
  font-family: var(--font-sans);
  font-size: calc(var(--avatar-size) * .32);
  font-weight: 850;
  line-height: 1;
}
.ui-avatar img { width: 100%; height: 100%; border-radius: inherit; object-fit: cover; }
.ui-avatar--sm { --avatar-size: 28px; }
.ui-avatar--md { --avatar-size: 40px; }
.ui-avatar--lg { --avatar-size: 56px; }
.ui-avatar--xl { --avatar-size: 72px; }
.ui-avatar__status { position: absolute; right: -1px; bottom: -1px; width: calc(var(--avatar-size) * .25); height: calc(var(--avatar-size) * .25); border: 2px solid var(--ui-surface); border-radius: 50%; background: var(--ui-text-muted); }
.ui-avatar__status--online { background: var(--ui-success); }
.ui-avatar__status--busy { background: var(--ui-warning); }
.ui-avatar__status--offline { background: var(--ui-text-muted); }
</style>
