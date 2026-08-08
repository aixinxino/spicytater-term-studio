<template>
  <div class="configured-variants-grid">
    <article v-for="variant in variants" :key="variant.id" class="configured-variant-card">
      <header class="configured-variant-card__header">
        <div class="configured-variant-card__heading">
          <span v-if="variant.eyebrow">{{ variant.eyebrow }}</span>
          <strong>{{ variant.title }}</strong>
        </div>
        <span class="configured-variant-card__type">{{ variant.componentType }}</span>
      </header>
        <div v-if="isAlertVariant(variant)" class="configured-variant-alert-stage">
          <UiAlert :tone="statusTone(variant)" :title="variant.title" :message="variant.panelText || variant.semanticPurpose" :dismissible="variant.presentation === 'closable'">
            <template #icon><component :is="configuredDemoIcon(statusIcon(variant))" :size="15" aria-hidden="true" /></template>
            <template #action v-if="variant.label"><UiButton size="sm" variant="text">{{ variant.label }}</UiButton></template>
          </UiAlert>
        </div>
        <div
          v-else
          class="configured-variant-card__preview"
        :class="[previewClass(variant), { 'is-status': isStatusVariant(variant), 'is-static': variant.interactive !== true }]"
        :inert="variant.interactive !== true"
      >
        <div
          v-if="isAvatarVariant(variant)"
          class="configured-variant-avatar"
        >
          <UiAvatar
            :src="variant.src || ''"
            :alt="variant.alt || `${variant.label || variant.title}的头像`"
            :fallback="avatarFallbackFor(variant)"
            :status="avatarStatusFor(variant)"
            :size="variant.size || 'lg'"
          />
        </div>
        <div
          v-else-if="isStatusVariant(variant)"
          class="configured-variant-status-wrap"
        >
          <UiBadge :tone="statusTone(variant)" variant="soft" size="lg" role="status">
            <template #icon>
              <component
                :is="configuredDemoIcon(statusIcon(variant))"
                :size="16"
                :class="{ 'is-spinning': variant.loading }"
                aria-hidden="true"
              />
            </template>
            {{ variant.label || variant.title }}
          </UiBadge>
        </div>
        <UiBadge
          v-else-if="isBadgeVariant(variant)"
          :tone="statusTone(variant)"
          variant="soft"
          size="lg"
        >
          <template #icon>
            <component
              :is="configuredDemoIcon(statusIcon(variant))"
              :size="16"
              :class="{ 'is-spinning': variant.loading }"
              aria-hidden="true"
            />
          </template>
          {{ variant.label || variant.title }}
        </UiBadge>
        <UiDescriptions
          v-else-if="isDescriptionsVariant(variant)"
          :items="descriptionsItemsFor(variant)"
          :layout="descriptionsLayoutFor(variant)"
          :density="descriptionsDensityFor(variant)"
          :aria-label="`${variant.componentType} ${variant.title}`"
        />
        <UiStatistic
          v-else-if="isStatisticVariant(variant)"
          :label="statisticLabelFor(variant)"
          :value="statisticValueFor(variant)"
          :unit="variant.metricUnit || '项'"
          :trend="variant.trend || ''"
          :trend-label="variant.trendLabel || ''"
          :helper="variant.helper || ''"
          :variant="statisticPresentationFor(variant)"
          aria-label="Statistic 静态变体"
        />
        <UiTabs
          v-else-if="isTabsVariant(variant)"
          :items="tabsItemsFor(variant)"
          :model-value="tabsValueFor(variant)"
          :scrollable="variant.presentation === 'scrollable'"
          :compact="variant.presentation === 'compact'"
          :disabled="Boolean(variant.disabled)"
          :aria-label="`${variant.componentType} ${variant.title}`"
          @update:model-value="(value: string) => updateTabsValue(variant, value)"
        />
        <div v-else-if="isCardVariant(variant)" class="configured-variant-card-demo" :class="`is-${variant.presentation || 'summary'}`">
          <strong>{{ variant.label || variant.title }}</strong>
          <span v-for="item in variant.items || []" :key="`${variant.id}-${item.key || item.label}`">{{ item.label }} · {{ item.value }}</span>
        </div>
        <ul v-else-if="isListVariant(variant)" class="configured-variant-list-demo" :class="`is-${variant.presentation || 'plain'}`">
          <li v-for="item in variant.items || []" :key="`${variant.id}-${item.key || item.label}`">
            <strong>{{ item.label }}</strong><span>{{ item.value }}</span>
          </li>
        </ul>
        <UiTable v-else-if="isTableVariant(variant)" class="configured-variant-table-demo">
          <thead><tr><th>项目</th><th>状态</th></tr></thead>
          <tbody><tr v-for="item in variant.items || []" :key="`${variant.id}-${item.key || item.label}`"><td>{{ item.label }}</td><td>{{ item.value }}</td></tr></tbody>
        </UiTable>
        <span v-else-if="isTagVariant(variant)" class="configured-variant-tag-demo" :class="`is-${variant.presentation || 'category'}`">{{ variant.label || variant.title }}</span>
        <fieldset v-else-if="isRadioVariant(variant)" class="configured-variant-radio-demo">
          <legend>{{ variant.title }}</legend>
          <label v-for="option in variant.options || []" :key="`${variant.id}-${option.id}`">
            <UiRadio :name="variant.id" :model-value="variant.selected ? variant.options?.[0]?.id : ''" :value="option.id" :disabled="Boolean(variant.disabled)" :aria-label="option.label" />
            <span><strong>{{ option.label }}</strong><small v-if="option.detail">{{ option.detail }}</small></span>
          </label>
        </fieldset>
        <UiSurface
          v-else-if="isSurfaceVariant(variant)"
          variant="soft"
          compact
          class="configured-variant-surface"
        >
          <strong>{{ variant.label || variant.title }}</strong>
          <span>{{ variant.semanticPurpose }}</span>
        </UiSurface>
        <UiAutocomplete
          v-else-if="isAutocompleteVariant(variant)"
          :model-value="variant.label || ''"
          :options="variant.options || autocompleteOptions(variant)"
          placeholder="输入关键词"
          :empty-text="variant.emptyText || '没有相关候选'"
          :preview-open="variant.previewOpen === true"
          readonly
          :aria-label="`${variant.componentType} 静态变体`"
        />
        <UiInputNumber
          v-else-if="isInputNumberVariant(variant)"
          :model-value="inputNumberValueFor(variant)"
          :min="Number.isFinite(variant.min) ? variant.min : 1"
          :max="Number.isFinite(variant.max) ? variant.max : 20"
          :step="Number.isFinite(variant.step) ? variant.step : 1"
          :unit="variant.unit || ''"
          :readonly="variant.readonly === true || variant.interactive !== true"
          :disabled="Boolean(variant.disabled)"
          :aria-label="`${variant.componentType} ${variant.interactive === true ? '可编辑' : '静态'}变体`"
          @update:model-value="(value: number) => updateInputNumberValue(variant, value)"
        />
        <UiTimePicker
          v-else-if="isTimePickerVariant(variant)"
          :model-value="timeValueFor(variant)"
          :placeholder="variant.label || '选择时间'"
          :readonly="!variant.disabled"
          :disabled="Boolean(variant.disabled)"
          :aria-label="`${variant.componentType} 静态变体`"
        />
        <UiUpload
          v-else-if="isUploadVariant(variant)"
          :model-value="variant.inputValue || (variant.selected ? variant.label || '' : '')"
          :placeholder="variant.placeholder || '尚未选择文件'"
          :button-label="variant.selected ? '更换照片' : variant.tone === 'danger' ? '重试上传' : '选择照片'"
          accept="image/jpeg,image/png"
          :status="uploadStatusFor(variant)"
          :status-message="variant.invalidMessage || ''"
          readonly
          :aria-label="`${variant.componentType} 静态变体`"
        />
        <UiRate
          v-else-if="isRateVariant(variant)"
          :model-value="rateValueFor(variant)"
          :max="variant.max || 5"
          :readonly="true"
          :disabled="Boolean(variant.disabled)"
          :label="`${variant.componentType} ${variant.title}`"
        />
        <UiCheckbox
          v-else-if="isCheckboxVariant(variant)"
          :model-value="Boolean(variant.selected)"
          :indeterminate="Boolean(variant.indeterminate)"
          :disabled="Boolean(variant.disabled)"
          readonly
          aria-label="静态 Checkbox 变体"
        />
        <UiSlider
          v-else-if="isSliderVariant(variant)"
          :model-value="sliderValueFor(variant)"
          :min="sliderMinFor(variant)"
          :max="sliderMaxFor(variant)"
          :step="sliderStepFor(variant)"
          :label="variant.sliderLabel || '当前值'"
          :value-suffix="variant.unit || ''"
          :readonly="variant.interactive !== true || variant.readonly === true"
          :disabled="Boolean(variant.disabled)"
          :aria-label="`${variant.componentType} ${variant.title} 静态变体`"
          @update:model-value="(value: number) => updateSliderValue(variant, value)"
        />
        <UiLink
          v-else-if="isLinkVariant(variant)"
          :href="`#variant-${variant.id}`"
          :variant="linkVariant(variant)"
          :aria-current="variant.selected ? 'page' : undefined"
          :disabled="Boolean(variant.disabled)"
        >
          {{ variant.label || variant.title }}
          <template #trailing v-if="isExternalLinkVariant(variant)">
            <component :is="configuredDemoIcon('external-link')" :size="15" aria-hidden="true" />
          </template>
        </UiLink>
        <UiDatePicker
          v-else-if="isDatePickerVariant(variant)"
          class="configured-variant-date-picker"
          :model-value="dateValueFor(variant)"
          :placeholder="variant.label || '选择日期'"
          :min-date="variant.minDate || '2026-08-08'"
          :max-date="variant.maxDate || '2026-09-30'"
          :disabled-dates="variant.disabledDates || []"
          :readonly="variant.interactive !== true"
          :disabled="Boolean(variant.disabled)"
          :label="`${variant.componentType} ${variant.title}`"
          :aria-label="variant.interactive === true ? '可交互日期选择器变体' : '静态日期选择器变体'"
          @update:model-value="(value: string) => updateDateValue(variant, value)"
        />
        <UiInput
          v-else-if="isInputVariant(variant)"
          :type="inputTypeFor(variant)"
          :model-value="inputValueFor(variant)"
          :placeholder="variant.placeholder || '请输入内容'"
          :invalid="inputInvalidFor(variant)"
          :readonly="variant.readonly === true || variant.interactive === false"
          :disabled="Boolean(variant.disabled)"
          :aria-label="`${variant.componentType} ${variant.title}`"
          @update:model-value="(value: string | number) => updateInputValue(variant, String(value))"
          @focus="autoFillInput(variant)"
        />
        <UiTextarea
          v-else-if="isTextareaVariant(variant)"
          :model-value="variant.label || variant.title"
          readonly
          :rows="2"
          :aria-label="`${variant.componentType} 静态变体`"
        />
        <UiSelect
          v-else-if="isSelectVariant(variant)"
          :model-value="selectValueFor(variant)"
          :options="selectOptions(variant)"
          placeholder="请选择"
          :readonly="variant.interactive !== true"
          :disabled="Boolean(variant.disabled)"
          :aria-label="`${variant.componentType} 静态变体`"
          @update:model-value="(value: string | number) => updateSelectValue(variant, String(value))"
        />
        <UiSwitch
          v-else-if="isSwitchVariant(variant)"
          :model-value="Boolean(variant.selected)"
          disabled
          :aria-label="`${variant.componentType} 静态变体`"
        />
        <UiButton
          v-else-if="variant.kind === 'button' || isButtonVariant(variant)"
          :variant="buttonVariant(variant)"
          size="md"
          :loading="variant.loading"
          :disabled="variant.disabled"
          :aria-pressed="variant.selected ? 'true' : undefined"
        >
          <template #icon v-if="!variant.loading && variant.icon">
            <component :is="configuredDemoIcon(variant.icon)" :size="16" aria-hidden="true" />
          </template>
          {{ variant.label || variant.title }}
        </UiButton>
        <UiSurface v-else variant="soft" compact class="configured-variant-surface configured-variant-surface--missing">
          <strong>缺少对应组件</strong>
          <span>{{ variant.componentType }} 变体没有声明可用的公共控件。</span>
        </UiSurface>
        <span
          v-if="isInputVariant(variant) && inputMessageFor(variant)"
          class="configured-variant-card__input-message"
          role="alert"
        >
          {{ inputMessageFor(variant) }}
        </span>
      </div>

    </article>
  </div>
