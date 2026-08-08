<template>
  <Teleport to="body">
    <Transition name="ui-dialog">
      <div
        v-if="show"
        class="ui-dialog"
        :class="rootClass"
        :style="{ zIndex: layerZIndex }"
      >
        <section
          ref="panel"
          class="ui-dialog__panel"
          :class="panelClass"
          :style="{ maxWidth }"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          :aria-describedby="description ? descriptionId : undefined"
          tabindex="-1"
        >
          <header class="ui-dialog__header" :class="headerClass">
            <slot name="header">
              <div class="ui-dialog__heading">
                <h2 :id="titleId">{{ title }}</h2>
                <p v-if="description" :id="descriptionId">{{ description }}</p>
              </div>
            </slot>
            <button
              v-if="closable"
              type="button"
              class="ui-dialog__close"
              aria-label="关闭"
              :disabled="loading"
              @click="requestClose('button')"
            >
              <UiIcon><X /></UiIcon>
            </button>
          </header>
          <main class="ui-dialog__content" :class="contentClass">
            <slot />
          </main>
          <footer v-if="$slots.footer" class="ui-dialog__footer" :class="footerClass">
            <slot name="footer" />
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue'
import X from 'lucide-vue-next/dist/esm/icons/x.js'
import UiIcon from './UiIcon.vue'
import { useModalLayer } from './useModalLayer'

const props = defineProps({
  show: Boolean,
  title: { type: String, required: true },
  description: String,
  loading: Boolean,
  closable: { type: Boolean, default: true },
  autoFocus: { type: Boolean, default: true },
  trapFocus: { type: Boolean, default: true },
  zIndex: { type: Number, default: 10000 },
  maxWidth: { type: String, default: '720px' },
  rootClass: { type: [String, Array, Object], default: '' },
  panelClass: { type: [String, Array, Object], default: '' },
  headerClass: { type: [String, Array, Object], default: '' },
  contentClass: { type: [String, Array, Object], default: '' },
  footerClass: { type: [String, Array, Object], default: '' },
})
const emit = defineEmits(['update:show', 'close'])
const panel = ref(null)
const { titleId, descriptionId, layerZIndex, requestClose } = useModalLayer({ props, emit, panel })
</script>

<style scoped>
.ui-dialog {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom));
  background: rgba(15, 23, 42, .46);
  backdrop-filter: blur(4px);
}

.ui-dialog__panel {
  display: flex;
  width: 100%;
  max-height: min(90dvh, 900px);
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
  box-shadow: var(--ui-shadow-panel);
  color: var(--ui-text);
  outline: 0;
}

.ui-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 24px 16px;
  border-bottom: 1px solid var(--ui-border);
}

.ui-dialog__heading {
  min-width: 0;
}

.ui-dialog__heading h2 {
  margin: 0;
  font-size: 20px;
  line-height: 1.35;
}

.ui-dialog__heading p {
  margin: 6px 0 0;
  color: var(--ui-text-muted);
  font-size: 13px;
  line-height: 1.6;
}

.ui-dialog__close {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--ui-text-secondary);
  cursor: pointer;
}

.ui-dialog__close:not(:disabled):hover {
  background: var(--ui-surface-muted);
}

.ui-dialog__content {
  min-height: 0;
  padding: 20px 24px 24px;
  overflow: auto;
  overscroll-behavior: contain;
}

.ui-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px max(14px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--ui-border);
}

.ui-dialog-enter-active,
.ui-dialog-leave-active {
  transition: opacity .18s ease;
}

.ui-dialog-enter-active .ui-dialog__panel,
.ui-dialog-leave-active .ui-dialog__panel {
  transition: transform .2s cubic-bezier(.16, 1, .3, 1), opacity .18s ease;
}

.ui-dialog-enter-from,
.ui-dialog-leave-to {
  opacity: 0;
}

.ui-dialog-enter-from .ui-dialog__panel,
.ui-dialog-leave-to .ui-dialog__panel {
  opacity: 0;
  transform: translateY(10px) scale(.985);
}

@media (max-width: 640px) {
  .ui-dialog {
    align-items: end;
    padding: max(10px, env(safe-area-inset-top)) 0 0;
  }

  .ui-dialog__panel {
    max-height: calc(100dvh - max(10px, env(safe-area-inset-top)));
    border-radius: var(--ui-radius-card) var(--ui-radius-card) 0 0;
  }

  .ui-dialog__header {
    padding: 18px 18px 14px;
  }

  .ui-dialog__content {
    padding: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ui-dialog,
  .ui-dialog .ui-dialog__panel {
    transition: none;
  }
}
</style>
