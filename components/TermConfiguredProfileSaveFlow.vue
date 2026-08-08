<template>
  <article class="frontend-flow-demo" data-frontend-flow-demo>
    <div class="frontend-flow-demo__browser-bar" aria-hidden="true">
      <span></span><span></span><span></span>
      <small>profile.example.com</small>
    </div>

    <div class="frontend-flow-demo__body">
      <section class="frontend-flow-demo__page" aria-label="个人资料页面">
        <header class="frontend-flow-demo__page-head">
          <div>
            <p class="frontend-flow-demo__eyebrow">个人资料</p>
            <h3>{{ title || '保存昵称，再重新读取确认结果' }}</h3>
          </div>
          <span class="frontend-flow-demo__page-mark">前端页面</span>
        </header>

        <label class="frontend-flow-demo__field">
          <span>昵称</span>
          <input
            v-model="draftValue"
            type="text"
            autocomplete="off"
            :disabled="isBusy"
            aria-describedby="frontend-flow-demo-help"
            @input="handleDraftInput"
          >
        </label>

        <div class="frontend-flow-demo__reference" aria-live="polite">
          <span>服务器当前已保存</span>
          <strong>{{ persistedValue }}</strong>
        </div>

        <div class="frontend-flow-demo__actions">
          <button
            v-if="stage === 'idle' || stage === 'mismatch'"
            type="button"
            class="frontend-flow-demo__primary"
            :disabled="isBusy || !draftValue.trim()"
            @click="stage === 'mismatch' ? readBack() : saveDraft()"
          >
            <component :is="configuredDemoIcon(stage === 'mismatch' ? 'rotate-ccw' : 'send')" aria-hidden="true" />
            {{ stage === 'mismatch' ? '再次读取' : '保存昵称' }}
          </button>
          <button
            v-else-if="stage === 'saved'"
            type="button"
            class="frontend-flow-demo__primary"
            :disabled="isBusy"
            @click="readBack"
          >
            <component :is="configuredDemoIcon('rotate-ccw')" aria-hidden="true" />
            重新读取
          </button>
          <button
            v-else-if="stage === 'success'"
            type="button"
            class="frontend-flow-demo__secondary"
            @click="reset"
          >
            <component :is="configuredDemoIcon('rotate-ccw')" aria-hidden="true" />
            重新演示
          </button>
          <button
            v-else
            type="button"
            class="frontend-flow-demo__primary"
            disabled
          >
            <component :is="configuredDemoIcon('refresh-cw')" class="is-spinning" aria-hidden="true" />
            {{ stage === 'saving' ? '正在保存' : '正在重新读取' }}
          </button>
        </div>

        <p id="frontend-flow-demo-help" class="frontend-flow-demo__durable-result" aria-live="polite">
          <template v-if="stage === 'idle'">先保存一次，再从页面重新读取。</template>
          <template v-else-if="stage === 'saving'">保存请求已发出，页面正在等待结果。</template>
          <template v-else-if="stage === 'saved'">保存请求已返回，下一步是重新读取。</template>
          <template v-else-if="stage === 'reading'">页面正在重新读取服务器值。</template>
          <template v-else-if="stage === 'mismatch'">重新读取到“{{ readbackValue }}”，输入仍保留“{{ draftValue }}”。</template>
          <template v-else>重新读取到“{{ readbackValue }}”，页面值与保存内容一致。</template>
        </p>
      </section>

      <aside class="frontend-flow-demo__chain" aria-label="一次保存的真实链路">
        <p class="frontend-flow-demo__eyebrow">一条真实链路</p>
        <h4>页面只负责看见过程</h4>
        <ol>
          <li :class="{ 'is-active': stage === 'idle' || stage === 'saving' }">
            <span>1</span>
            <div><strong>页面输入</strong><small>{{ draftValue || '等待昵称' }}</small></div>
          </li>
          <li :class="{ 'is-active': stage === 'saving' || stage === 'saved' }">
            <span>2</span>
            <div><strong>保存请求</strong><small>{{ saveChainLabel }}</small></div>
          </li>
          <li :class="{ 'is-active': stage === 'reading' || stage === 'mismatch' || stage === 'success' }">
            <span>3</span>
            <div><strong>重新读取</strong><small>{{ readChainLabel }}</small></div>
          </li>
        </ol>
        <p class="frontend-flow-demo__chain-note">保存成功只是请求返回；重新读取才能证明页面拿到的是真实值。</p>
      </aside>
    </div>
  </article>
