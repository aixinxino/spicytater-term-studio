<template>
  <div data-term-context-ignore>
    <UiDialog
      :show="mode === 'MAJOR' || mode === 'CHILD'"
      :title="additionTitle"
      :description="additionDescription"
      max-width="760px"
      @update:show="closeAddition"
    >
      <TermStructureComposer
        v-if="mode === 'MAJOR' || mode === 'CHILD'"
        :term-slug="termSlug"
        :base-version="baseVersion"
        :mode="mode"
        :anchor-node-id="section.nodeId"
        :anchor-title="section.title"
        @cancel="mode = undefined"
        @created="handleCreated"
      />
    </UiDialog>
    <UiDialog
      :show="mode === 'MOVE'"
      :title="`调整「${section.title}」的位置`"
      description="调整会作为结构建议提交，社区通过后才会更新正文顺序。"
      max-width="720px"
      @update:show="closeStructureDialog"
    >
      <TermMoveComposer
        v-if="mode === 'MOVE'"
        :term-slug="termSlug"
        :base-version="baseVersion"
        :section="section"
        :sections="sections"
        @cancel="mode = undefined"
        @created="handleCreated"
      />
    </UiDialog>
    <UiDialog
      :show="mode === 'ARCHIVE'"
      :title="`建议归档「${section.title}」`"
      description="正文不会立即删除，需要达到正常社区门槛后才会生效。"
      max-width="680px"
      @update:show="closeStructureDialog"
    >
      <p class="mt-2 text-xs leading-5 text-[var(--ui-text-muted)]">正文不会立即删除；需要正常社区门槛通过，低流量不会自动通过。大章节归档时，其小章节会一起归档。</p>
      <TermProposalSubmitRow
        v-model="archiveReason"
        class="mt-3"
        label="为什么不再保留？"
        :error="archiveMessage"
        placeholder="说明内容重复、已经过时或会误导的具体原因"
        submit-label="提交归档建议"
        :disabled="archiveReason.trim().length < 6"
        :loading="archiving"
        @submit="submitArchive"
      >
        <template #before-submit>
          <UiButton variant="secondary" @click="mode = undefined">取消</UiButton>
        </template>
      </TermProposalSubmitRow>
    </UiDialog>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TermSection } from '~/data/terms'

const props = defineProps<{
  termSlug: string
  baseVersion: number
  section: TermSection
  sections: TermSection[]
  mode?: 'MAJOR' | 'CHILD' | 'MOVE' | 'ARCHIVE'
}>()
const emit = defineEmits<{
  created: [publicId: string]
  'update:mode': [mode: 'MAJOR' | 'CHILD' | 'MOVE' | 'ARCHIVE' | undefined]
}>()
const {
  message: archiveMessage,
  submitting: archiving,
  submitProposal,
} = useTermProposalSubmission(() => props.termSlug)
const mode = computed({
  get: () => props.mode,
  set: value => emit('update:mode', value),
})
const archiveReason = ref('')
const additionTitle = computed(() => mode.value === 'CHILD' ? '新增小章节' : '新增大章节')
const additionDescription = computed(() => mode.value === 'CHILD'
  ? `新内容会放在「${props.section.title}」下面，提交后先进入社区投票，不会立即改动正文。`
  : `新内容会放在「${props.section.title}」后面，提交后先进入社区投票，不会立即改动正文。`)
function handleCreated(publicId: string) {
  mode.value = undefined
  emit('created', publicId)
}
function closeAddition(show: boolean) {
  if (!show) mode.value = undefined
}
function closeStructureDialog(show: boolean) {
  if (!show) mode.value = undefined
}
async function submitArchive() {
  if (archiveReason.value.trim().length < 6) return
  const result = await submitProposal({
    baseVersion: props.baseVersion,
    reason: archiveReason.value.trim(),
    units: [{ operation: 'ARCHIVE', nodeId: props.section.nodeId }],
  }, '提交失败，请稍后重试。')
  if (result) handleCreated(result.publicId)
}
</script>