</template>

<script setup lang="ts">
import type { ConfiguredDemoTabItem, ConfiguredDemoVariant } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'
import { reactive } from 'vue'

defineProps<{
  variants: ConfiguredDemoVariant[]
}>()

const selectValues = reactive<Record<string, string>>({})
const dateValues = reactive<Record<string, string>>({})
const sliderValues = reactive<Record<string, number>>({})
const inputValues = reactive<Record<string, string>>({})
const inputNumberValues = reactive<Record<string, number>>({})
const tabsValues = reactive<Record<string, string>>({})

function buttonVariant(variant: ConfiguredDemoVariant): 'primary' | 'secondary' | 'danger' | 'text' | 'success' {
  const title = `${variant.title} ${variant.visualStyle}`.toLowerCase()
  if (variant.tone === 'danger' || /danger|危险|删除/.test(title)) return 'danger'
  if (/outline|描边|次要/.test(title)) return 'secondary'
  if (/text|文字|链接/.test(title)) return 'text'
  if (variant.selected) return 'success'
  return 'primary'
}

function isStatusVariant(variant: ConfiguredDemoVariant) {
  return variant.presentation === 'status'
}

function isAlertVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'alert'
}

function isAvatarVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'avatar'
}

function avatarFallbackFor(variant: ConfiguredDemoVariant) {
  return variant.fallback || (variant.presentation === 'status' ? 'LM' : variant.label || variant.title)
}

