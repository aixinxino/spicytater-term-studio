<template>
  <article class="form-subject" :class="[`kind-${controlKind}`, `phase-${phase}`, { 'is-anatomy': anatomy }]" :data-source-scenario-id="item.sourceScenarioId" :data-usage-role="item.usageRole || ''" :data-contract-control-kind="contractControlKind" :data-contract-value-kind="contractValueSemantic?.kind || ''" :data-contract-state="contractState" :data-contract-effect-count="contractEffectCount">
    <header class="subject-head" data-anatomy-part="label" :data-layout-target="`${item.id}-header`" :class="outlineFor('label')">
      <span class="subject-heading">
        <small v-if="item.eyebrow">{{ item.eyebrow }}</small>
        <strong>{{ item.title }}</strong>
      </span>
      <component :is="configuredDemoIcon(headerIcon)" aria-hidden="true" />
    </header>

    <div class="control-zone" data-anatomy-part="control" :data-layout-target="`${item.id}-control`" :class="outlineFor('control')">
      <div v-if="controlKind === 'read-only-display'" class="read-only-display" :data-layout-target="`${item.id}-display`" data-anatomy-part="value">
        <div v-for="block in item.displayBlocks || []" :key="`${block.label}-${block.value}`" class="read-only-block">
          <span>{{ block.label }}</span>
          <strong>{{ block.value }}</strong>
          <small v-if="block.detail">{{ block.detail }}</small>
        </div>
      </div>

      <div v-else-if="controlKind === 'input-number'" class="stepper-shell">
        <UiInputNumber
          v-model="numericValue"
          label="数量"
          unit="件"
          :min="1"
          :max="20"
          :step="1"
          :disabled="phase === 'processing'"
          :readonly="componentReadOnly || readOnlySurface"
          aria-label="输入数量"
        />
      </div>

      <fieldset v-else-if="controlKind === 'checkbox'" class="check-group">
        <legend class="sr-only">选择项目</legend>
        <label v-if="checkboxOptions.length > 1" class="check-select-all" :data-partial="partiallyChecked">
          <UiCheckbox
            :model-value="allChecked"
            :indeterminate="partiallyChecked"
            :disabled="phase === 'processing'"
            aria-label="全选清单"
            @update:model-value="toggleAll"
          />
          <span><strong>全选清单</strong><small>{{ checkedValues.length }} / {{ checkboxOptions.length }} 项</small></span>
        </label>
        <label v-for="option in checkboxOptions" :key="option" :class="{ 'is-checked': checkedValues.includes(option) }">
          <UiCheckbox
            :model-value="checkedValues.includes(option)"
            :disabled="phase === 'processing'"
            :aria-label="option"
            @update:model-value="toggleCheckbox(option, $event)"
          />
          <span class="checkbox-state" data-anatomy-part="value">{{ checkedValues.includes(option) ? '已选' : '未选' }}</span>
          <span data-anatomy-part="action">{{ option }}</span>
        </label>
      </fieldset>

      <UiSwitch
        v-else-if="controlKind === 'switch'"
        v-model="toggleValue"
        :disabled="phase === 'processing' || componentReadOnly || readOnlySurface"
        aria-label="切换设置"
      />

      <div v-else-if="controlKind === 'slider'" class="range-shell" data-anatomy-part="control">
        <UiSlider
          v-model="rangeValue"
          :label="rangeLabel"
          :min="rangeMin"
          :max="rangeMax"
          :step="rangeStep"
          :value-suffix="rangeUnit"
          :show-value="false"
          :readonly="componentReadOnly || readOnlySurface"
          :disabled="phase === 'processing'"
          :aria-label="rangeLabel"
        />
      </div>

      <UiRate
        v-else-if="controlKind === 'rate'"
        :model-value="ratingValue"
        :readonly="anatomy || readOnlySurface"
        :disabled="phase === 'processing'"
        label="选择评分"
        part="control"
        item-part="action"
        @update:model-value="ratingValue = Number($event)"
      />

      <div v-else-if="controlKind === 'autocomplete'" class="autocomplete-shell">
        <div data-anatomy-part="control" :class="outlineFor('control')">
          <UiAutocomplete
            :id="`${item.id}-control-input`"
            v-model="queryValue"
            :options="stationOptions"
            :placeholder="item.placeholder || '输入关键词'"
            :disabled="phase === 'processing'"
            :readonly="componentReadOnly || readOnlySurface"
            aria-label="输入车站"
            @update:model-value="handleQueryInput"
            @change="selectSuggestion"
          />
        </div>
        <p data-anatomy-part="value" class="autocomplete-current" :class="outlineFor('value')" aria-live="polite">{{ queryValue ? `当前输入：${queryValue}` : '尚未选择候选项' }}</p>
        <p data-anatomy-part="feedback" class="autocomplete-empty" :class="outlineFor('feedback')" aria-live="polite">{{ queryValue ? '从候选中选定后，值会回到当前字段。' : '输入关键词后查看候选。' }}</p>
      </div>

      <div v-else-if="controlKind === 'date-picker'" class="date-picker-shell">
        <label class="date-picker-label" data-anatomy-part="label">预约日期</label>
        <UiDatePicker
          v-model="dateValue"
          label="预约日期"
          placeholder="选择日期"
          min-date="2026-08-08"
          max-date="2026-09-30"
          :disabled-dates="['2026-08-19', '2026-08-26']"
          :disabled="phase === 'processing'"
          aria-label="选择预约日期"
          data-anatomy-part="control"
          @update:model-value="handleDateValueChange"
        />
        <p class="date-current" data-anatomy-part="feedback" aria-live="polite">{{ formattedDateValue ? `已选 ${formattedDateValue}` : '尚未选择日期，打开日历后选择可预约日期。' }}</p>
      </div>
      <div v-else-if="controlKind === 'time-picker'" class="time-picker-shell">
        <UiTimePicker
          v-model="timeValue"
          label="会议时间"
          placeholder="选择时间"
          :disabled="phase === 'processing'"
          :readonly="componentReadOnly || readOnlySurface"
          data-anatomy-part="control"
        />
        <p class="time-current" data-anatomy-part="feedback" aria-live="polite">{{ timeValue ? `已选 ${timeValue}` : '尚未选择时间，打开面板后选择小时和分钟。' }}</p>
      </div>

      <label v-else-if="controlKind === 'textarea'" class="textarea-field">
        <UiTextarea
          v-model="textareaValue"
          :rows="item.rows || 4"
          :minlength="item.minLength"
          :maxlength="item.maxLength"
          :placeholder="item.placeholder || '请输入内容'"
          :disabled="phase === 'processing'"
          :readonly="componentReadOnly || readOnlySurface"
          :aria-label="item.title"
        />
      </label>

      <div v-else-if="controlKind === 'upload'" class="upload-shell">
        <label class="upload-label" data-anatomy-part="label">旅行照片</label>
        <UiUpload
          v-model="fileName"
          data-anatomy-part="control"
          placeholder="选择或拖放照片"
          button-label="选择照片"
          accept="image/jpeg,image/png"
          :status="phase === 'failure' ? 'error' : phase === 'success' ? 'success' : phase === 'processing' ? 'processing' : 'idle'"
          :progress="fileName ? uploadProgress : null"
          :status-label="fileName ? uploadFeedbackLabel : ''"
          :status-message="fileName ? uploadFileSizeLabel : '尚未选择照片，选择后才会显示预览与上传操作。'"
          :disabled="phase === 'processing'"
          :readonly="componentReadOnly || readOnlySurface"
          @change="handleFile"
        />
        <div v-if="fileName" class="upload-file-row" data-anatomy-part="value">
          <img v-if="filePreviewUrl" :src="filePreviewUrl" :alt="`${fileName} 预览`">
          <span><strong>{{ fileName }}</strong><small>{{ uploadFileSizeLabel }}</small></span>
          <UiButton variant="text" size="sm" data-anatomy-part="action" :disabled="phase === 'processing'" @click="removeFile">移除</UiButton>
        </div>
        <p v-if="!fileName" class="upload-current" data-anatomy-part="feedback">尚未选择照片，选择后才会显示预览与上传操作。</p>
      </div>

      <div v-else-if="controlKind === 'form'" class="mini-form">
        <label class="form-field">
          <span>取货人姓名 <small>必填</small></span>
          <UiInput v-model="formName" class="form-name-input" type="text" placeholder="例如：小林" autocomplete="name" :disabled="phase === 'processing'" aria-label="取货人姓名" />
          <em v-if="!formName.trim()" class="form-field-hint">填写后，店员知道把订单交给谁。</em>
        </label>
        <label class="form-field">
          <span>蛋糕口味 <small>必选</small></span>
          <UiSelect v-model="formFlavor" class="form-flavor-select" :options="formFlavorOptions" placeholder="选择口味" :disabled="phase === 'processing'" aria-label="蛋糕口味" />
          <em v-if="!formFlavor" class="form-field-hint">选择后才能计算并确认这笔预订。</em>
        </label>
      </div>

      <div v-else-if="controlKind === 'save-refresh'" class="save-refresh-shell" :data-layout-target="`${item.id}-request-sequence`">
        <label class="save-refresh-field" :for="`${item.id}-input`">
          <span>昵称</span>
          <UiInput
            :id="`${item.id}-input`"
            v-model="queryValue"
            type="text"
            :placeholder="item.placeholder || '输入昵称'"
            :disabled="phase === 'processing'"
            autocomplete="off"
            :aria-label="item.title"
            @input="handleSaveRefreshInput"
          />
        </label>
        <div class="save-refresh-steps" aria-label="保存并重新读取步骤">
          <span :class="{ 'is-active': scenarioStage === 'saving', 'is-done': scenarioStage === 'saved' || scenarioStage === 'reading' || scenarioStage === 'success' || scenarioStage === 'failure' }">1 保存请求</span>
          <span :class="{ 'is-active': scenarioStage === 'reading', 'is-done': scenarioStage === 'success' || scenarioStage === 'failure' }">2 重新读取</span>
        </div>
        <div class="save-refresh-actions" :data-layout-target="`${item.id}-save-refresh-actions`">
          <UiButton type="button" class="save-refresh-button" :id="`${item.id}-save-action`" :data-layout-target="`${item.id}-save-action`" :disabled="phase === 'processing' || scenarioStage === 'saved' || scenarioStage === 'success'" :loading="phase === 'processing' && scenarioStage === 'saving'" @click="runSaveRequest">
            <template #icon><component :is="configuredDemoIcon('send')" aria-hidden="true" /></template>
            {{ phase === 'processing' && scenarioStage === 'saving' ? '正在保存' : scenarioStage === 'saved' ? '已保存' : '保存昵称' }}
          </UiButton>
          <UiButton type="button" variant="secondary" class="save-refresh-button save-refresh-button--secondary" :id="`${item.id}-read-action`" :data-layout-target="`${item.id}-read-action`" :class="{ 'is-retry': scenarioStage === 'failure' }" :disabled="phase === 'processing' || !['saved', 'failure', 'success'].includes(scenarioStage)" :loading="phase === 'processing' && scenarioStage === 'reading'" @click="scenarioStage === 'success' ? reset() : runReadBack()">
            <template #icon><component :is="configuredDemoIcon('rotate-ccw')" aria-hidden="true" /></template>
            {{ phase === 'processing' && scenarioStage === 'reading' ? '正在重新读取' : scenarioStage === 'failure' ? '再次读取' : scenarioStage === 'success' ? '重新演示' : '重新读取' }}
          </UiButton>
        </div>
      </div>
    </div>

    <div v-if="!readOnlySurface" class="primary-value" data-anatomy-part="value" :data-layout-target="`${item.id}-value`" :class="outlineFor('value')">
      <strong>{{ primaryValue }}</strong>
      <span>{{ item.helper || helperText }}</span>
    </div>

    <UiButton
      v-if="showAction"
      type="button"
      class="subject-action"
      :id="controlKind === 'save-refresh' ? `${item.id}-save-action` : `${item.id}-control`"
      :data-layout-target="`${item.id}-action`"
      data-anatomy-part="action"
      :class="outlineFor('action')"
      :disabled="phase === 'processing' || !ready || componentReadOnly"
      :loading="phase === 'processing'"
      @click="runAction"
    >
      <template #icon v-if="phase !== 'processing'"><component :is="configuredDemoIcon(actionIcon)" aria-hidden="true" /></template>
      {{ actionText }}
    </UiButton>

    <p v-if="!readOnlySurface && !suppressInlineFeedback" class="subject-feedback" data-anatomy-part="feedback" :data-layout-target="`${item.id}-feedback`" :class="[outlineFor('feedback'), `tone-${feedbackTone}`]" aria-live="polite">
      {{ feedbackText }}
    </p>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ConfiguredDemoFormControlItem } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = withDefaults(defineProps<{
  item: ConfiguredDemoFormControlItem
  kind?: string
  anatomy?: boolean
  componentInteractive?: boolean
  activeKey?: string
}>(), {
  kind: '',
  anatomy: false,
  componentInteractive: true,
  activeKey: '',
})
const appMessage = useAppMessage()

