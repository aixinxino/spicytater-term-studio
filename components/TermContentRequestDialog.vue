<template>
  <UiDialog
    :show="show"
    title="告诉我们还缺什么"
    description="提交的是内容需求，不是正式词条。通过审核后会进入需求池，由管理员决定是否制作。"
    :loading="submitting"
    max-width="640px"
    @update:show="emit('update:show', $event)"
  >
    <form class="term-request-form" @submit.prevent="submit">
      <fieldset class="term-request-form__type">
        <legend>我想新增</legend>
        <button
          v-for="item in typeOptions"
          :key="item.value"
          type="button"
          :class="{ active: form.type === item.value }"
          @click="form.type = item.value"
        >
          <component :is="item.icon" aria-hidden="true" />
          <span><b>{{ item.label }}</b><small>{{ item.hint }}</small></span>
        </button>
      </fieldset>

      <div v-if="form.type === 'TERM'" class="term-request-form__field">
        <span>放在哪个分类</span>
        <UiSelect
          v-model="form.categoryId"
          :options="categoryOptions"
          placeholder="选择一个已有分类"
          aria-label="放在哪个分类"
          required
        />
      </div>

      <label class="term-request-form__field">
        <span>{{ form.type === 'CATEGORY' ? '分类名称' : '词条名称' }}</span>
        <UiInput
          v-model="form.name"
          maxlength="160"
          :placeholder="form.type === 'CATEGORY' ? '例如：移动端与跨平台' : '例如：Optimistic UI'"
          required
          @blur="loadSimilar"
        />
      </label>

      <aside v-if="similar.length" class="term-request-similar">
        <strong>可能已经有人提过</strong>
        <button v-for="item in similar" :key="item.publicId" type="button" @click="supportSimilar(item.publicId)">
          <span>{{ item.name }}</span>
          <small>{{ item.supportCount }} 人催更 · 直接催更</small>
        </button>
      </aside>

      <label class="term-request-form__field">
        <span>为什么需要它</span>
        <UiTextarea
          v-model="form.reason"
          :rows="3"
          :maxlength="2000"
          placeholder="现在缺少什么信息，为什么现有内容不能解决？"
          required
        />
      </label>

      <label class="term-request-form__field">
        <span>你会在什么场景使用</span>
        <UiTextarea
          v-model="form.usageScenario"
          :rows="3"
          :maxlength="3000"
          placeholder="描述你正在做的事情，以及希望看完后能解决什么问题。"
          required
        />
      </label>

    </form>

    <template #footer>
      <UiButton variant="secondary" :disabled="submitting" @click="emit('update:show', false)">取消</UiButton>
      <UiButton :loading="submitting" @click="submit">提交内容需求</UiButton>
    </template>
  </UiDialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BookOpenText from 'lucide-vue-next/dist/esm/icons/book-open-text.js'
import FolderPlus from 'lucide-vue-next/dist/esm/icons/folder-plus.js'
import type { TermCategory } from '~/composables/useTermsApi'

const props = defineProps<{ show: boolean; categories: TermCategory[] }>()
const emit = defineEmits<{
  'update:show': [value: boolean]
  submitted: []
}>()

const api = useTermsApi()
const { goToLogin } = useSiteNavigation()
const appMessage = useAppMessage()
const submitting = ref(false)
const similar = ref<Array<{ publicId: string; name: string; supportCount: number }>>([])
const form = reactive({
  type: 'TERM' as 'CATEGORY' | 'TERM',
  categoryId: '',
  name: '',
  reason: '',
  usageScenario: '',
})
const typeOptions = [
  { value: 'TERM' as const, label: '新增词条', hint: '补充一个具体表达', icon: BookOpenText },
  { value: 'CATEGORY' as const, label: '新增分类', hint: '补充一类使用场景', icon: FolderPlus },
]
const categoryOptions = computed(() => props.categories.map(category => ({
  label: category.title,
  value: category.publicId,
})))

async function loadSimilar() {
  similar.value = []
  if (form.name.trim().length < 2) return
  try {
    similar.value = await api.findSimilarContentRequests(form.name.trim())
  } catch {
    // 相似项只是辅助信息，不阻断提交。
  }
}

async function supportSimilar(id: string) {
  if (!api.isAuthenticated.value) return goToLogin()
  try {
    await api.toggleContentRequestSupport(id)
    appMessage.success('已催更')
    emit('update:show', false)
    emit('submitted')
  } catch (error: unknown) {
    appMessage.error(termsApiErrorMessage(error, '操作失败'))
  }
}

async function submit() {
  if (!api.isAuthenticated.value) return goToLogin()
  if (!form.name.trim() || !form.reason.trim() || !form.usageScenario.trim()) {
    appMessage.error('请填写完整')
    return
  }
  if (form.type === 'TERM' && !form.categoryId) {
    appMessage.error('请选择分类')
    return
  }
  submitting.value = true
  try {
    await api.createContentRequest({
      type: form.type,
      categoryId: form.type === 'TERM' ? form.categoryId : undefined,
      name: form.name.trim(),
      reason: form.reason.trim(),
      usageScenario: form.usageScenario.trim(),
    })
    Object.assign(form, { type: 'TERM', categoryId: '', name: '', reason: '', usageScenario: '' })
    similar.value = []
    appMessage.success('已提交审核')
    emit('update:show', false)
    emit('submitted')
  } catch (error: unknown) {
    appMessage.error(termsApiErrorMessage(error, '提交失败'))
  } finally {
    submitting.value = false
  }
}
</script>
