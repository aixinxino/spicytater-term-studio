<template>
  <component
    :is="as"
    class="ui-asset-visual"
    :class="[
      `ui-asset-visual--${glowSize}`,
      `ui-asset-visual--glow-${glowStrength}`,
      `ui-asset-visual--glow-${glowPosition}`,
    ]"
  >
    <span v-if="glow" class="ui-asset-visual__glow" aria-hidden="true"></span>
    <slot />
  </component>
</template>

<script setup>
defineOptions({ name: 'UiAssetVisual' })

defineProps({
  as: { type: String, default: 'div' },
  glow: { type: Boolean, default: true },
  glowSize: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value),
  },
  glowStrength: {
    type: String,
    default: 'normal',
    validator: (value) => ['normal', 'strong'].includes(value),
  },
  glowPosition: {
    type: String,
    default: 'center',
    validator: (value) => ['center', 'bottom'].includes(value),
  },
})
</script>

<style scoped>
.ui-asset-visual {
  position: relative;
  isolation: isolate;
}

.ui-asset-visual__glow {
  position: absolute;
  z-index: 0;
  inset: -12% -10%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at center,
    var(--ui-asset-glow-core) 0%,
    var(--ui-asset-glow-mid) 43%,
    transparent 76%
  );
  filter: blur(var(--ui-asset-glow-blur));
  pointer-events: none;
}

.ui-asset-visual--sm .ui-asset-visual__glow {
  inset: -5%;
}

.ui-asset-visual--lg .ui-asset-visual__glow {
  inset: -18% -15%;
}

.ui-asset-visual--glow-strong .ui-asset-visual__glow {
  background: radial-gradient(
    ellipse at center,
    color-mix(in srgb, var(--ui-action) 46%, transparent) 0%,
    color-mix(in srgb, var(--ui-action) 24%, transparent) 42%,
    transparent 74%
  );
  filter: blur(14px);
}

.ui-asset-visual--glow-bottom .ui-asset-visual__glow {
  inset: 34% -20% -8%;
  transform: scaleX(1.08);
}

.ui-asset-visual :deep(img),
.ui-asset-visual :deep(picture) {
  position: relative;
  z-index: 1;
}
</style>
