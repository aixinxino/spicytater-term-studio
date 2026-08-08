<template>
  <article class="frontend-refresh-demo" data-frontend-refresh-debug>
    <div class="frontend-refresh-demo__browser-bar" aria-hidden="true">
      <span></span><span></span><span></span>
      <small>profile.example.com / 个人资料</small>
      <component :is="configuredDemoIcon('refresh-cw')" class="frontend-refresh-demo__browser-icon" aria-hidden="true" />
    </div>

    <div class="frontend-refresh-demo__body">
      <section class="frontend-refresh-demo__page" aria-label="个人资料页面">
        <header class="frontend-refresh-demo__page-head">
          <div>
            <p class="frontend-refresh-demo__eyebrow">真实故障场景</p>
            <h3>{{ title || '保存成功，但刷新后又变回旧昵称' }}</h3>
          </div>
          <span class="frontend-refresh-demo__page-mark">个人资料</span>
        </header>

        <label class="frontend-refresh-demo__field" data-frontend-refresh-input>
          <span>昵称</span>
          <input
            v-model="draftValue"
            type="text"
            autocomplete="off"
            :disabled="isBusy"
            aria-describedby="frontend-refresh-demo-help"
            @input="handleDraftInput"
          >
        </label>

        <div class="frontend-refresh-demo__server-row" aria-live="polite">
          <span>服务器当前值</span>
          <strong>{{ persistedValue }}</strong>
        </div>

        <div class="frontend-refresh-demo__actions">
          <button
            v-if="stage === 'idle'"
            type="button"
            class="frontend-refresh-demo__primary"
            :disabled="isBusy || !draftValue.trim()"
            data-frontend-refresh-save
            @click="saveDraft"
          >
            <component :is="configuredDemoIcon('send')" aria-hidden="true" />
            保存昵称
          </button>
          <button
            v-else-if="stage === 'saved' || stage === 'mismatch'"
            type="button"
            class="frontend-refresh-demo__primary"
            :disabled="isBusy"
            data-frontend-refresh-refresh
            @click="refreshPage"
          >
            <component :is="configuredDemoIcon('refresh-cw')" aria-hidden="true" />
            {{ stage === 'mismatch' ? '再次刷新读取' : '刷新页面读取' }}
          </button>
          <button
            v-else-if="stage === 'success'"
            type="button"
            class="frontend-refresh-demo__secondary"
            data-frontend-refresh-reset
            @click="reset"
          >
            <component :is="configuredDemoIcon('rotate-ccw')" aria-hidden="true" />
            重新演示
          </button>
          <button
            v-else
            type="button"
            class="frontend-refresh-demo__primary"
            disabled
          >
            <component :is="configuredDemoIcon('refresh-cw')" class="is-spinning" aria-hidden="true" />
            {{ stage === 'saving' ? '正在保存…' : '正在刷新读取…' }}
          </button>
        </div>

        <p id="frontend-refresh-demo-help" class="frontend-refresh-demo__result" :class="resultTone" aria-live="polite" data-frontend-refresh-result>
          <template v-if="stage === 'idle'">先保存昵称，再刷新页面检查读回结果。</template>
          <template v-else-if="stage === 'saving'">保存请求已发出，等待服务器返回。</template>
          <template v-else-if="stage === 'saved'">保存请求返回成功，下一步必须刷新读取。</template>
          <template v-else-if="stage === 'refreshing'">页面正在重新读取服务器值。</template>
          <template v-else-if="stage === 'mismatch'">页面读回“{{ readbackValue }}”，但输入仍是“{{ draftValue }}”。</template>
          <template v-else>刷新后读回“{{ readbackValue }}”，页面值与保存内容一致。</template>
        </p>
      </section>

      <aside class="frontend-refresh-demo__check" aria-label="刷新后的检查结果">
        <div class="frontend-refresh-demo__check-head">
          <div>
            <p class="frontend-refresh-demo__eyebrow">刷新后的页面</p>
            <h4>检查读回值，而不是只看成功提示</h4>
          </div>
          <component :is="configuredDemoIcon('search')" aria-hidden="true" />
        </div>

        <dl class="frontend-refresh-demo__evidence">
          <div>
            <dt>保存请求</dt>
            <dd :class="{ 'is-complete': ['saved', 'refreshing', 'mismatch', 'success'].includes(stage) }">
              {{ stage === 'idle' ? '尚未提交' : stage === 'saving' ? '处理中…' : '已返回成功' }}
            </dd>
          </div>
          <div>
            <dt>刷新读取</dt>
            <dd :class="{ 'is-complete': ['mismatch', 'success'].includes(stage), 'is-warning': stage === 'mismatch' }">
              {{ stage === 'idle' || stage === 'saving' ? '等待刷新' : stage === 'saved' ? '可以刷新' : stage === 'refreshing' ? '读取中…' : readbackValue }}
            </dd>
          </div>
          <div>
            <dt>页面是否拿到新值</dt>
            <dd :class="{ 'is-complete': stage === 'success', 'is-warning': stage === 'mismatch' }">
              {{ stage === 'success' ? '是，阿青' : stage === 'mismatch' ? '否，仍是阿宁' : '尚未确认' }}
            </dd>
          </div>
        </dl>

        <ol class="frontend-refresh-demo__steps">
          <li :class="{ 'is-active': stage === 'idle' || stage === 'saving' }"><span>1</span><strong>保存请求</strong></li>
          <li :class="{ 'is-active': stage === 'saved' || stage === 'refreshing' }"><span>2</span><strong>刷新页面</strong></li>
          <li :class="{ 'is-active': stage === 'mismatch' || stage === 'success' }"><span>3</span><strong>核对读回值</strong></li>
        </ol>

        <p class="frontend-refresh-demo__check-note">如果保存提示成功但刷新后回到阿宁，先检查前端是否提前显示成功，再检查保存请求和刷新后的读取结果。</p>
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
  title: '保存成功，但刷新后又变回旧昵称',
  initialDraft: '阿青',
  persistedValue: '阿宁',
})

