<template>
  <div class="configured-usage-grid">
    <article v-for="item in items" :key="item.id" class="configured-usage-card" :class="{ 'is-avoid': item.judgment === 'avoid' }">
      <header>
        <span>{{ item.judgment === 'avoid' ? '不建议这样用' : '使用场景' }}</span>
        <strong>{{ item.title }}</strong>
      </header>
      <p class="configured-usage-card__summary">{{ item.summary }}</p>
      <div v-if="item.preview" class="configured-usage-card__preview" :class="`is-${item.preview.kind}`">
        <div
          v-if="item.preview.kind === 'visual'"
          class="configured-usage-card__preview-visual"
          :data-visual-grammar="item.preview.visualGrammar"
          :style="{ '--visual-columns': String(item.preview.columns || 2) }"
        >
          <div v-if="item.preview.visualGrammar === 'metric'" class="configured-usage-card__visual-metric">
            <span>{{ item.preview.metricLabel || item.preview.title }}</span>
            <strong>{{ item.preview.metricValue || '—' }}<small v-if="item.preview.metricUnit">{{ item.preview.metricUnit }}</small></strong>
            <div v-if="item.preview.metricTrend || item.preview.metricTrendLabel">
              <b>{{ item.preview.metricTrend }}</b>
              <span>{{ item.preview.metricTrendLabel }}</span>
            </div>
          </div>
          <div v-else-if="item.preview.visualGrammar === 'table'" class="configured-usage-card__visual-table">
            <div class="configured-usage-card__visual-table-head">
              <span>{{ item.preview.visualColumns?.[0] || '内容' }}</span>
              <span>{{ item.preview.visualColumns?.[1] || '值' }}</span>
            </div>
            <div v-for="entry in item.preview.items" :key="`${item.id}-${entry.label}`">
              <span>{{ entry.label }}</span>
              <strong>{{ entry.detail }}</strong>
            </div>
          </div>
          <div
            v-else
            class="configured-usage-card__visual-track"
            :class="`is-${item.preview.visualGrammar || 'axis'}`"
          >
            <div v-for="entry in item.preview.items" :key="`${item.id}-${entry.label}`" class="configured-usage-card__visual-cell">
              <span>{{ entry.label }}</span>
              <strong>{{ entry.detail }}</strong>
            </div>
          </div>
        </div>
        <div v-else-if="item.preview.kind === 'alert'" class="configured-usage-card__preview-alert">
          <UiAlert tone="warning" :title="item.preview.title" :message="item.preview.detail || '风险、条件或错误需要留在当前内容附近。'">
            <template #icon><span>!</span></template>
            <template #action><UiButton size="sm" variant="text">{{ item.preview.buttonLabel || '查看处理建议' }}</UiButton></template>
          </UiAlert>
          <span aria-live="polite">警告不会把用户带离当前内容。</span>
        </div>
        <div v-else-if="item.preview.kind === 'list' && item.preview.items?.length" class="configured-usage-card__preview-list">
          <div v-for="entry in item.preview.items" :key="`${item.id}-${entry.label}`">
            <span>{{ entry.label }}</span>
            <strong>{{ entry.detail }}</strong>
          </div>
        </div>
        <div v-else-if="item.preview.rows?.length" class="configured-usage-card__preview-rows">
          <div v-for="row in usageRows(item)" :key="`${item.id}-${row.label}`">
            <span>{{ row.label }}</span>
            <strong>{{ row.value }}</strong>
          </div>
        </div>
        <div v-if="item.preview.kind === 'popover'" class="configured-usage-card__preview-popover">
          <UiPopover
            :show="usagePopoverValue(item)"
            placement="bottom-start"
            role="dialog"
            :aria-label="item.preview.panelTitle || item.preview.title"
            @update:show="(value: boolean) => setUsagePopoverValue(item, value)"
          >
            <template #trigger>
              <UiButton size="sm" variant="primary">
                {{ item.preview.triggerLabel || item.preview.title }}
              </UiButton>
            </template>
            <div class="configured-usage-card__popover-panel">
              <strong>{{ item.preview.panelTitle || item.preview.title }}</strong>
              <span>{{ item.preview.panelText || item.preview.detail || '补充说明贴着入口出现。' }}</span>
              <UiButton size="sm" variant="text" @click="setUsagePopoverValue(item, false)">
                {{ item.preview.closeLabel || '关闭说明' }}
              </UiButton>
            </div>
          </UiPopover>
        </div>
        <div v-if="item.preview.kind === 'confirm'" class="configured-usage-card__preview-button">
          <UiButton :variant="item.preview.buttonVariant || 'danger'" @click="setUsageDialogValue(item, true)">
            {{ item.preview.buttonLabel || '打开确认' }}
          </UiButton>
          <span aria-live="polite">{{ usageDialogConfirmed[item.id] ? item.preview.buttonResult : '点击后打开确认对话框。' }}</span>
          <UiDialog
            :show="usageDialogValue(item)"
            :title="item.preview.panelTitle || item.preview.title"
            :description="item.preview.panelText || item.preview.detail"
            @update:show="(value: boolean) => setUsageDialogValue(item, value)"
          >
            <p>{{ item.preview.panelText || item.preview.detail }}</p>
            <template #footer>
              <UiButton variant="outline" @click="setUsageDialogValue(item, false)">
                {{ item.preview.actions?.[0]?.label || '取消' }}
              </UiButton>
              <UiButton variant="danger" @click="confirmUsageDialog(item)">
                {{ item.preview.actions?.[1]?.label || '确认' }}
              </UiButton>
            </template>
          </UiDialog>
        </div>
        <div v-if="item.preview.kind === 'avatar'" class="configured-usage-card__preview-identity">
          <UiAvatar
            :fallback="item.preview.avatarFallback || '?'"
            :alt="item.preview.avatarAlt || item.preview.title"
            :status="item.preview.avatarStatus || ''"
            :size="item.preview.avatarSize || 'lg'"
          />
          <div>
            <strong>{{ item.preview.title }}</strong>
            <span>{{ item.preview.detail }}</span>
          </div>
        </div>
        <div v-if="item.preview.kind === 'badge'" class="configured-usage-card__preview-identity">
          <UiBadge
            :tone="item.preview.badgeTone || 'info'"
            :variant="item.preview.badgeVariant || 'soft'"
            :dot="item.preview.badgeDot"
            size="lg"
          >
            {{ item.preview.badgeLabel || item.preview.title }}
          </UiBadge>
          <span>{{ item.preview.detail }}</span>
        </div>
        <form v-if="item.preview.kind === 'form'" class="configured-usage-card__preview-form" @submit.prevent="submitUsageForm(item)">
          <label v-for="field in item.preview.formFields || []" :key="`${item.id}-${field.id}`">
            <span>{{ field.label }}</span>
            <UiSelect
              v-if="field.type === 'select'"
              :model-value="usageFormValue(item, field.id, field.value)"
              :options="(field.options || []).map(option => ({ value: option.id, label: option.label, disabled: option.disabled }))"
              :placeholder="field.placeholder || '请选择'"
              :aria-label="field.label"
              @update:model-value="(value: string | number) => setUsageFormValue(item, field.id, String(value))"
            />
            <UiInput
              v-else
              :model-value="usageFormValue(item, field.id, field.value)"
              :placeholder="field.placeholder || '请输入内容'"
              :aria-label="field.label"
              @update:model-value="(value: string | number) => setUsageFormValue(item, field.id, String(value))"
            />
          </label>
          <UiButton type="submit" size="sm" :disabled="!usageFormReady(item) || formSubmitted[item.id]">
            {{ formSubmitted[item.id] ? (item.preview.formSubmittedLabel || '已提交') : (item.preview.formSubmitLabel || '提交') }}
          </UiButton>
          <span aria-live="polite">{{ formSubmitted[item.id] ? (item.preview.formResult || '表单内容已提交。') : '填写字段后再提交。' }}</span>
        </form>
        <div v-else-if="item.preview.kind === 'select'" class="configured-usage-card__preview-control">
          <UiSelect
            :model-value="usageSelectValue(item)"
            :options="usageSelectOptions(item)"
            placeholder="请选择"
            :aria-label="item.preview.title"
            @update:model-value="(value: string | number) => setUsageSelectValue(item, String(value))"
          />
          <span aria-live="polite">{{ item.preview.selectResult || '选择结果会回到当前字段。' }}</span>
        </div>
        <div v-else-if="item.preview.kind === 'input-number'" class="configured-usage-card__preview-control">
          <UiInputNumber
            :model-value="usageInputNumberValue(item)"
            label="购买数量"
            :min="item.preview.inputNumberMin || 1"
            :max="item.preview.inputNumberMax || 20"
            :step="item.preview.inputNumberStep || 1"
            :unit="item.preview.inputNumberUnit || '件'"
            @update:model-value="(value: number) => setUsageInputNumberValue(item, value)"
          />
          <span aria-live="polite">可直接输入，也可以按 1 件增减。</span>
        </div>
        <div v-else-if="item.preview.kind === 'slider'" class="configured-usage-card__preview-control">
          <UiSlider
            :model-value="usageSliderValue(item)"
            :min="item.preview.sliderMin || 0"
            :max="item.preview.sliderMax || 100"
            :step="item.preview.sliderStep || 10"
            label="播放音量"
            :value-suffix="item.preview.sliderUnit || '%'"
            show-scale
            @update:model-value="(value: number) => setUsageSliderValue(item, value)"
          />
          <span aria-live="polite">当前音量：{{ usageSliderValue(item) }}{{ item.preview.sliderUnit || '%' }}</span>
        </div>
        <div v-else-if="item.preview.kind === 'switch'" class="configured-usage-card__preview-control configured-usage-card__preview-switch">
          <span><strong>{{ item.preview.title }}</strong><small>{{ usageSwitchValue(item) ? '已开启' : '已关闭' }}</small></span>
          <UiSwitch :model-value="usageSwitchValue(item)" :aria-label="item.preview.title" @update:model-value="(value: boolean) => setUsageSwitchValue(item, value)" />
        </div>
        <div v-else-if="item.preview.kind === 'autocomplete'" class="configured-usage-card__preview-control">
          <UiAutocomplete
            :model-value="usageInputValue(item)"
            :options="usageAutocompleteOptions(item)"
            :placeholder="item.preview.inputPlaceholder || '输入关键词'"
            :label="item.preview.title"
            @update:model-value="(value: string) => setUsageInputValue(item, value)"
          />
          <span>建议会紧贴输入框出现，选中后回填当前字段。</span>
        </div>
        <div v-else-if="item.preview.kind === 'time-picker'" class="configured-usage-card__preview-control">
          <UiTimePicker
            :model-value="usageTimeValue(item)"
            :label="item.preview.label || '会议时间'"
            placeholder="选择时间"
            :hours="['09', '10', '11', '14', '15', '16', '18']"
            :minutes="['00', '15', '30', '45']"
            @update:model-value="(value: string) => setUsageTimeValue(item, value)"
          />
          <span aria-live="polite">{{ usageTimeValue(item) ? `已选 ${usageTimeValue(item)}` : '先选择一个时间。' }}</span>
        </div>
        <div v-else-if="item.preview.kind === 'upload'" class="configured-usage-card__preview-control">
          <UiUpload
            :model-value="usageUploadValue(item)"
            :label="item.preview.uploadLabel || '上传文件'"
            placeholder="尚未选择文件"
            button-label="选择文件"
            :accept="item.preview.uploadAccept || 'image/jpeg,image/png'"
            @update:model-value="(value: string) => setUsageUploadValue(item, value)"
          />
          <span>只有需要把文件带入当前任务时，才使用上传入口。</span>
        </div>
        <div v-else-if="item.preview.kind === 'rate'" class="configured-usage-card__preview-control">
          <UiRate
            :model-value="usageRateValue(item)"
            :max="item.preview.rateMax || 5"
            :readonly="Boolean(item.preview.rateReadonly)"
            :label="item.preview.title"
            @update:model-value="(value: number) => setUsageRateValue(item, value)"
          />
          <span aria-live="polite">{{ item.preview.rateResult || `当前选择：${usageRateValue(item)} 星` }}</span>
        </div>
        <div v-else-if="item.preview.kind === 'date-picker'" class="configured-usage-card__preview-control">
          <UiDatePicker
            :model-value="usageDateValue(item)"
            :label="item.preview.title"
            placeholder="选择日期"
            :min-date="item.preview.dateMin"
            :max-date="item.preview.dateMax"
            :disabled-dates="item.preview.dateDisabledDates"
            :readonly="Boolean(item.preview.dateReadonly)"
            :aria-label="item.preview.title"
            @update:model-value="(value: string) => setUsageDateValue(item, value)"
          />
          <span aria-live="polite">{{ item.preview.dateResult || (usageDateValue(item) ? `已选：${usageDateValue(item)}` : '先选择一个合法日期。') }}</span>
        </div>
        <div v-else-if="item.preview.kind === 'input' || item.preview.kind === 'textarea'" class="configured-usage-card__preview-control">
          <UiTextarea
            v-if="item.preview.kind === 'textarea'"
            :model-value="usageInputValue(item)"
            :rows="2"
            :placeholder="item.preview.inputPlaceholder || '请输入内容'"
            :aria-label="item.preview.title"
             @update:model-value="(value: string | number) => setUsageInputValue(item, String(value))"
          />
          <UiInput
            v-else
            :model-value="usageInputValue(item)"
            :type="item.preview.inputType || 'text'"
            :placeholder="item.preview.inputPlaceholder || '请输入内容'"
            :aria-label="item.preview.title"
             @update:model-value="(value: string | number) => setUsageInputValue(item, String(value))"
          />
          <span aria-live="polite">输入内容由用户直接提供，不是从固定候选中选择。</span>
        </div>
        <fieldset v-if="item.preview.kind === 'radio' && item.preview.options?.length" class="configured-usage-card__preview-radio">
          <legend>{{ item.preview.title }}</legend>
          <label v-for="option in item.preview.options" :key="`${item.id}-${option.id}`">
            <UiRadio
              :name="item.preview.radioName || item.id"
              :model-value="radioValue(item)"
              :value="option.id"
              :aria-label="option.label"
              @update:model-value="setRadioValue(item, String($event))"
            />
            <span><strong>{{ option.label }}</strong><small v-if="option.detail">{{ option.detail }}</small></span>
          </label>
        </fieldset>
        <fieldset v-else-if="item.preview.kind === 'checkbox' && item.preview.options?.length" class="configured-usage-card__preview-radio configured-usage-card__preview-checkbox">
          <legend>{{ item.preview.title }}</legend>
          <label v-for="option in item.preview.options" :key="`${item.id}-${option.id}`">
            <UiCheckbox
              :name="item.preview.radioName || item.id"
              :model-value="checkboxValue(item, option.id)"
              :value="option.id"
              :aria-label="option.label"
              @update:model-value="toggleCheckbox(item, option.id)"
            />
            <span><strong>{{ option.label }}</strong><small v-if="option.detail">{{ option.detail }}</small></span>
          </label>
        </fieldset>
        <div v-if="item.preview.items?.length && !['list', 'visual'].includes(item.preview.kind)" class="configured-usage-card__preview-list">
          <div v-for="entry in item.preview.items" :key="`${item.id}-${entry.label}`">
            <strong>{{ entry.label }}</strong>
            <span v-if="entry.detail">{{ entry.detail }}</span>
          </div>
        </div>
        <div v-if="item.preview.kind === 'link'" class="configured-usage-card__preview-link">
          <UiLink
            :href="item.preview.href || `#usage-${item.id}`"
            :variant="item.preview.current ? 'current' : item.preview.external ? 'external' : 'inline'"
          >
            {{ item.preview.linkLabel || item.preview.title }}
            <template #trailing>
              <component :is="configuredDemoIcon(item.preview.external ? 'external-link' : 'arrow-right')" :size="15" aria-hidden="true" />
            </template>
          </UiLink>
          <span>{{ item.preview.external ? '打开外部文档前明确告知去向' : '点击后进入对应的页面或资源' }}</span>
        </div>
        <div v-if="item.preview.kind === 'button'" class="configured-usage-card__preview-button">
          <UiButton :variant="item.preview.buttonVariant || 'primary'" @click="activateButton(item)">
            <template #icon v-if="item.preview.buttonIcon">
              <component :is="configuredDemoIcon(item.preview.buttonIcon)" :size="15" aria-hidden="true" />
            </template>
            {{ item.preview.buttonLabel || '执行动作' }}
          </UiButton>
          <span aria-live="polite">{{ buttonActivated[item.id] ? item.preview.buttonResult : '这是主动动作，点击后才产生结果。' }}</span>
        </div>
        <div v-if="item.preview.actions?.length" class="configured-usage-card__preview-actions">
          <UiButton
            v-for="action in item.preview.actions"
            :key="`${item.id}-${action.label}`"
            tag="span"
            size="sm"
            :variant="usageActionVariant(action.variant)"
            aria-hidden="true"
          >
            {{ action.label }}
          </UiButton>
        </div>
      </div>
      <footer v-if="item.variant" class="configured-usage-card__footer">
        <span>适合变体：{{ item.variant }}</span>
      </footer>
    </article>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import type { ConfiguredDemoUsageScenario } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