</template>

<script setup lang="ts">
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = withDefaults(defineProps<{
  title?: string
  initialDraft?: string
  persistedValue?: string
}>(), {
  title: '保存昵称，再重新读取确认结果',
  initialDraft: '阿青',
  persistedValue: '阿宁',
})

type Stage = 'idle' | 'saving' | 'saved' | 'reading' | 'mismatch' | 'success'

const stage = ref<Stage>('idle')
const draftValue = ref(props.initialDraft)
const persistedValue = ref(props.persistedValue)
const readbackValue = ref('')
const readAttempt = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined
let activeMessageId: string | undefined
const appMessage = useAppMessage()

const isBusy = computed(() => stage.value === 'saving' || stage.value === 'reading')
const saveChainLabel = computed(() => {
  if (stage.value === 'saving') return '处理中…'
  if (stage.value === 'idle') return '等待点击保存'
  return '请求已返回'
})
const readChainLabel = computed(() => {
  if (stage.value === 'reading') return '处理中…'
  if (stage.value === 'mismatch') return `读回 ${readbackValue.value}`
  if (stage.value === 'success') return `读回 ${readbackValue.value}`
  return '等待重新读取'
})

function clearMessage() {
  if (!activeMessageId) return
  appMessage.destroy(activeMessageId)
  activeMessageId = undefined
}

function showMessage(type: 'loading' | 'success' | 'error', content: string) {
  clearMessage()
  const message = type === 'loading'
    ? appMessage.loading(content, { title: '前端页面' })
    : type === 'success'
      ? appMessage.success(content, { title: '前端页面' })
      : appMessage.error(content, { title: '前端页面' })
  activeMessageId = message.id
}

function handleDraftInput() {
  if (isBusy.value) return
  if (stage.value !== 'idle') {
    stage.value = 'idle'
    readbackValue.value = ''
    readAttempt.value = 0
    clearMessage()
  }
}

function saveDraft() {
  const value = draftValue.value.trim()
  if (!value || isBusy.value) return
  clearMessage()
  stage.value = 'saving'
  showMessage('loading', '保存请求处理中')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    stage.value = 'saved'
    showMessage('success', '保存请求已返回，请重新读取页面')
    timer = undefined
  }, 650)
}

function readBack() {
  if (isBusy.value || !['saved', 'mismatch'].includes(stage.value)) return
  clearMessage()
  stage.value = 'reading'
  showMessage('loading', '正在重新读取昵称')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    readAttempt.value += 1
    readbackValue.value = readAttempt.value === 1 ? persistedValue.value : draftValue.value.trim()
    if (readAttempt.value === 1) {
      stage.value = 'mismatch'
      showMessage('error', `重新读取到旧值：${readbackValue.value}`)
    } else {
      stage.value = 'success'
      showMessage('success', `重新读取到：${readbackValue.value}`)
    }
    timer = undefined
  }, 650)
}

function reset() {
  if (timer) clearTimeout(timer)
  timer = undefined
  clearMessage()
  stage.value = 'idle'
  draftValue.value = props.initialDraft
  persistedValue.value = props.persistedValue
  readbackValue.value = ''
  readAttempt.value = 0
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
  clearMessage()
})
</script>

<style scoped>
.frontend-flow-demo {
  overflow: hidden;
  width: 100%;
  border: 1px solid var(--ui-border);
  border-radius: 14px;
  background: linear-gradient(135deg, var(--ui-surface), color-mix(in srgb, var(--ui-action-soft) 30%, var(--ui-surface)));
  box-shadow: var(--ui-shadow-panel);
}

.frontend-flow-demo__browser-bar {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 16px;
  border-bottom: 1px solid var(--ui-border);
  background: color-mix(in srgb, var(--ui-surface-muted) 72%, var(--ui-surface));
}