function avatarStatusFor(variant: ConfiguredDemoVariant): 'online' | 'busy' | 'offline' | undefined {
  if (variant.status) return variant.status
  if (variant.presentation === 'status') return 'online'
  return undefined
}

function isBadgeVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'badge'
}

function isSurfaceVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'surface'
}

function isCardVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'card'
}

function isListVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'list'
}

function isTableVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'table'
}

function isTagVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'tag'
}

function isRadioVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'radio'
}

function isDescriptionsVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'descriptions'
}

function isStatisticVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'statistic'
}

function isTabsVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'tabs'
}

function tabsItemsFor(variant: ConfiguredDemoVariant): ConfiguredDemoTabItem[] {
  if (Array.isArray(variant.tabs) && variant.tabs.length) return variant.tabs
  return String(variant.label || variant.title)
    .split('·')
    .map((label, index) => ({ id: `tab-${index + 1}`, label: label.trim(), summary: `${label.trim()}面板`, items: [] }))
    .filter(item => item.label)
}

function tabsValueFor(variant: ConfiguredDemoVariant) {
  const items = tabsItemsFor(variant)
  return tabsValues[variant.id] || items[0]?.id || ''
}

function updateTabsValue(variant: ConfiguredDemoVariant, value: string) {
  if (variant.disabled || variant.interactive !== true) return
  tabsValues[variant.id] = value
}