defineProps<{
  items: ConfiguredDemoUsageScenario[]
}>()
const radioValues = reactive<Record<string, string>>({})
const checkboxValues = reactive<Record<string, string[]>>({})
const buttonActivated = reactive<Record<string, boolean>>({})
const formSubmitted = reactive<Record<string, boolean>>({})
const usageFormValues = reactive<Record<string, Record<string, string>>>({})
const usageSelectValues = reactive<Record<string, string>>({})
const usageInputValues = reactive<Record<string, string>>({})
const usageRateValues = reactive<Record<string, number>>({})
const usageDateValues = reactive<Record<string, string>>({})
const usageInputNumberValues = reactive<Record<string, number>>({})
const usageSliderValues = reactive<Record<string, number>>({})
const usageSwitchValues = reactive<Record<string, boolean>>({})
const usageTimeValues = reactive<Record<string, string>>({})
const usageUploadValues = reactive<Record<string, string>>({})
const usagePopoverValues = reactive<Record<string, boolean>>({})
const usageDialogValues = reactive<Record<string, boolean>>({})
const usageDialogConfirmed = reactive<Record<string, boolean>>({})
function usageRows(item: ConfiguredDemoUsageScenario) {
  return (item.preview.rows || []).map(row => Array.isArray(row)
    ? { label: row[0], value: row[1] }
    : row)
}
function radioValue(item: ConfiguredDemoUsageScenario) {
  return radioValues[item.id] ?? item.preview.initialValue ?? ''
}
function setRadioValue(item: ConfiguredDemoUsageScenario, value: string) {
  radioValues[item.id] = value
}
function checkboxValue(item: ConfiguredDemoUsageScenario, value: string) {
  return (checkboxValues[item.id] ?? item.preview.initialValues ?? []).includes(value)
}
function toggleCheckbox(item: ConfiguredDemoUsageScenario, value: string) {
  const current = [...(checkboxValues[item.id] ?? item.preview.initialValues ?? [])]
  checkboxValues[item.id] = current.includes(value) ? current.filter(itemValue => itemValue !== value) : [...current, value]
}
function activateButton(item: ConfiguredDemoUsageScenario) {
  buttonActivated[item.id] = true
}
function usageFormValue(item: ConfiguredDemoUsageScenario, fieldId: string, initialValue?: string) {
  return usageFormValues[item.id]?.[fieldId] ?? initialValue ?? ''
}
function setUsageFormValue(item: ConfiguredDemoUsageScenario, fieldId: string, value: string) {
  usageFormValues[item.id] = { ...(usageFormValues[item.id] || {}), [fieldId]: value }
  formSubmitted[item.id] = false
}
function usageFormReady(item: ConfiguredDemoUsageScenario) {
  return (item.preview.formFields || []).every(field => usageFormValue(item, field.id, field.value).trim().length > 0)
}
function submitUsageForm(item: ConfiguredDemoUsageScenario) {
  if (usageFormReady(item)) formSubmitted[item.id] = true
}
function usageSelectValue(item: ConfiguredDemoUsageScenario) {
  return usageSelectValues[item.id] ?? item.preview.initialValue ?? ''
}
function usageSelectOptions(item: ConfiguredDemoUsageScenario) {
  return (item.preview.options || []).map(option => ({ value: option.id, label: option.label, disabled: option.disabled }))
}
function setUsageSelectValue(item: ConfiguredDemoUsageScenario, value: string) {
  usageSelectValues[item.id] = value
}
function usageInputValue(item: ConfiguredDemoUsageScenario) {
  return usageInputValues[item.id] ?? item.preview.inputValue ?? ''
}
function setUsageInputValue(item: ConfiguredDemoUsageScenario, value: string) {
  usageInputValues[item.id] = value
}
function usageRateValue(item: ConfiguredDemoUsageScenario) {
  return usageRateValues[item.id] ?? (Number(item.preview.rateValue) || 0)
}
function setUsageRateValue(item: ConfiguredDemoUsageScenario, value: number) {
  if (item.preview.rateReadonly) return
  usageRateValues[item.id] = value
}
function usageInputNumberValue(item: ConfiguredDemoUsageScenario) {
  return usageInputNumberValues[item.id] ?? Number(item.preview.inputValue || 2)
}
function setUsageInputNumberValue(item: ConfiguredDemoUsageScenario, value: number) {
  usageInputNumberValues[item.id] = value
}
function usageSliderValue(item: ConfiguredDemoUsageScenario) {
  return usageSliderValues[item.id] ?? Number(item.preview.sliderValue || 30)
}
function setUsageSliderValue(item: ConfiguredDemoUsageScenario, value: number) {
  usageSliderValues[item.id] = value
}
function usageSwitchValue(item: ConfiguredDemoUsageScenario) {
  return usageSwitchValues[item.id] ?? Boolean(item.preview.switchValue)
}
function setUsageSwitchValue(item: ConfiguredDemoUsageScenario, value: boolean) {
  usageSwitchValues[item.id] = value
}
function usageAutocompleteOptions(item: ConfiguredDemoUsageScenario) {
  return (item.preview.options || []).map(option => ({ value: option.id, label: option.label, detail: option.detail }))
}
function usageTimeValue(item: ConfiguredDemoUsageScenario) {
  return usageTimeValues[item.id] ?? item.preview.timeValue ?? item.preview.inputValue ?? ''
}
function setUsageTimeValue(item: ConfiguredDemoUsageScenario, value: string) {
  usageTimeValues[item.id] = value
}
function usageUploadValue(item: ConfiguredDemoUsageScenario) {
  return usageUploadValues[item.id] ?? ''
}
function setUsageUploadValue(item: ConfiguredDemoUsageScenario, value: string) {
  usageUploadValues[item.id] = value
}
function usagePopoverValue(item: ConfiguredDemoUsageScenario) {
  return usagePopoverValues[item.id] ?? false
}
function setUsagePopoverValue(item: ConfiguredDemoUsageScenario, value: boolean) {
  usagePopoverValues[item.id] = value
}
function usageDialogValue(item: ConfiguredDemoUsageScenario) {
  return usageDialogValues[item.id] ?? false
}
function setUsageDialogValue(item: ConfiguredDemoUsageScenario, value: boolean) {
  usageDialogValues[item.id] = value
  if (value) usageDialogConfirmed[item.id] = false
}
function confirmUsageDialog(item: ConfiguredDemoUsageScenario) {
  usageDialogConfirmed[item.id] = true
  usageDialogValues[item.id] = false
}
function usageDateValue(item: ConfiguredDemoUsageScenario) {
  return usageDateValues[item.id] ?? item.preview.dateValue ?? ''
}
function setUsageDateValue(item: ConfiguredDemoUsageScenario, value: string) {
  if (item.preview.dateReadonly) return
  usageDateValues[item.id] = value
}
function usageActionVariant(variant?: string) {
  if (variant === 'danger') return 'danger'
  if (variant === 'primary') return 'primary'
  return 'secondary'
}
</script>