type Phase = 'idle' | 'processing' | 'success' | 'failure'
type ScenarioStage = 'idle' | 'saving' | 'saved' | 'reading' | 'success' | 'failure'
const phase = ref<Phase>(props.item.preset === 'success' ? 'success' : 'idle')
const numericValue = ref(Number(props.item.initialValue) || 1)
const checkedValues = ref<string[]>([])
const toggleValue = ref(false)
function initialRangeValue(item: ConfiguredDemoFormControlItem) {
  const value = Number(item.rangeInitialValue ?? item.initialValue)
  return Number.isFinite(value) ? value : 0
}
const rangeValue = ref(initialRangeValue(props.item))
const ratingValue = ref(0)
const queryValue = ref(props.item.initialValue || '')
const suggestionsOpen = ref(Boolean(props.item.initialOpen && props.item.initialValue))
const activeSuggestionIndex = ref(-1)
const dateValue = ref('')
const timeValue = ref('')
const timePickerOpen = ref(false)
const timeHour = ref('')
const timeMinute = ref('')
const fileName = ref('')
const fileSize = ref(0)
const filePreviewUrl = ref('')
const uploadProgress = ref(0)
const formName = ref('')
const formFlavor = ref('')
const textareaValue = ref('')
const failedOnce = ref(false)
const scenarioStage = ref<ScenarioStage>('idle')
const readbackValue = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let progressTimer: ReturnType<typeof setInterval> | undefined
let activeMessageId: string | undefined