type Stage = 'idle' | 'saving' | 'saved' | 'refreshing' | 'mismatch' | 'success'

const stage = ref<Stage>('idle')
const draftValue = ref(props.initialDraft)
const persistedValue = ref(props.persistedValue)
const readbackValue = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let activeMessageId: string | undefined
const appMessage = useAppMessage()

const isBusy = computed(() => stage.value === 'saving' || stage.value === 'refreshing')
const resultTone = computed(() => ({
  'is-warning': stage.value === 'mismatch',
  'is-success': stage.value === 'success',
}))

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
    clearMessage()
  }
}

function saveDraft() {
  if (!draftValue.value.trim() || isBusy.value) return
  clearMessage()
  stage.value = 'saving'
  showMessage('loading', '保存请求处理中')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    stage.value = 'saved'
    showMessage('success', '保存请求已返回，请刷新页面读取')
    timer = undefined
  }, 650)
}

function refreshPage() {
  if (isBusy.value || !['saved', 'mismatch'].includes(stage.value)) return
  clearMessage()
  stage.value = 'refreshing'
  showMessage('loading', '正在刷新读取昵称')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    const isRetry = Boolean(readbackValue.value)
    readbackValue.value = isRetry ? draftValue.value.trim() : persistedValue.value
    if (readbackValue.value === persistedValue.value) {
      stage.value = 'mismatch'
      showMessage('error', `刷新后仍读到旧值：${readbackValue.value}`)
    } else {
      persistedValue.value = readbackValue.value
      stage.value = 'success'
      showMessage('success', `刷新后读到新值：${readbackValue.value}`)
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
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
  clearMessage()
})
</script>

