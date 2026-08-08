<template>
  <section class="terms-flat-cta" data-home-reveal>
    <div class="terms-flat-cta__copy">
      <Transition name="terms-copy-fog" mode="out-in">
        <div :key="phase" class="terms-flat-cta__copy-content">
          <span>{{ phaseCopy.eyebrow }}</span>
          <h2>{{ phaseCopy.title }}</h2>
          <p>{{ phaseCopy.description }}</p>
        </div>
      </Transition>
      <div class="terms-flat-cta__actions">
        <UiButton to="/input" size="lg">看一个完整示例</UiButton>
        <UiButton to="/catalog" size="lg" variant="secondary">打开完整目录</UiButton>
      </div>
    </div>

    <div class="terms-prompt-demo" :data-phase="phase">
      <header>
        <span><i></i><i></i><i></i></span>
        <strong>和 AI 说清楚</strong>
        <em>{{ phaseCopy.status }}</em>
      </header>
      <div class="terms-prompt-demo__conversation">
        <div class="terms-prompt-demo__assistant">
          <span>AI</span>
          <p>{{ phaseCopy.assistant }}</p>
        </div>
        <div class="terms-prompt-demo__composer">
          <div class="terms-prompt-demo__input">
            <p>{{ displayedText }}<i v-if="showCaret"></i></p>
            <span>{{ phaseCopy.hint }}</span>
          </div>
          <button type="button" tabindex="-1" aria-hidden="true">
            <span v-if="phase !== 'sent'">↑</span>
            <b v-else>✓</b>
          </button>
        </div>
        <Transition name="terms-prompt-response">
          <div v-if="phase === 'sent'" class="terms-prompt-demo__result">
            <span>AI</span>
            <p>明白。我会保留现有结构，只调整信息层级与密度，并分别检查桌面端和手机端是否溢出。</p>
          </div>
        </Transition>
      </div>
      <footer>
        <span v-for="step in steps" :key="step.key" :class="{ active: step.active }">
          <i></i>{{ step.label }}
        </span>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
type DemoPhase = 'rough' | 'delete' | 'rewrite' | 'sent'
const roughText = '这里感觉不太对，帮我弄得高级一点。'
const refinedText = '保留现有结构，提高标题层级和内容密度；桌面端和手机端都不能横向溢出。'
const phase = ref<DemoPhase>('rough')
const displayedText = ref('')
const showCaret = computed(() => phase.value !== 'sent')
let runID = 0

const phaseCopy = computed(() => ({
  rough: {
    eyebrow: '先看见模糊，再把它说清楚',
    title: '一句需求，差别可以很大。',
    description: '动画会先输入一句常见的模糊要求，再删除重写。你能直接看到怎样补齐目标、边界和验收标准。',
    status: '正在输入模糊要求',
    assistant: '你希望我具体改变什么？',
    hint: '缺少范围和完成标准',
  },
  delete: {
    eyebrow: '发现 AI 无法判断，就及时重写',
    title: '删掉“感觉”，补上标准。',
    description: '不是把提示词写得更长，而是让每句话都能帮助 AI 做决定。',
    status: '正在删除无效描述',
    assistant: '“高级一点”有很多种理解，我还不能准确执行。',
    hint: '正在重新组织需求',
  },
  rewrite: {
    eyebrow: '把结果、范围和验收方式补完整',
    title: '让 AI 知道什么才算完成。',
    description: '说清保留什么、改变什么，以及最后怎样检查，返工会少很多。',
    status: '正在补齐执行信息',
    assistant: '很好，请继续补充你不希望改变的部分。',
    hint: '目标 · 边界 · 验收',
  },
  sent: {
    eyebrow: '这一次，AI 可以直接开始执行',
    title: '说清楚，比说得多更重要。',
    description: '你不需要先成为程序员，只需要把真实意图转成 AI 可以判断和验收的要求。',
    status: '需求已经说清楚',
    assistant: '信息完整，我可以按这个范围开始修改。',
    hint: '已包含目标、边界与验收',
  },
})[phase.value])

const steps = computed(() => [
  { key: 'rough', label: '模糊描述', active: phase.value === 'rough' },
  { key: 'delete', label: '删除重写', active: phase.value === 'delete' },
  { key: 'rewrite', label: '补齐信息', active: phase.value === 'rewrite' },
  { key: 'sent', label: '可以执行', active: phase.value === 'sent' },
])

function wait(milliseconds: number) {
  return new Promise(resolve => window.setTimeout(resolve, milliseconds))
}

async function typeText(text: string, delay: number, id: number) {
  for (const character of text) {
    if (id !== runID) return
    displayedText.value += character
    await wait(delay)
  }
}

async function deleteText(delay: number, id: number) {
  while (displayedText.value && id === runID) {
    displayedText.value = displayedText.value.slice(0, -1)
    await wait(delay)
  }
}

async function play() {
  const id = ++runID
  while (id === runID) {
    phase.value = 'rough'
    displayedText.value = ''
    await typeText(roughText, 95, id)
    await wait(2200)
    phase.value = 'delete'
    await deleteText(55, id)
    await wait(900)
    phase.value = 'rewrite'
    await typeText(refinedText, 65, id)
    await wait(1500)
    phase.value = 'sent'
    await wait(5000)
  }
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    phase.value = 'sent'
    displayedText.value = refinedText
    return
  }
  void play()
})

onBeforeUnmount(() => {
  runID += 1
})
</script>