const controlKind = computed(() => props.kind || props.item.kind || 'input-number')
const behaviorContract = computed(() => props.item.behaviorContract)
const readOnlySurface = computed(() => controlKind.value === 'read-only-display' || behaviorContract.value?.readOnly === true)
const componentReadOnly = computed(() => props.anatomy && props.componentInteractive === false)
const notificationMode = computed(() => props.item.notificationMode || (typeof behaviorContract.value?.notificationBehavior === 'object' && behaviorContract.value.notificationBehavior?.host === 'shared-app-message' ? 'shared-message-host' : 'inline-durable-state'))
const suppressInlineFeedback = computed(() => notificationMode.value === 'shared-message-host')
const saveRefreshMode = computed(() => controlKind.value === 'save-refresh')
const showAction = computed(() => !readOnlySurface.value && !componentReadOnly.value && !saveRefreshMode.value && props.item.actionMode !== 'none' && props.item.actionMode !== 'direct')
const contractControlKind = computed(() => behaviorContract.value?.control?.kind || controlKind.value)
const contractValueSemantic = computed(() => {
  const valueSemantic = behaviorContract.value?.control?.valueSemantic
  return valueSemantic && typeof valueSemantic === 'object' ? valueSemantic as { kind?: string } : null
})
const contractProcessingRequired = computed(() => behaviorContract.value?.processingState?.required !== false)
const contractState = computed(() => {
  const states = behaviorContract.value?.stateModel?.states || []
  return states.includes(phase.value) ? phase.value : (states[0] || phase.value)
})
const contractEffectCount = computed(() => behaviorContract.value?.observableEffects?.length || 0)
const rangeMin = computed(() => Number.isFinite(Number(props.item.rangeMin)) ? Number(props.item.rangeMin) : 0)
const rangeMax = computed(() => Math.max(rangeMin.value, Number.isFinite(Number(props.item.rangeMax)) ? Number(props.item.rangeMax) : 100))
const rangeStep = computed(() => Math.max(0.0001, Number.isFinite(Number(props.item.rangeStep)) ? Number(props.item.rangeStep) : 1))
const rangeLabel = computed(() => props.item.rangeLabel || props.item.title || '当前值')
const rangeUnit = computed(() => props.item.rangeUnit || '')
const contractResultSummary = computed(() => {
  const result = behaviorContract.value?.visibleResult
  return result && typeof result === 'object' ? result.summary : typeof result === 'string' ? result : ''
})
const resultSummary = computed(() => {
  if (controlKind.value === 'date-picker' && formattedDateValue.value) return `${formattedDateValue.value} · 预约日期可用`
  if (controlKind.value === 'time-picker' && formattedTimeValue.value) return `${formattedTimeValue.value} · 会议室可用`
  if (controlKind.value === 'upload' && fileName.value) return `${fileName.value} · 上传完成`
  if (controlKind.value === 'form' && formName.value && formFlavor.value) return contractResultSummary.value || '预订成功 · 周六 16:00 取蛋糕'
  if (saveRefreshMode.value && scenarioStage.value === 'success') return `刷新读取：${readbackValue.value || queryValue.value || props.item.successValue || '新值'}`
  if (saveRefreshMode.value && scenarioStage.value === 'failure') return `刷新读取旧值：${readbackValue.value || props.item.failureValue || '旧值'}`
  return contractResultSummary.value
})
const contractFailureEvidence = computed(() => {
  const failure = behaviorContract.value?.failureBehavior
  return failure && typeof failure === 'object' && typeof failure.visibleEvidence === 'string' ? failure.visibleEvidence : ''
})
const checkOptions = ['水壶', '雨伞', '餐垫']
const checkboxOptions = computed(() => props.item.checkboxOptions?.length ? props.item.checkboxOptions : checkOptions)
const allChecked = computed(() => checkboxOptions.value.length > 0 && checkedValues.value.length === checkboxOptions.value.length)
const partiallyChecked = computed(() => checkedValues.value.length > 0 && !allChecked.value)
const stations = computed(() => props.item.suggestions?.length ? props.item.suggestions : ['上海虹桥站', '上海站', '上饶站'])
const stationOptions = computed(() => stations.value.map(value => ({ value, label: value })))
const filteredStations = computed(() => {
  const query = queryValue.value.trim().toLocaleLowerCase()
  return query ? stations.value.filter(item => item.toLocaleLowerCase().includes(query)) : []
})
const activeSuggestionId = computed(() => activeSuggestionIndex.value >= 0 ? `${props.item.id}-suggestion-${activeSuggestionIndex.value}` : undefined)
const formattedDateValue = computed(() => formatDateLabel(dateValue.value))
const timeHours = Array.from({ length: 10 }, (_, index) => String(index + 9).padStart(2, '0'))
const timeMinutes = ['00', '15', '30', '45']
const formattedTimeValue = computed(() => timeValue.value || (timeHour.value && timeMinute.value ? `${timeHour.value}:${timeMinute.value}` : ''))
const uploadFileSizeLabel = computed(() => fileSize.value ? `${Math.max(1, Math.round(fileSize.value / 1024))} KB` : '本地预览')
const uploadFeedbackLabel = computed(() => phase.value === 'processing' ? '正在上传' : phase.value === 'success' ? '上传完成' : phase.value === 'failure' ? '上传失败，可重试' : '待上传')
const formFlavorOptions = [
  { value: '草莓奶油', label: '草莓奶油' },
  { value: '巧克力', label: '巧克力' },
  { value: '抹茶红豆', label: '抹茶红豆' },
]

