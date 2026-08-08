<script setup>
import UiIcon from './UiIcon.vue'
import UiIconButton from './UiIconButton.vue'
import {
  appMessageState,
  pauseAppMessage,
  removeAppMessage,
  resumeAppMessage,
} from '../appMessage.js'

const props = defineProps({
  icons: { type: Object, required: true },
})

const messageMeta = {
  success: { label: '操作成功', icon: props.icons.success },
  error: { label: '操作失败', icon: props.icons.error },
  warning: { label: '请注意', icon: props.icons.warning },
  info: { label: '提示', icon: props.icons.info },
  loading: { label: '处理中', icon: props.icons.loading },
}
</script>

<template>
  <Teleport to="body">
    <TransitionGroup
      name="app-message"
      tag="div"
      class="app-message-host"
      aria-label="系统消息"
      aria-live="polite"
      aria-relevant="additions text"
    >
      <article
        v-for="item in appMessageState.items"
        :key="item.id"
        class="app-message-card"
        :class="[`is-${item.type}`, { 'is-paused': item.paused, 'has-duration': Boolean(item.duration) }]"
        :role="item.type === 'error' ? 'alert' : 'status'"
        @mouseenter="pauseAppMessage(item.id)"
        @mouseleave="resumeAppMessage(item.id)"
        @focusin="pauseAppMessage(item.id)"
        @focusout="resumeAppMessage(item.id)"
      >
        <span class="app-message-card__icon" aria-hidden="true">
          <UiIcon><component :is="messageMeta[item.type].icon" /></UiIcon>
        </span>
        <span class="app-message-card__body">
          <strong>{{ item.title || messageMeta[item.type].label }}</strong>
          <span>{{ item.content }}</span>
        </span>
        <UiIconButton
          v-if="item.closable"
          class="app-message-card__close"
          label="关闭消息"
          @click="removeAppMessage(item.id)"
        >
          <UiIcon><component :is="icons.close" /></UiIcon>
        </UiIconButton>
        <span
          v-if="item.duration"
          class="app-message-card__progress"
          :style="{ '--app-message-duration': `${item.duration}ms` }"
          aria-hidden="true"
        />
      </article>
    </TransitionGroup>
  </Teleport>
</template>

<style scoped>
.app-message-host {
  position: fixed;
  z-index: 15000;
  top: max(16px, env(safe-area-inset-top));
  right: 20px;
  display: grid;
  width: min(360px, calc(100vw - 32px));
  gap: 10px;
  pointer-events: none;
}

.app-message-card {
  --message-accent: var(--ui-action);
  position: relative;
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr);
  align-items: center;
  min-height: 86px;
  padding: 15px 42px 19px 15px;
  overflow: hidden;
  color: var(--ui-text);
  background: var(--ui-surface-raised);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border: 1px solid color-mix(in srgb, var(--message-accent) 18%, var(--ui-border));
  border-radius: 10px;
  box-shadow: var(--ui-shadow-panel);
  pointer-events: auto;
}

.app-message-card.has-duration::after {
  position: absolute;
  right: 16px;
  bottom: 9px;
  left: 16px;
  height: 4px;
  background: color-mix(in srgb, var(--message-accent) 17%, transparent);
  border-radius: 999px;
  content: '';
}

.app-message-card.is-success { --message-accent: var(--ui-success); }
.app-message-card.is-error { --message-accent: var(--ui-danger); }
.app-message-card.is-warning { --message-accent: var(--ui-warning); }
.app-message-card.is-loading { --message-accent: var(--ui-action); }

.app-message-card__icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  color: var(--message-accent);
  font-size: 24px;
  background: transparent;
  border: 0;
  border-radius: 0;
}

.is-loading .app-message-card__icon :deep(svg) {
  animation: app-message-spin .9s linear infinite;
}

.app-message-card__body {
  display: grid;
  min-width: 0;
  align-content: center;
  gap: 5px;
  padding-left: 11px;
}

.app-message-card__body strong {
  color: var(--ui-text);
  font-size: 16px;
  font-weight: 750;
  letter-spacing: -.02em;
  line-height: 1.15;
}

.app-message-card__body > span {
  overflow-wrap: anywhere;
  color: var(--ui-text-secondary);
  font-size: 13px;
  line-height: 1.4;
}

.app-message-card__close {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  width: 30px;
  height: 30px;
  padding: 0;
  place-items: center;
  color: var(--ui-text-muted);
  font: inherit;
  font-size: 21px;
  background: transparent;
  border: 0;
  border-radius: 11px;
  cursor: pointer;
  transition: color .18s ease, background .18s ease;
}

.app-message-card__close:hover,
.app-message-card__close:focus-visible {
  color: var(--ui-text);
  background: transparent;
  outline: none;
}

.app-message-card__close:focus-visible {
  box-shadow: 0 0 0 3px var(--ui-focus-ring);
}

.app-message-card__progress {
  position: absolute;
  z-index: 1;
  right: 16px;
  bottom: 9px;
  left: 16px;
  height: 4px;
  background: var(--message-accent);
  border-radius: 999px;
  transform-origin: left;
  animation: app-message-progress var(--app-message-duration) linear forwards;
}

.app-message-card.is-paused .app-message-card__progress {
  animation-play-state: paused;
}

.app-message-enter-active,
.app-message-leave-active,
.app-message-move {
  transition: opacity .22s ease, transform .22s ease;
}

.app-message-enter-from,
.app-message-leave-to {
  opacity: 0;
  transform: translate3d(28px, -4px, 0) scale(.98);
}

.app-message-leave-active {
  position: absolute;
  width: 100%;
}

@keyframes app-message-progress {
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
}

@keyframes app-message-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 767px) {
  .app-message-host {
    top: calc(env(safe-area-inset-top) + 10px);
    right: 12px;
    left: 12px;
    width: auto;
    gap: 9px;
  }

  .app-message-card {
    min-height: 62px;
    grid-template-columns: 34px minmax(0, 1fr);
    padding: 10px 38px 14px 10px;
    border-radius: 12px;
    opacity: 1;
  }

  .app-message-enter-from {
    opacity: 1;
  }

  .app-message-card__icon {
    width: 34px;
    height: 34px;
    font-size: 20px;
  }

  .app-message-card__body {
    gap: 3px;
    padding-left: 8px;
  }

  .app-message-card__body strong {
    font-size: 14px;
  }

  .app-message-card__body > span {
    font-size: 12px;
    line-height: 1.4;
  }

  .app-message-card__close {
    top: 8px;
    right: 8px;
    width: 28px;
    height: 28px;
    font-size: 19px;
  }

  .app-message-card.has-duration::after,
  .app-message-card__progress {
    right: 12px;
    bottom: 6px;
    left: 12px;
    height: 3px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-message-enter-active,
  .app-message-leave-active,
  .app-message-move,
  .app-message-card__close {
    transition: none;
  }
}
</style>