.frontend-flow-demo__browser-bar span { width: 8px; height: 8px; border-radius: 50%; background: var(--ui-border-strong); }
.frontend-flow-demo__browser-bar span:first-child { background: #f19a83; }
.frontend-flow-demo__browser-bar span:nth-child(2) { background: #e7be67; }
.frontend-flow-demo__browser-bar span:nth-child(3) { background: #75bd8c; }
.frontend-flow-demo__browser-bar small { margin-left: 12px; color: var(--ui-text-muted); font-size: 11px; font-weight: 700; }

.frontend-flow-demo__body { display: grid; grid-template-columns: minmax(0, 1.18fr) minmax(250px, .82fr); gap: 22px; padding: 24px; }
.frontend-flow-demo__page,
.frontend-flow-demo__chain { min-width: 0; padding: 18px; border: 1px solid var(--ui-border); border-radius: 12px; background: color-mix(in srgb, var(--ui-surface) 92%, transparent); }
.frontend-flow-demo__page { display: grid; gap: 14px; align-content: start; }
.frontend-flow-demo__page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.frontend-flow-demo__eyebrow { margin: 0; color: var(--ui-action); font-size: 11px; font-weight: 850; letter-spacing: .04em; }
.frontend-flow-demo h3,
.frontend-flow-demo h4 { margin: 4px 0 0; color: var(--ui-text); line-height: 1.35; }
.frontend-flow-demo h3 { font-size: 20px; }
.frontend-flow-demo h4 { font-size: 17px; }
.frontend-flow-demo__page-mark { flex: 0 0 auto; padding: 5px 8px; border-radius: 7px; background: var(--ui-action-soft); color: var(--ui-action); font-size: 11px; font-weight: 800; }
.frontend-flow-demo__field { display: grid; gap: 7px; color: var(--ui-text-secondary); font-size: 12px; font-weight: 800; }
.frontend-flow-demo__field input { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface); color: var(--ui-text); font: inherit; font-size: 15px; outline: none; }
.frontend-flow-demo__field input:focus { border-color: var(--ui-action); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 16%, transparent); }
.frontend-flow-demo__field input:disabled { cursor: not-allowed; opacity: .68; }
.frontend-flow-demo__reference { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 9px; background: var(--ui-surface-muted); color: var(--ui-text-muted); font-size: 12px; }
.frontend-flow-demo__reference strong { color: var(--ui-text); font-size: 15px; }
.frontend-flow-demo__actions { display: flex; gap: 10px; }
.frontend-flow-demo__actions button { display: inline-flex; flex: 1; min-height: 44px; align-items: center; justify-content: center; gap: 7px; border-radius: 9px; font: inherit; font-weight: 850; cursor: pointer; }
.frontend-flow-demo__actions svg { width: 16px; height: 16px; }
.frontend-flow-demo__primary { border: 1px solid var(--ui-action); background: var(--ui-action); color: #fff; }
.frontend-flow-demo__secondary { border: 1px solid var(--ui-border); background: var(--ui-surface); color: var(--ui-action); }
.frontend-flow-demo__actions button:disabled { cursor: not-allowed; opacity: .58; }
.frontend-flow-demo__durable-result { min-height: 42px; margin: 0; padding: 10px 12px; border-radius: 9px; background: var(--ui-surface-muted); color: var(--ui-text-secondary); font-size: 12px; line-height: 1.55; }
.frontend-flow-demo__chain { display: grid; gap: 12px; align-content: start; }
.frontend-flow-demo__chain ol { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.frontend-flow-demo__chain li { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 10px; align-items: center; padding: 10px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); transition: border-color .2s ease, background .2s ease; }
.frontend-flow-demo__chain li.is-active { border-color: color-mix(in srgb, var(--ui-action) 42%, var(--ui-border)); background: var(--ui-action-soft); }
.frontend-flow-demo__chain li > span { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 50%; background: var(--ui-surface); color: var(--ui-action); font-size: 12px; font-weight: 850; }
.frontend-flow-demo__chain li div { display: grid; gap: 2px; min-width: 0; }
.frontend-flow-demo__chain li strong { color: var(--ui-text); font-size: 13px; }
.frontend-flow-demo__chain li small { overflow-wrap: anywhere; color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.frontend-flow-demo__chain-note { margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.55; }
.is-spinning { animation: frontend-flow-spin 1s linear infinite; }
@keyframes frontend-flow-spin { to { transform: rotate(360deg); } }

@media (max-width: 720px) {
  .frontend-flow-demo__body { grid-template-columns: 1fr; padding: 16px; }
}

@media (max-width: 390px) {
  .frontend-flow-demo__body { gap: 14px; padding: 10px; }
  .frontend-flow-demo__page,
  .frontend-flow-demo__chain { padding: 14px; }
  .frontend-flow-demo__page-head { display: grid; gap: 8px; }
  .frontend-flow-demo__page-mark { justify-self: start; }
}

@media (prefers-reduced-motion: reduce) {
  .frontend-flow-demo__chain li { transition: none; }
  .is-spinning { animation: none; }
}
</style>