function handleCheckboxChange() {
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
}

function toggleCheckbox(option: string, checked: boolean) {
  if (checked) {
    if (!checkedValues.value.includes(option)) checkedValues.value = [...checkedValues.value, option]
  } else {
    checkedValues.value = checkedValues.value.filter(value => value !== option)
  }
  handleCheckboxChange()
}

function toggleAll() {
  checkedValues.value = allChecked.value ? [] : [...checkboxOptions.value]
  handleCheckboxChange()
}

const headerIcon = computed(() => ({
  'input-number': 'hash', checkbox: 'list-checks', switch: 'toggle-right', slider: 'sliders-horizontal', rate: 'star', textarea: 'text-cursor-input',
  autocomplete: 'search', 'read-only-display': 'list-checks', 'date-picker': 'calendar-days', 'time-picker': 'clock-3', upload: 'upload-cloud', form: 'clipboard-list', 'save-refresh': 'refresh-cw',
}[controlKind.value] || 'mouse-pointer-click'))

const ready = computed(() => {
  if (controlKind.value === 'checkbox') return checkedValues.value.length > 0
  if (controlKind.value === 'rate') return ratingValue.value > 0
  if (controlKind.value === 'autocomplete') return stations.value.includes(queryValue.value.trim())
  if (controlKind.value === 'date-picker') return Boolean(dateValue.value)
  if (controlKind.value === 'time-picker') return Boolean(timeValue.value)
  if (controlKind.value === 'upload') return Boolean(fileName.value)
  if (controlKind.value === 'textarea') return textareaValue.value.trim().length >= Number(props.item.minLength || 1)
  if (controlKind.value === 'save-refresh') return Boolean(queryValue.value.trim())
  if (controlKind.value === 'form') return Boolean(formName.value.trim() && formFlavor.value)
  return true
})

const primaryValue = computed(() => {
  if (controlKind.value === 'input-number') return `${numericValue.value} 位`
  if (controlKind.value === 'checkbox') return `已选 ${checkedValues.value.length} 项`
  if (controlKind.value === 'switch') return toggleValue.value ? '已开启' : '已关闭'
  if (controlKind.value === 'slider') return `${rangeValue.value}${rangeUnit.value}`
  if (controlKind.value === 'rate') return ratingValue.value ? `${ratingValue.value} 星` : '尚未评分'
  if (controlKind.value === 'autocomplete') return queryValue.value || '尚未选择柜门'
  if (controlKind.value === 'date-picker') return formattedDateValue.value || '尚未选择日期'
  if (controlKind.value === 'time-picker') return timeValue.value || '尚未选择时间'
  if (controlKind.value === 'upload') return fileName.value || '尚未选择文件'
  if (controlKind.value === 'textarea') {
    if (phase.value === 'success') return resultSummary.value || '备注已保存'
    if (phase.value === 'failure') return props.item.failureSummary || '保存失败 · 当前输入仍保留'
    return `${textareaValue.value.length} 字 · ${textareaValue.value.split(/\r?\n/).length} 行`
  }
  if (saveRefreshMode.value) {
    if (scenarioStage.value === 'saving') return '正在保存昵称'
    if (scenarioStage.value === 'saved') return '保存已返回，等待重新读取'
    if (scenarioStage.value === 'reading') return '正在重新读取昵称'
    if (scenarioStage.value === 'success') return `刷新读取：${readbackValue.value || queryValue.value || props.item.successValue || '新值'}`
    if (scenarioStage.value === 'failure') return `刷新读取旧值：${readbackValue.value || props.item.failureValue || '旧值'}`
    return `待保存：${queryValue.value || '尚未输入'}`
  }
  if (controlKind.value === 'form') return phase.value === 'success' ? resultSummary.value : formName.value && formFlavor.value ? `${formName.value} · ${formFlavor.value}` : '预订信息未填写完整'
  return '预订信息未填写完整'
})