<style scoped>
.frontend-refresh-demo { width: 100%; overflow: hidden; border: 1px solid var(--ui-border); border-radius: 14px; background: linear-gradient(135deg, var(--ui-surface), color-mix(in srgb, var(--ui-action-soft) 30%, var(--ui-surface))); box-shadow: var(--ui-shadow-panel); }
.frontend-refresh-demo__browser-bar { display: flex; align-items: center; gap: 7px; min-height: 38px; padding: 0 16px; border-bottom: 1px solid var(--ui-border); background: color-mix(in srgb, var(--ui-surface-muted) 72%, var(--ui-surface)); }
.frontend-refresh-demo__browser-bar span { width: 8px; height: 8px; border-radius: 50%; background: var(--ui-border-strong); }
.frontend-refresh-demo__browser-bar span:first-child { background: #f19a83; }
.frontend-refresh-demo__browser-bar span:nth-child(2) { background: #e7be67; }
.frontend-refresh-demo__browser-bar span:nth-child(3) { background: #75bd8c; }
.frontend-refresh-demo__browser-bar small { margin-left: 12px; color: var(--ui-text-muted); font-size: 11px; font-weight: 750; }
.frontend-refresh-demo__browser-icon { width: 16px; height: 16px; margin-left: auto; color: var(--ui-action); }
.frontend-refresh-demo__body { display: grid; grid-template-columns: minmax(0, 1.06fr) minmax(320px, .94fr); gap: 20px; padding: 24px; }
.frontend-refresh-demo__page, .frontend-refresh-demo__check { min-width: 0; padding: 20px; border: 1px solid var(--ui-border); border-radius: 12px; background: color-mix(in srgb, var(--ui-surface) 94%, transparent); }
.frontend-refresh-demo__page { display: grid; align-content: start; gap: 15px; }
.frontend-refresh-demo__page-head, .frontend-refresh-demo__check-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.frontend-refresh-demo__eyebrow { margin: 0; color: var(--ui-action); font-size: 11px; font-weight: 850; letter-spacing: .04em; }
.frontend-refresh-demo h3, .frontend-refresh-demo h4 { margin: 4px 0 0; color: var(--ui-text); line-height: 1.35; }
.frontend-refresh-demo h3 { font-size: 20px; }
.frontend-refresh-demo h4 { font-size: 17px; }
.frontend-refresh-demo__page-mark { flex: 0 0 auto; padding: 5px 8px; border-radius: 7px; background: var(--ui-action-soft); color: var(--ui-action); font-size: 11px; font-weight: 800; }
.frontend-refresh-demo__field { display: grid; gap: 7px; color: var(--ui-text-secondary); font-size: 12px; font-weight: 800; }
.frontend-refresh-demo__field input { width: 100%; min-height: 46px; padding: 0 13px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface); color: var(--ui-text); font: inherit; font-size: 15px; outline: none; }
.frontend-refresh-demo__field input:focus { border-color: var(--ui-action); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 16%, transparent); }
.frontend-refresh-demo__field input:disabled { cursor: not-allowed; opacity: .68; }
.frontend-refresh-demo__server-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 11px 13px; border-radius: 9px; background: var(--ui-surface-muted); color: var(--ui-text-muted); font-size: 12px; }
.frontend-refresh-demo__server-row strong { color: var(--ui-text); font-size: 15px; }
.frontend-refresh-demo__actions { display: flex; gap: 10px; }
.frontend-refresh-demo__actions button { display: inline-flex; flex: 1; min-height: 46px; align-items: center; justify-content: center; gap: 7px; border-radius: 9px; font: inherit; font-weight: 850; cursor: pointer; }
.frontend-refresh-demo__actions svg { width: 16px; height: 16px; }
.frontend-refresh-demo__primary { border: 1px solid var(--ui-action); background: var(--ui-action); color: #fff; }
.frontend-refresh-demo__secondary { border: 1px solid var(--ui-border); background: var(--ui-surface); color: var(--ui-action); }
.frontend-refresh-demo__actions button:disabled { cursor: not-allowed; opacity: .58; }
.frontend-refresh-demo__result { min-height: 46px; margin: 0; padding: 11px 13px; border-radius: 9px; background: var(--ui-surface-muted); color: var(--ui-text-secondary); font-size: 12px; line-height: 1.55; }
.frontend-refresh-demo__result.is-warning { background: color-mix(in srgb, #f3b35d 15%, var(--ui-surface)); color: #9a5b00; }
.frontend-refresh-demo__result.is-success { background: color-mix(in srgb, #5eb879 15%, var(--ui-surface)); color: #2f7d45; }
.frontend-refresh-demo__check { display: grid; align-content: start; gap: 16px; }
.frontend-refresh-demo__check-head > svg { flex: 0 0 auto; width: 19px; height: 19px; color: var(--ui-action); }
.frontend-refresh-demo__evidence { display: grid; gap: 10px; margin: 0; }
.frontend-refresh-demo__evidence > div { display: grid; grid-template-columns: minmax(105px, .7fr) minmax(0, 1.3fr); gap: 14px; align-items: center; padding: 11px 13px; border-radius: 9px; background: var(--ui-surface-muted); }
.frontend-refresh-demo__evidence dt { color: var(--ui-text-muted); font-size: 12px; font-weight: 750; }
.frontend-refresh-demo__evidence dd { margin: 0; color: var(--ui-text); font-size: 14px; font-weight: 850; }
.frontend-refresh-demo__evidence dd.is-complete { color: #2f7d45; }
.frontend-refresh-demo__evidence dd.is-warning { color: #a15d00; }
.frontend-refresh-demo__steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 0; padding: 0; list-style: none; }
.frontend-refresh-demo__steps li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 7px; align-items: center; min-width: 0; padding: 9px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); color: var(--ui-text-muted); transition: border-color .2s ease, background .2s ease, color .2s ease; }
.frontend-refresh-demo__steps li.is-active { border-color: color-mix(in srgb, var(--ui-action) 48%, var(--ui-border)); background: var(--ui-action-soft); color: var(--ui-text); }
.frontend-refresh-demo__steps span { display: grid; width: 24px; height: 24px; place-items: center; border-radius: 50%; background: var(--ui-surface); color: var(--ui-action); font-size: 11px; font-weight: 850; }
.frontend-refresh-demo__steps strong { min-width: 0; overflow-wrap: anywhere; font-size: 11px; }
.frontend-refresh-demo__check-note { margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.6; }
.is-spinning { animation: frontend-refresh-spin 1s linear infinite; }
@keyframes frontend-refresh-spin { to { transform: rotate(360deg); } }
@media (max-width: 820px) { .frontend-refresh-demo__body { grid-template-columns: 1fr; padding: 16px; } }
@media (max-width: 480px) { .frontend-refresh-demo__body { gap: 12px; padding: 10px; } .frontend-refresh-demo__page, .frontend-refresh-demo__check { padding: 14px; } .frontend-refresh-demo__page-head { display: grid; gap: 8px; } .frontend-refresh-demo__page-mark { justify-self: start; } .frontend-refresh-demo__steps { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .frontend-refresh-demo__steps li { transition: none; } .is-spinning { animation: none; } }
</style>