function statisticPresentationFor(variant: ConfiguredDemoVariant): 'default' | 'featured' | 'compact' {
  if (variant.presentation === 'compact') return 'compact'
  if (variant.presentation === 'single-value') return 'featured'
  return 'default'
}

function statisticLabelFor(variant: ConfiguredDemoVariant) {
  return String(variant.label || variant.title).split('·')[0]?.trim() || variant.title
}

function statisticValueFor(variant: ConfiguredDemoVariant) {
  if (variant.metricValue !== undefined) return variant.metricValue
  const match = String(variant.label || '').match(/-?\d+(?:\.\d+)?%?/)?.[0]
  return match || '—'
}

function descriptionsLayoutFor(variant: ConfiguredDemoVariant): 'horizontal' | 'vertical' {
  return variant.presentation === 'vertical' ? 'vertical' : 'horizontal'
}

function descriptionsDensityFor(variant: ConfiguredDemoVariant): 'regular' | 'compact' {
  return variant.presentation === 'compact' ? 'compact' : 'regular'
}

function descriptionsItemsFor(variant: ConfiguredDemoVariant) {
  if (Array.isArray(variant.items) && variant.items.length) return variant.items
  const [label, value] = String(variant.label || variant.title).split('·').map(item => item.trim())
  return [{ label: label || variant.title, value: value || '当前字段值' }]
}

function isButtonVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'button'
}

function statusTone(variant: ConfiguredDemoVariant): 'neutral' | 'info' | 'success' | 'danger' | 'warning' {
  if (variant.tone) return variant.tone
  if (variant.loading) return 'info'
  if (variant.selected) return 'success'
  return 'neutral'
}

function statusIcon(variant: ConfiguredDemoVariant) {
  if (variant.icon) return variant.icon
  if (variant.loading) return 'refresh-cw'
  if (variant.selected) return 'check'
  return 'info'
}

function previewClass(variant: ConfiguredDemoVariant) {
  return {
    'is-focused': variant.focused,
    'is-selected': variant.selected,
  }
}

function isCheckboxVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'checkbox'
}

function isSliderVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'slider'
}

function isAutocompleteVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'autocomplete'
}

function isInputNumberVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'input-number'
}

function isTimePickerVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'time-picker'
}

function isUploadVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'upload'
}

function autocompleteOptions(variant: ConfiguredDemoVariant) {
  return [
    { value: variant.label || variant.title, label: variant.label || variant.title },
    { value: 'example', label: '其他候选项' },
  ]
}

function inputNumberInitialValueFor(variant: ConfiguredDemoVariant) {
  const min = Number.isFinite(variant.min) ? Number(variant.min) : 1
  const max = Math.max(min, Number.isFinite(variant.max) ? Number(variant.max) : 20)
  const value = Number.isFinite(variant.value) ? Number(variant.value) : min
  return Math.min(max, Math.max(min, Math.round(value)))
}

function inputNumberValueFor(variant: ConfiguredDemoVariant) {
  return inputNumberValues[variant.id] ?? inputNumberInitialValueFor(variant)
}

function updateInputNumberValue(variant: ConfiguredDemoVariant, value: number) {
  if (variant.disabled || variant.readonly === true || variant.interactive !== true) return
  const min = Number.isFinite(variant.min) ? Number(variant.min) : 1
  const max = Math.max(min, Number.isFinite(variant.max) ? Number(variant.max) : 20)
  inputNumberValues[variant.id] = Math.min(max, Math.max(min, Math.round(value)))
}

function timeValueFor(variant: ConfiguredDemoVariant) {
  if (variant.selected) return '18:00'
  const match = String(variant.label || '').match(/\b\d{1,2}:\d{2}\b/)
  return match?.[0] || ''
}

function uploadStatusFor(variant: ConfiguredDemoVariant): 'idle' | 'processing' | 'success' | 'error' {
  if (variant.tone === 'danger' || /error|失败|错误/.test(`${variant.title} ${variant.eyebrow}`.toLowerCase())) return 'error'
  if (variant.loading) return 'processing'
  if (variant.selected) return 'success'
  return 'idle'
}

function sliderMinFor(variant: ConfiguredDemoVariant) {
  return Number.isFinite(Number(variant.min)) ? Number(variant.min) : 0
}

function sliderMaxFor(variant: ConfiguredDemoVariant) {
  return Math.max(sliderMinFor(variant), Number.isFinite(Number(variant.max)) ? Number(variant.max) : 100)
}

function sliderStepFor(variant: ConfiguredDemoVariant) {
  return Math.max(0.0001, Number.isFinite(Number(variant.step)) ? Number(variant.step) : 1)
}

function sliderValueFor(variant: ConfiguredDemoVariant) {
  const stored = sliderValues[variant.id] ?? Number.NaN
  const fallback = Number(variant.value ?? String(variant.label || '').match(/-?\d+(?:\.\d+)?/)?.[0])
  const value = Number.isFinite(stored) ? stored : Number.isFinite(fallback) ? fallback : sliderMinFor(variant)
  return Math.min(sliderMaxFor(variant), Math.max(sliderMinFor(variant), value))
}