const helperText = computed(() => {
  if (saveRefreshMode.value) {
    if (scenarioStage.value === 'success') return '保存后的值已经重新读取，前后应当一致。'
    if (scenarioStage.value === 'failure') return '提示成功但读回旧值，输入仍保留，可以再次检查。'
    if (scenarioStage.value === 'saved') return '保存请求已返回，点击“重新读取”核对页面值。'
    return '先点击“保存昵称”，再点击“重新读取”核对页面值。'
  }
  return phase.value === 'success' ? (resultSummary.value || '结果已经保留，可以继续下一步。') : '操作真实控件后再确认结果。'
})
const actionText = computed(() => {
  if (saveRefreshMode.value && phase.value === 'processing') return scenarioStage.value === 'reading' ? '正在重新读取' : '正在保存'
  if (phase.value === 'processing') return '正在处理'
  if (phase.value === 'failure') return saveRefreshMode.value ? '再次保存并读取' : '再次尝试'
  if (phase.value === 'success') return '重新演示'
  return props.item.actionLabel || '确认操作'
})
const actionIcon = computed(() => phase.value === 'processing' ? 'refresh-cw' : phase.value === 'failure' ? 'rotate-ccw' : phase.value === 'success' ? 'check' : 'mouse-pointer-click')
const feedbackTone = computed(() => phase.value === 'success' ? 'success' : phase.value === 'failure' ? 'danger' : phase.value === 'processing' ? 'info' : 'neutral')
const feedbackText = computed(() => {
  if (phase.value === 'processing') return controlKind.value === 'form' ? '正在提交预订，姓名和口味仍然保留，请不要重复提交。' : '正在处理，当前值已经保留，请不要重复操作。'
  if (phase.value === 'failure') return contractFailureEvidence.value || (controlKind.value === 'form' ? '预订暂时没有保存成功，姓名和口味仍然保留，可以再次尝试。' : '本次操作失败，当前值仍保留，可以再次尝试。')
  if (phase.value === 'success') return `操作完成：${resultSummary.value || primaryValue.value}`
  if (!ready.value) return '先完成上面的输入或选择。'
  if (controlKind.value === 'autocomplete') return `已输入“${queryValue.value}”，点击“${props.item.actionLabel || '确认操作'}”检查候选。`
  if (controlKind.value === 'time-picker') return `已选 ${formattedTimeValue.value}，点击“${props.item.actionLabel || '确认操作'}”检查会议室。`
  if (controlKind.value === 'upload') return `已选择 ${fileName.value}，点击“${props.item.actionLabel || '确认上传'}”开始上传。`
  if (controlKind.value === 'form') return `已填写 ${formName.value} · ${formFlavor.value}，点击“${props.item.actionLabel || '提交预订'}”保存订单。`
  if (controlKind.value === 'textarea') return `已填写 ${textareaValue.value.length} 字，点击“${props.item.actionLabel || '确认操作'}”查看容量。`
  return `${props.item.title}已经有可用值，点击“${props.item.actionLabel || '确认操作'}”查看结果。`
})

function outlineFor(key: string) {
  return props.activeKey === key ? 'anatomy-outline' : ''
}

function handleFile(event: Event | File) {
  const file = event instanceof File ? event : (event.target as HTMLInputElement).files?.[0]
  if (!file) {
    removeFile()
    return
  }
  revokeFilePreview()
  fileName.value = file.name
  fileSize.value = file.size
  uploadProgress.value = 0
  if (file.type.startsWith('image/')) filePreviewUrl.value = URL.createObjectURL(file)
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
}

function revokeFilePreview() {
  if (!filePreviewUrl.value) return
  URL.revokeObjectURL(filePreviewUrl.value)
  filePreviewUrl.value = ''
}

function removeFile() {
  if (phase.value === 'processing') return
  revokeFilePreview()
  fileName.value = ''
  fileSize.value = 0
  uploadProgress.value = 0
  phase.value = 'idle'
  failedOnce.value = false
}

function handleQueryInput() {
  activeSuggestionIndex.value = -1
  suggestionsOpen.value = Boolean(queryValue.value.trim())
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
}

function handleSaveRefreshInput() {
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
  scenarioStage.value = 'idle'
  readbackValue.value = ''
}

function clearSharedMessage() {
  if (!activeMessageId) return
  appMessage.destroy(activeMessageId)
  activeMessageId = undefined
}

function showSharedMessage(type: 'loading' | 'success' | 'error', content: string) {
  if (notificationMode.value !== 'shared-message-host') return
  clearSharedMessage()
  const options = { title: props.item.eyebrow || props.item.title, closable: type !== 'loading' }
  const message = type === 'loading'
    ? appMessage.loading(content, options)
    : type === 'success'
      ? appMessage.success(content, options)
      : appMessage.error(content, options)
  activeMessageId = message.id
}

function selectSuggestion(value: string) {
  queryValue.value = value
  activeSuggestionIndex.value = -1
  suggestionsOpen.value = false
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
  if (props.item.actionMode === 'direct') runAction()
}

function handleQueryKeydown(event: KeyboardEvent) {
  if (controlKind.value !== 'autocomplete' || phase.value === 'processing') return
  if (event.key === 'ArrowDown' && filteredStations.value.length) {
    event.preventDefault()
    suggestionsOpen.value = true
    activeSuggestionIndex.value = (activeSuggestionIndex.value + 1) % filteredStations.value.length
  } else if (event.key === 'ArrowUp' && filteredStations.value.length) {
    event.preventDefault()
    suggestionsOpen.value = true
    activeSuggestionIndex.value = activeSuggestionIndex.value <= 0 ? filteredStations.value.length - 1 : activeSuggestionIndex.value - 1
  } else if (event.key === 'Enter' && activeSuggestionIndex.value >= 0) {
    event.preventDefault()
    const selectedSuggestion = filteredStations.value[activeSuggestionIndex.value]
    if (selectedSuggestion) selectSuggestion(selectedSuggestion)
  } else if (event.key === 'Escape') {
    suggestionsOpen.value = false
    activeSuggestionIndex.value = -1
  }
}

function formatDateLabel(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return match ? `${Number(match[2])} 月 ${Number(match[3])} 日` : ''
}

function normalizeDateValue(value: string | undefined) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? value as string : ''
}

function handleDateValueChange(value: string) {
  dateValue.value = value
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
}

function syncTimeParts(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  const hour = match?.[1]
  const minute = match?.[2]
  if (!hour || !minute || !timeHours.includes(hour) || !timeMinutes.includes(minute)) return
  timeHour.value = hour
  timeMinute.value = minute
}

function normalizeTimeValue(value: string | undefined) {
  return /^(?:0[9]|1[0-8]):(?:00|15|30|45)$/.test(value || '') ? value as string : ''
}

function selectTimePart(part: 'hour' | 'minute', value: string) {
  if (phase.value === 'processing') return
  if (part === 'hour') timeHour.value = value
  else timeMinute.value = value
  timeValue.value = timeHour.value && timeMinute.value ? `${timeHour.value}:${timeMinute.value}` : ''
  if (phase.value === 'failure' || phase.value === 'success') phase.value = 'idle'
}