<style scoped>
.configured-usage-card__preview-radio { display: grid; gap: 7px; margin: 0; padding: 0; border: 0; }
.configured-usage-card__preview-radio legend { margin-bottom: 2px; color: var(--ui-text); font-size: 12px; font-weight: 700; }
.configured-usage-card__preview-radio label { display: grid; grid-template-columns: 18px minmax(0, 1fr); align-items: center; gap: 8px; min-height: 38px; padding: 6px 8px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); cursor: pointer; }
.configured-usage-card__preview-radio label:has(:checked) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.configured-usage-card__preview-radio :deep(.ui-radio),
.configured-usage-card__preview-radio :deep(.ui-checkbox) { align-self: center; }
.configured-usage-card__preview-radio label > span:last-child { display: grid; gap: 1px; min-width: 0; }
.configured-usage-card__preview-radio strong { color: var(--ui-text); font-size: 12px; }
.configured-usage-card__preview-radio small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.configured-usage-card__preview-link { display: grid; gap: 8px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 12px; }
.configured-usage-card__preview-form { display: grid; gap: 10px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 12px; }
.configured-usage-card__preview-form label { display: grid; gap: 4px; }
.configured-usage-card__preview-form label > span { color: var(--ui-text-muted); font-size: 11px; font-weight: 700; }
.configured-usage-card__preview-form > span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.configured-usage-card__preview-link > span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.configured-usage-card__preview-button { display: grid; gap: 8px; align-items: start; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 12px; }
.configured-usage-card__preview-button :deep(.ui-button) { justify-self: start; }
.configured-usage-card__preview-button > span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.configured-usage-card__preview-control { display: grid; gap: 8px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 12px; }
.configured-usage-card__preview-control > span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.configured-usage-card__preview-identity { display: flex; align-items: center; gap: 12px; min-height: 58px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 12px; }
.configured-usage-card__preview-identity > div { display: grid; gap: 3px; min-width: 0; }
.configured-usage-card__preview-identity strong { color: var(--ui-text); font-size: 12px; }
.configured-usage-card__preview-identity > span:last-child { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.configured-usage-card__preview-control :deep(.ui-rate) { justify-self: start; }
.configured-usage-card__preview-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.configured-usage-card__preview-popover { display: flex; align-items: flex-start; min-height: 58px; }
.configured-usage-card__popover-panel { display: grid; gap: 6px; min-width: 190px; max-width: 240px; padding: 12px; }
.configured-usage-card__popover-panel strong { color: var(--ui-text); font-size: 12px; }
.configured-usage-card__popover-panel span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.configured-usage-card__popover-panel :deep(.ui-button) { justify-self: start; }
</style>