function updateSliderValue(variant: ConfiguredDemoVariant, value: number) {
  if (variant.disabled || variant.interactive !== true || variant.readonly) return
  sliderValues[variant.id] = value
}

function isRateVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'rate'
}

function rateValueFor(variant: ConfiguredDemoVariant) {
  const max = Math.max(1, Number(variant.max) || 5)
  const parsed = Number((variant.value ?? String(variant.label || '').match(/\d+(?:\.\d+)?/)?.[0]) || 0)
  return Math.max(0, Math.min(max, parsed))
}

function isLinkVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'link'
}

function isExternalLinkVariant(variant: ConfiguredDemoVariant) {
  return /external|外部|官方/.test(`${variant.title} ${variant.visualStyle} ${variant.label}`.toLowerCase())
}

function linkVariant(variant: ConfiguredDemoVariant): 'inline' | 'current' | 'external' {
  if (variant.selected || /current|当前/.test(`${variant.title} ${variant.visualStyle}`.toLowerCase())) return 'current'
  if (isExternalLinkVariant(variant)) return 'external'
  return 'inline'
}

function isInputVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'input'
}

function inputValueFor(variant: ConfiguredDemoVariant): string {
  const currentValue = inputValues[variant.id]
  if (currentValue !== undefined) return currentValue
  return variant.inputValue ?? variant.label ?? ''
}

function inputInvalidFor(variant: ConfiguredDemoVariant) {
  const value = inputValueFor(variant)
  if (variant.required && value.trim() === '') return true
  if (Number.isFinite(variant.validLength)) return value.length !== Number(variant.validLength)
  if (inputValues[variant.id] !== undefined) return false
  return Boolean(variant.invalid || variant.tone === 'danger')
}

function inputMessageFor(variant: ConfiguredDemoVariant) {
  if (!inputInvalidFor(variant)) return ''
  if (variant.required && inputValueFor(variant).trim() === '') return variant.emptyMessage || variant.invalidMessage || '请输入内容'
  return variant.invalidMessage || ''
}

function updateInputValue(variant: ConfiguredDemoVariant, value: string) {
  if (variant.disabled || variant.readonly || variant.interactive === false) return
  inputValues[variant.id] = value
}

function autoFillInput(variant: ConfiguredDemoVariant) {
  if (!variant.autoFillOnFocus || variant.autoFillValue === undefined || inputValues[variant.id] !== undefined) return
  inputValues[variant.id] = variant.autoFillValue
}

function isDatePickerVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'date-picker'
}

function dateValueFor(variant: ConfiguredDemoVariant) {
  if (dateValues[variant.id] !== undefined) return dateValues[variant.id]
  if (variant.dateValue) return variant.dateValue
  if (!variant.selected) return ''
  return '2026-08-16'
}

function updateDateValue(variant: ConfiguredDemoVariant, value: string) {
  if (variant.disabled) return
  dateValues[variant.id] = value
}

function isTextareaVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'textarea'
}

function isSelectVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'select'
}

function isSwitchVariant(variant: ConfiguredDemoVariant) {
  return variant.kind === 'switch'
}

function inputTypeFor(variant: ConfiguredDemoVariant) {
  const text = `${variant.componentType} ${variant.title}`.toLowerCase()
  if (/date|日期/.test(text)) return 'date'
  if (/time|时间/.test(text)) return 'time'
  if (/number|数字/.test(text)) return 'number'
  if (/slider|range|滑块/.test(text)) return 'range'
  return 'text'
}

function selectOptions(variant: ConfiguredDemoVariant) {
  return [
    { value: 'evening', label: variant.selected ? (variant.label || variant.title) : '明天 18:00–20:00' },
    { value: 'night', label: '明天 20:00–22:00' },
  ]
}

function selectValueFor(variant: ConfiguredDemoVariant) {
  return selectValues[variant.id] || (variant.selected ? 'evening' : '')
}

function updateSelectValue(variant: ConfiguredDemoVariant, value: string) {
  if (variant.disabled) return
  selectValues[variant.id] = value
}
</script>