function confirmTimeSelection() {
  if (!timeValue.value || phase.value === 'processing') return
  timePickerOpen.value = false
}

function runSaveRequest() {
  if (phase.value === 'processing' || !ready.value) return
  phase.value = 'processing'
  scenarioStage.value = 'saving'
  readbackValue.value = ''
  clearSharedMessage()
  showSharedMessage('loading', '正在保存昵称')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    if (phase.value !== 'processing') return
    phase.value = 'success'
    scenarioStage.value = 'saved'
    showSharedMessage('success', '保存请求已返回成功，请重新读取页面')
    timer = undefined
  }, 700)
}

function runReadBack() {
  if (phase.value === 'processing' || !['saved', 'failure'].includes(scenarioStage.value)) return
  phase.value = 'processing'
  scenarioStage.value = 'reading'
  clearSharedMessage()
  showSharedMessage('loading', '正在重新读取昵称')
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    if (props.item.outcome === 'failure' && !failedOnce.value) {
      failedOnce.value = true
      phase.value = 'failure'
      scenarioStage.value = 'failure'
      readbackValue.value = props.item.failureValue || '阿宁'
      showSharedMessage('error', `重新读取到旧昵称：${readbackValue.value}，请检查保存请求`)
    } else {
      phase.value = 'success'
      scenarioStage.value = 'success'
      readbackValue.value = queryValue.value || props.item.successValue || '林夏'
      showSharedMessage('success', `重新读取到：${readbackValue.value}`)
    }
    timer = undefined
  }, 700)
}

function runAction() {
  if (behaviorContract.value?.readOnly || componentReadOnly.value || phase.value === 'processing' || !ready.value) return
  if (phase.value === 'success') {
    clearSharedMessage()
    phase.value = 'idle'
    scenarioStage.value = 'idle'
    readbackValue.value = ''
    if (controlKind.value === 'upload') uploadProgress.value = 0
    return
  }
  if (!contractProcessingRequired.value) {
    phase.value = props.item.outcome === 'failure' && !failedOnce.value ? 'failure' : 'success'
    failedOnce.value = props.item.outcome === 'failure'
    showSharedMessage(phase.value === 'failure' ? 'error' : 'success', phase.value === 'failure' ? (contractFailureEvidence.value || '操作失败，当前值仍保留') : (resultSummary.value || primaryValue.value))
    return
  }
  phase.value = 'processing'
  showSharedMessage('loading', controlKind.value === 'textarea' ? '正在保存备注' : '正在处理当前操作')
  if (progressTimer) clearInterval(progressTimer)
  if (controlKind.value === 'upload') {
    uploadProgress.value = 64
    progressTimer = setInterval(() => {
      if (phase.value === 'processing') uploadProgress.value = Math.min(92, uploadProgress.value + 7)
    }, 120)
  }
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    if (progressTimer) clearInterval(progressTimer)
    progressTimer = undefined
    if (props.item.outcome === 'failure' && !failedOnce.value) {
      failedOnce.value = true
      phase.value = 'failure'
      showSharedMessage('error', contractFailureEvidence.value || '操作失败，当前值仍保留，可以再次尝试')
    } else {
      phase.value = 'success'
      if (controlKind.value === 'upload') uploadProgress.value = 100
      showSharedMessage('success', resultSummary.value || primaryValue.value)
    }
    timer = undefined
  }, 700)
}

function reset() {
  clearSharedMessage()
  if (timer) clearTimeout(timer)
  if (progressTimer) clearInterval(progressTimer)
  timer = undefined
  progressTimer = undefined
  phase.value = props.item.preset === 'success' ? 'success' : 'idle'
  numericValue.value = Number(props.item.initialValue) || 1
  checkedValues.value = []
  toggleValue.value = false
  rangeValue.value = initialRangeValue(props.item)
  ratingValue.value = 0
  queryValue.value = props.item.initialValue || ''
  suggestionsOpen.value = Boolean(props.item.initialOpen && props.item.initialValue)
  activeSuggestionIndex.value = -1
  dateValue.value = ''
  const initialDate = normalizeDateValue(props.item.initialValue)
  if (initialDate) {
    dateValue.value = initialDate
  }
  timeValue.value = ''
  timePickerOpen.value = false
  timeHour.value = ''
  timeMinute.value = ''
  const initialTime = normalizeTimeValue(props.item.initialValue)
  if (initialTime) {
    timeValue.value = initialTime
    syncTimeParts(initialTime)
  }
  revokeFilePreview()
  fileName.value = ''
  fileSize.value = 0
  uploadProgress.value = 0
  formName.value = ''
  formFlavor.value = ''
  textareaValue.value = props.item.initialValue || ''
  scenarioStage.value = 'idle'
  readbackValue.value = ''
  failedOnce.value = false
}

watch(() => [props.item, props.kind], reset, { deep: true })
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
  if (progressTimer) clearInterval(progressTimer)
  clearSharedMessage()
  revokeFilePreview()
})
</script>

<style scoped>
.form-subject {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--ui-border);
  border-radius: 12px;
  background: var(--ui-surface);
  box-shadow: var(--ui-shadow-sm);
}

.subject-head,
.subject-heading,
.primary-value {
  display: grid;
  gap: 4px;
}

.subject-head {
  grid-template-columns: minmax(0, 1fr) 24px;
  align-items: start;
  gap: 10px;
}

.subject-head > svg {
  width: 20px;
  height: 20px;
  color: var(--ui-action);
}

.subject-heading small {
  color: var(--ui-action);
  font-size: 11px;
  font-weight: 850;
}

.subject-heading strong {
  font-size: 16px;
  line-height: 1.35;
}

.control-zone {
  margin-top: 14px;
}

.read-only-display {
  display: grid;
  gap: 8px;
  padding: 10px;
  border: 1px solid var(--ui-border);
  border-radius: 9px;
  background: var(--ui-surface-muted);
}

.read-only-block {
  display: grid;
  grid-template-columns: minmax(64px, .42fr) minmax(0, 1fr);
  align-items: baseline;
  gap: 4px 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid color-mix(in srgb, var(--ui-border) 72%, transparent);
}

.read-only-block:last-child { padding-bottom: 0; border-bottom: 0; }
.read-only-block span,
.read-only-block small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.read-only-block strong { color: var(--ui-text); font-size: 14px; line-height: 1.35; }
.read-only-block small { grid-column: 2; }

.stepper-shell {
  /* UiInputNumber 已经负责加减按钮、输入框和单位的布局。
   * 这里不能再用三列 stepper 外壳包一层，否则子组件会被压进第一列，
   * 只剩下左侧的“减号”可见。 */
  display: block;
  min-width: 0;
}

.calendar-button {
  min-height: 44px;
  border: 0;
  background: var(--ui-surface-muted);
  color: var(--ui-action);
  font-size: 20px;
}

.stepper-shell output {
  text-align: center;
  font-size: 21px;
  font-weight: 850;
}

.check-group {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  border: 0;
}

.check-group label {
  display: flex;
  min-height: 40px;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border: 1px solid var(--ui-border);
  border-radius: 9px;
}

.check-group label.is-checked,
.check-group .check-select-all[data-partial="true"] {
  border-color: color-mix(in srgb, var(--ui-action) 42%, var(--ui-border));
  background: color-mix(in srgb, var(--ui-action-soft) 58%, var(--ui-surface));
}

.check-group .check-select-all {
  justify-content: space-between;
}

.check-group .check-select-all > span {
  display: grid;
  min-width: 0;
  gap: 2px;
}

.check-group .check-select-all small {
  color: var(--ui-text-muted);
  font-size: 10px;
  font-weight: 650;
}

.check-group .checkbox-state {
  min-width: 30px;
  color: var(--ui-text-muted);
  font-size: 10px;
  font-weight: 750;
}

.check-group label.is-checked .checkbox-state {
  color: var(--ui-action);
}

.check-group input {
  width: 18px;
  height: 18px;
  accent-color: var(--ui-action);
}

.switch-button {
  width: 58px;
  height: 34px;
  padding: 4px;
  border: 0;
  border-radius: 17px;
  background: var(--ui-border-strong);
  transition: background .18s ease;
}

.switch-button span {
  display: block;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: white;
  box-shadow: var(--ui-shadow-sm);
  transition: transform .22s cubic-bezier(.2, .8, .2, 1);
}

.switch-button[aria-checked="true"] { background: var(--ui-action); }
.switch-button[aria-checked="true"] span { transform: translateX(24px); }

.range-shell,
.native-field,
.mini-form label,
.textarea-field {
  display: grid;
  gap: 7px;
  color: var(--ui-text-muted);
  font-size: 12px;
  font-weight: 700;
}

.range-shell input { width: 100%; accent-color: var(--ui-action); }
.field-shell {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 11px;
  border: 1px solid var(--ui-border);
  border-radius: 9px;
  background: var(--ui-surface);
}

.field-shell:focus-within,
.native-field input:focus,
.mini-form input:focus {
  border-color: var(--ui-action);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 14%, transparent);
}

.field-shell svg { width: 17px; height: 17px; color: var(--ui-text-muted); }
.field-shell input { min-width: 0; height: 40px; border: 0; outline: 0; background: transparent; }

.autocomplete-shell ul {
  display: grid;
  gap: 4px;
  margin: 6px 0 0;
  padding: 6px;
  border: 1px solid var(--ui-border);
  border-radius: 9px;
  list-style: none;
}

.autocomplete-shell li button {
  width: 100%;
  min-height: 38px;
  padding: 7px 9px;
  border: 0;
  border-radius: 7px;
  text-align: left;
  background: transparent;
}

.autocomplete-shell li button:hover { background: var(--ui-action-soft); }
.autocomplete-shell > p { margin: 8px 0 0; color: var(--ui-text-muted); font-size: 12px; }

.date-picker-shell { display: grid; gap: 8px; position: relative; }
.date-picker-label { color: var(--ui-text-muted); font-size: 12px; font-weight: 800; }
.date-current { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.date-current { padding: 9px 10px; border-radius: 9px; background: var(--ui-surface-muted); }

.time-picker-shell { display: grid; gap: 8px; position: relative; }
.time-picker-label { color: var(--ui-text-muted); font-size: 12px; font-weight: 800; }
.time-trigger { display: grid; grid-template-columns: 20px minmax(0, 1fr) 17px; min-height: 44px; align-items: center; gap: 8px; width: 100%; padding: 0 11px; border: 1px solid var(--ui-border); border-radius: 9px; color: var(--ui-text); background: var(--ui-surface); text-align: left; font: inherit; font-size: 13px; font-weight: 750; }
.time-trigger:focus-visible, .time-column button:focus-visible, .time-confirm:focus-visible { outline: 3px solid color-mix(in srgb, var(--ui-action) 25%, transparent); outline-offset: 2px; }
.time-trigger:focus, .time-trigger[aria-expanded="true"] { border-color: var(--ui-action); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 14%, transparent); }
.time-trigger > svg { width: 17px; height: 17px; color: var(--ui-action); }
.time-trigger > svg:last-child { justify-self: end; color: var(--ui-text-muted); }
.time-popover { display: grid; gap: 10px; padding: 12px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface); box-shadow: var(--ui-shadow-panel); }
.time-columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.time-column { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; align-content: start; padding: 8px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); }
.time-column strong { grid-column: 1 / -1; min-height: 30px; color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.time-column button { min-height: 36px; border: 1px solid transparent; border-radius: 7px; color: var(--ui-text); background: var(--ui-surface); font: inherit; font-size: 12px; font-weight: 800; }
.time-column button:hover:not(:disabled) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.time-column button.is-selected { border-color: var(--ui-action); color: white; background: var(--ui-action); }
.time-column button:disabled { cursor: not-allowed; opacity: .58; }
.time-confirm { min-height: 40px; border: 0; border-radius: 8px; color: white; background: var(--ui-action); font: inherit; font-size: 12px; font-weight: 800; }
.time-confirm:disabled { cursor: not-allowed; opacity: .48; }
.time-disabled-note, .time-current { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.time-current { padding: 9px 10px; border-radius: 9px; background: var(--ui-surface-muted); }

.native-field input,
.mini-form input,
.textarea-field textarea {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 0 11px;
  border: 1px solid var(--ui-border);
  border-radius: 9px;
  color: var(--ui-text);
  background: var(--ui-surface);
  outline: 0;
}

.textarea-field textarea {
  min-height: 112px;
  padding: 10px 11px;
  resize: vertical;
  line-height: 1.6;
}

.save-refresh-shell { display: grid; gap: 9px; }
.save-refresh-field { display: grid; gap: 6px; color: var(--ui-text-muted); font-size: 12px; font-weight: 800; }
.save-refresh-field input { width: 100%; min-height: 44px; padding: 0 11px; border: 1px solid var(--ui-border); border-radius: 9px; color: var(--ui-text); background: var(--ui-surface); outline: 0; font: inherit; font-size: 13px; }
.save-refresh-field input:focus { border-color: var(--ui-action); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 14%, transparent); }
.save-refresh-steps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.save-refresh-steps span { min-height: 32px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--ui-border); border-radius: 8px; color: var(--ui-text-muted); background: var(--ui-surface-muted); font-size: 11px; font-weight: 800; }
.save-refresh-steps span.is-active { border-color: var(--ui-action); color: var(--ui-action); background: var(--ui-action-soft); }
.save-refresh-steps span.is-done { border-color: color-mix(in srgb, var(--ui-success) 34%, var(--ui-border)); color: var(--ui-success); background: var(--ui-success-soft); }
.save-refresh-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.save-refresh-button { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 0; border-radius: 9px; color: white; background: var(--ui-action); font: inherit; font-size: 12px; font-weight: 800; }
.save-refresh-button--secondary { color: var(--ui-action); border: 1px solid color-mix(in srgb, var(--ui-action) 30%, var(--ui-border)); background: var(--ui-surface); }
.save-refresh-button.is-retry { color: white; border-color: transparent; background: var(--ui-danger); }
.save-refresh-button:disabled { cursor: not-allowed; opacity: .52; }
.save-refresh-button svg { width: 15px; height: 15px; }

.upload-shell { display: grid; gap: 8px; }
.upload-label { color: var(--ui-text-muted); font-size: 12px; font-weight: 800; }
.upload-dropzone { position: relative; display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 78px; padding: 12px; border: 1px dashed var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); transition: border-color .16s ease, background .16s ease; }
.upload-dropzone:focus-within, .upload-dropzone.has-file { border-color: var(--ui-action); background: var(--ui-action-soft); }
.upload-dropzone > svg { width: 24px; height: 24px; color: var(--ui-action); }
.upload-copy { display: grid; min-width: 0; gap: 3px; }
.upload-copy strong { overflow-wrap: anywhere; color: var(--ui-text); font-size: 13px; }
.upload-copy span { color: var(--ui-text-muted); font-size: 11px; }
.upload-select-button { display: inline-flex; min-height: 34px; align-items: center; justify-content: center; border: 1px solid color-mix(in srgb, var(--ui-action) 30%, var(--ui-border)); border-radius: 8px; background: var(--ui-surface); padding: 0 10px; color: var(--ui-action); font-size: 11px; font-weight: 800; cursor: pointer; }
.upload-select-button[aria-disabled="true"] { cursor: not-allowed; opacity: .5; pointer-events: none; }
.upload-input { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; }
.upload-file-row { display: grid; grid-template-columns: 42px minmax(0, 1fr) auto; align-items: center; gap: 9px; min-width: 0; padding: 9px 10px; border-radius: 9px; background: var(--ui-surface-muted); }
.upload-file-row img { width: 42px; height: 42px; object-fit: cover; border-radius: 7px; background: var(--ui-border); }
.upload-file-row > span { display: grid; min-width: 0; gap: 2px; }
.upload-file-row strong { overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.upload-file-row small { color: var(--ui-text-muted); font-size: 10px; }
.upload-remove { min-height: 30px; border: 0; border-radius: 7px; background: transparent; padding: 0 7px; color: var(--ui-danger); font: inherit; font-size: 11px; font-weight: 800; }
.upload-remove:disabled { cursor: not-allowed; opacity: .45; }
.upload-progress { display: grid; gap: 5px; }
.upload-progress__header { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--ui-text-muted); font-size: 11px; font-weight: 750; }
.upload-progress__header strong { color: var(--ui-action); font-variant-numeric: tabular-nums; }
.upload-current { margin: 0; padding: 9px 10px; border-radius: 9px; background: var(--ui-surface-muted); color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.mini-form { display: grid; gap: 12px; }
.mini-form .form-field { gap: 6px; }
.mini-form .form-field > span { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; color: var(--ui-text); font-size: 12px; font-weight: 800; }
.mini-form .form-field > span small { color: var(--ui-text-muted); font-size: 10px; font-weight: 700; }
.mini-form .form-field-hint { margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.4; }
.mini-form .form-flavor-select { display: block; width: 100%; }

.primary-value {
  margin-top: 13px;
  padding: 11px 12px;
  border-radius: 9px;
  background: var(--ui-surface-muted);
}

.primary-value strong { color: var(--ui-text); font-size: 19px; line-height: 1.35; overflow-wrap: anywhere; }
.primary-value span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }

.subject-action {
  width: 100%;
  min-height: 42px;
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 9px;
  color: white;
  background: var(--ui-action);
  font-weight: 800;
}

.subject-action:disabled { cursor: not-allowed; opacity: .58; }
.subject-action svg { width: 17px; height: 17px; }
.subject-action .spinning { animation: form-spin .75s linear infinite; }
.phase-success .subject-action { background: var(--ui-success); }
.phase-failure .subject-action { background: var(--ui-danger); }

.subject-feedback {
  margin: 9px 0 0;
  padding: 9px 10px;
  border-radius: 9px;
  color: var(--ui-text-muted);
  background: var(--ui-surface-muted);
  font-size: 12px;
  line-height: 1.55;
}

.subject-feedback.tone-info { color: var(--ui-action); background: var(--ui-action-soft); }
.subject-feedback.tone-success { color: var(--ui-success); background: var(--ui-success-soft); }
.subject-feedback.tone-danger { color: var(--ui-danger); background: var(--ui-danger-soft); }
.anatomy-outline { outline: 3px solid color-mix(in srgb, var(--ui-action) 35%, transparent); outline-offset: 3px; }

@keyframes form-spin { to { transform: rotate(360deg); } }

@media (max-width: 390px) {
  .form-subject { padding: 13px; }
}

@media (prefers-reduced-motion: reduce) {
  .form-subject * { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
</style>
