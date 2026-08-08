<template>
  <div class="configured-behavior-grid">
    <article
      v-for="scenario in scenarios"
      :key="scenario.id"
      class="configured-behavior-card"
      :class="`is-${modeFor(scenario)}`"
    >
      <header class="configured-behavior-card__header">
        <div class="configured-behavior-card__heading">
          <strong>{{ scenario.title }}</strong>
        </div>
        <span class="configured-behavior-card__kind">{{ scenario.shell.kind }}</span>
      </header>

      <div v-if="modeFor(scenario) === 'dialog'" class="configured-behavior-dialog-shell">
        <div class="configured-behavior-dialog-page" aria-hidden="true">
          <span v-for="line in 3" :key="line" />
        </div>
        <div v-if="dialogOpenFor(scenario)" class="configured-behavior-dialog-backdrop">
          <section class="configured-behavior-dialog" role="dialog" aria-modal="true" :aria-label="scenario.shell.title">
            <div class="configured-behavior-dialog__heading">
              <span v-if="scenario.shell.badge">{{ scenario.shell.badge }}</span>
              <strong>{{ scenario.shell.title }}</strong>
            </div>
            <strong v-if="scenario.shell.value" class="configured-behavior-dialog__value">{{ scenario.shell.value }}</strong>
            <p v-if="scenario.shell.detail">{{ scenario.shell.detail }}</p>
            <TermConfiguredChoiceControl
              v-if="scenario.choiceControl"
              :control="scenario.choiceControl"
              :model-value="choiceValues[scenario.id]"
              :disabled="phaseFor(scenario) === 'processing'"
              @update:model-value="value => choiceValues[scenario.id] = value"
            />
            <UiDatePicker
              v-if="scenario.dateControl"
              :model-value="dateValueFor(scenario)"
              :label="scenario.dateControl.label || '选择日期'"
              :placeholder="scenario.dateControl.placeholder || '选择日期'"
              :min-date="scenario.dateControl.minDate"
              :max-date="scenario.dateControl.maxDate"
              :disabled-dates="scenario.dateControl.disabledDates"
              :disabled="phaseFor(scenario) === 'processing'"
              :readonly="Boolean(scenario.dateControl.readonly) || phaseFor(scenario) === 'success'"
              @update:model-value="(value: string) => updateDateValue(scenario, value)"
            />
            <div class="configured-behavior-dialog__actions">
              <UiButton
                v-if="scenario.shell.secondaryAction"
                variant="secondary"
                size="md"
                :disabled="phaseFor(scenario) === 'processing'"
                @click="dismissDialog(scenario)"
              >
                {{ scenario.shell.secondaryAction.label }}
              </UiButton>
              <TermConfiguredActionControl
                :kind="scenario.action.kind"
                :label="actionLabel(scenario)"
                :icon="scenario.action.icon || 'check'"
                :href="`#behavior-${scenario.id}`"
                :button-variant="actionVariant(scenario)"
                :loading="phaseFor(scenario) === 'processing'"
                :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
                @activate="runScenario(scenario)"
              />
            </div>
          </section>
        </div>
        <div v-else class="configured-behavior-dialog-closed">
          <strong>确认框已关闭</strong>
          <span>没有执行删除动作。</span>
          <UiButton type="button" variant="secondary" size="sm" class="configured-behavior-dialog-reopen" @click="openDialog(scenario)">
            {{ scenario.resetLabel || '重新打开确认' }}
          </UiButton>
        </div>
      </div>

      <div v-else-if="scenario.popoverControl" class="configured-behavior-popover" :class="`is-${phaseFor(scenario)}`">
        <UiPopover
          :show="popoverOpenFor(scenario)"
          placement="bottom"
          role="dialog"
          :aria-label="scenario.popoverControl.panelTitle"
          @update:show="updatePopoverOpen(scenario, $event)"
        >
          <template #trigger>
            <UiButton type="button" block :variant="phaseFor(scenario) === 'success' ? 'success' : 'primary'">
              {{ scenario.popoverControl.triggerLabel }}
            </UiButton>
          </template>
          <div class="configured-behavior-popover__panel">
            <div><span>订单说明</span><strong>{{ scenario.popoverControl.panelTitle }}</strong></div>
            <p>{{ scenario.popoverControl.panelDetail }}</p>
            <UiButton type="button" variant="secondary" size="sm" @click="closePopover(scenario)">{{ scenario.popoverControl.closeLabel || '关闭说明' }}</UiButton>
          </div>
        </UiPopover>
        <p class="configured-behavior-popover__result" aria-live="polite">{{ popoverOpenFor(scenario) ? scenario.feedback.success : scenario.feedback.idle }}</p>
      </div>

      <div v-else-if="modeFor(scenario) === 'favorite'" class="configured-behavior-favorite">
        <div class="configured-behavior-favorite__cover" aria-hidden="true">
          <component :is="configuredDemoIcon('star')" :size="24" />
        </div>
        <div class="configured-behavior-favorite__content">
          <div class="configured-behavior-favorite__topline">
            <span>文章收藏</span>
            <UiBadge :tone="favoriteTone(scenario)" variant="soft" size="sm">
              <template #icon>
                <component :is="configuredDemoIcon(favoriteIcon(scenario))" :size="14" :class="{ 'is-spinning': phaseFor(scenario) === 'processing' }" aria-hidden="true" />
              </template>
              {{ favoriteStatus(scenario) }}
            </UiBadge>
          </div>
          <strong class="configured-behavior-favorite__title">{{ scenario.shell.title }}</strong>
            <p v-if="scenario.shell.detail">{{ scenario.shell.detail }}</p>
            <fieldset v-if="scenario.choiceControl" class="configured-behavior-choice" :disabled="phaseFor(scenario) === 'processing'">
              <legend>{{ scenario.choiceControl.legend || '选择项目' }}</legend>
              <label v-for="option in scenario.choiceControl.options" :key="option.id" class="configured-behavior-choice__option">
                <UiRadio
                  v-if="scenario.choiceControl.type === 'radio'"
                  :name="scenario.choiceControl.name || scenario.id"
                  :model-value="selectedChoice(scenario)"
                  :value="option.id"
                  :aria-label="option.label"
                  @update:model-value="updateChoice(scenario, option.id)"
                />
                <UiCheckbox
                  v-else
                  :name="scenario.choiceControl.name || scenario.id"
                  :model-value="selectedChoices(scenario).includes(option.id)"
                  :value="option.id"
                  :aria-label="option.label"
                  @update:model-value="updateChoice(scenario, option.id)"
                />
                <span><strong>{{ option.label }}</strong><small v-if="option.detail">{{ option.detail }}</small></span>
              </label>
            </fieldset>
            <div v-if="scenario.choiceControl" class="configured-behavior-choice__result" aria-live="polite">
              {{ selectedChoiceLabels(scenario).length ? `已选：${selectedChoiceLabels(scenario).join('、')}` : '尚未选择项目' }}
            </div>
          <div class="configured-behavior-favorite__value">
            <span>当前状态</span>
            <strong>{{ favoriteValue(scenario) }}</strong>
          </div>
          <UiButton
            variant="primary"
            block
            :loading="phaseFor(scenario) === 'processing'"
            :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
            @click="runScenario(scenario)"
          >
            <template #icon v-if="phaseFor(scenario) !== 'processing'">
              <component :is="configuredDemoIcon(favoriteIcon(scenario))" :size="16" aria-hidden="true" />
            </template>
            {{ actionLabel(scenario) }}
          </UiButton>
        </div>
      </div>
      <div v-else-if="scenario.badgeControl" class="configured-behavior-badge" :class="`is-${phaseFor(scenario)}`">
        <div class="configured-behavior-badge__header">
          <div>
            <span>订单对象</span>
            <strong>{{ scenario.badgeControl.subjectLabel }}</strong>
          </div>
          <UiBadge :tone="badgeTone(scenario)" variant="soft" size="sm" role="status">
            {{ badgeLabel(scenario) }}
          </UiBadge>
        </div>
        <div class="configured-behavior-badge__context">
          <strong>{{ scenario.shell.title }}</strong>
          <small>{{ scenario.badgeControl.subjectDetail || scenario.shell.detail }}</small>
        </div>
      </div>
      <div v-else-if="scenario.avatarControl" class="configured-behavior-avatar" :class="`is-${phaseFor(scenario)}`">
        <UiAvatar
          :fallback="avatarFallback(scenario)"
          :alt="scenario.avatarControl.alt || `${scenario.avatarControl.subjectLabel}的头像`"
          :status="avatarStatus(scenario)"
          :size="scenario.avatarControl.size || 'lg'"
        />
        <div class="configured-behavior-avatar__copy">
          <span>评论者身份</span>
          <strong>{{ avatarLabel(scenario) }}</strong>
          <small>{{ avatarDetail(scenario) }}</small>
        </div>
        <UiBadge v-if="phaseFor(scenario) === 'success'" tone="success" variant="soft" size="sm">在线</UiBadge>
      </div>
      <div v-else-if="modeFor(scenario) === 'statistic'" class="configured-behavior-statistic" :class="`is-${phaseFor(scenario)}`">
        <UiStatistic
          :label="statisticScenarioLabel(scenario)"
          :value="statisticScenarioValue(scenario)"
          unit="项"
          :trend="statisticScenarioTrend(scenario)"
          trend-label="较昨日"
          :helper="feedbackFor(scenario)"
          trend-tone="success"
          aria-label="学习概览今日完成指标"
        />
        <TermConfiguredActionControl
          :kind="scenario.action.kind"
          :label="actionLabel(scenario)"
          :icon="scenario.action.icon || 'refresh-cw'"
          :href="`#behavior-${scenario.id}`"
          :button-variant="actionVariant(scenario)"
          block
          :loading="phaseFor(scenario) === 'processing'"
          :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
          @activate="runScenario(scenario)"
        />
      </div>
      <div v-else-if="modeFor(scenario) === 'tabs'" class="configured-behavior-tabs" :class="`is-${phaseFor(scenario)}`">
        <UiTabs
          :items="tabsItemsFor(scenario)"
          :model-value="tabsValueFor(scenario)"
          :disabled="phaseFor(scenario) !== 'idle' || Boolean(scenario.tabsControl?.readonly)"
          :aria-label="scenario.tabsControl?.ariaLabel || '标签页'"
          @update:model-value="(value: string) => updateTabsValue(scenario, value)"
        />
        <TermConfiguredActionControl
          :kind="scenario.action.kind"
          :label="actionLabel(scenario)"
          :icon="scenario.action.icon || 'arrow-right'"
          :href="`#behavior-${scenario.id}`"
          :button-variant="actionVariant(scenario)"
          block
          :loading="phaseFor(scenario) === 'processing'"
          :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
          @activate="runScenario(scenario)"
        />
      </div>
      <div v-else-if="isAlertScenario(scenario)" class="configured-behavior-shell configured-behavior-alert" :class="`is-${modeFor(scenario)}`">
        <div class="configured-behavior-shell__topline">
          <span>{{ scenario.shell.title }}</span>
          <span class="configured-behavior-shell__dot" aria-hidden="true" />
        </div>
        <strong v-if="scenario.shell.value">{{ scenario.shell.value }}</strong>
        <p v-if="scenario.shell.detail">{{ scenario.shell.detail }}</p>
        <div v-if="scenario.fields?.length" class="configured-behavior-fields">
          <label v-for="field in scenario.fields" :key="field.id">
            <span>{{ field.label }}</span>
            <UiInput v-model="valuesFor(scenario)[field.id]" :aria-label="field.label" :type="field.type || 'text'" :placeholder="field.placeholder" :disabled="phaseFor(scenario) === 'processing'" />
          </label>
        </div>
        <UiAlert tone="warning" :title="phaseFor(scenario) === 'success' ? scenario.feedback.success : phaseFor(scenario) === 'processing' ? '正在检查当前内容' : scenario.shell.badge || '需要补齐'" :message="feedbackFor(scenario)">
          <template #icon><span>!</span></template>
          <template #action>
            <TermConfiguredActionControl
              :kind="scenario.action.kind"
              :label="actionLabel(scenario)"
              :icon="scenario.action.icon || 'triangle-alert'"
              :href="`#behavior-${scenario.id}`"
              :button-variant="actionVariant(scenario)"
              :loading="phaseFor(scenario) === 'processing'"
              :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
              @activate="runScenario(scenario)"
            />
          </template>
        </UiAlert>
      </div>
      <div v-else class="configured-behavior-shell" :class="`is-${modeFor(scenario)}`">
        <div class="configured-behavior-shell__topline">
          <span>{{ scenario.shell.title }}</span>
          <span class="configured-behavior-shell__dot" aria-hidden="true" />
        </div>
        <strong v-if="scenario.shell.value">{{ scenario.shell.value }}</strong>
        <p v-if="scenario.shell.detail">{{ scenario.shell.detail }}</p>
        <div v-if="scenario.sliderControl" class="configured-behavior-slider">
          <UiSlider
            :model-value="sliderValueFor(scenario)"
            :min="sliderMinFor(scenario)"
            :max="sliderMaxFor(scenario)"
            :step="sliderStepFor(scenario)"
            :label="scenario.sliderControl.label || '调整数值'"
            :value-suffix="scenario.sliderControl.unit || ''"
            :disabled="phaseFor(scenario) === 'processing'"
            :readonly="Boolean(scenario.sliderControl.readonly) || phaseFor(scenario) === 'success'"
            @update:model-value="(value: number) => updateSliderValue(scenario, value)"
          />
          <span class="configured-behavior-slider__state" :class="`is-${phaseFor(scenario)}`" aria-live="polite">
            {{ sliderStateLabel(scenario) }}
          </span>
        </div>
        <div v-if="scenario.fields?.length" class="configured-behavior-fields">
          <label v-for="field in scenario.fields" :key="field.id">
            <span>{{ field.label }}</span>
            <UiTextarea
              v-if="field.type === 'textarea'"
              v-model="valuesFor(scenario)[field.id]"
              :aria-label="field.label"
              :rows="3"
              :placeholder="field.placeholder"
              :disabled="phaseFor(scenario) === 'processing'"
            />
            <UiSelect
              v-else-if="field.type === 'select'"
              :model-value="valuesFor(scenario)[field.id]"
              :options="field.options || []"
              :aria-label="field.label"
              :placeholder="field.placeholder || '请选择'"
              :disabled="phaseFor(scenario) === 'processing'"
              @update:model-value="valuesFor(scenario)[field.id] = String($event)"
            />
            <UiInput
              v-else
              v-model="valuesFor(scenario)[field.id]"
              :aria-label="field.label"
              :type="field.type || 'text'"
              :placeholder="field.placeholder"
              :min="field.min"
              :max="field.max"
              :step="field.step"
              :disabled="phaseFor(scenario) === 'processing'"
            />
          </label>
        </div>
        <UiAutocomplete
          v-if="scenario.autocompleteControl"
          :model-value="autocompleteValueFor(scenario)"
          :label="scenario.autocompleteControl.label || '输入关键词'"
          :placeholder="scenario.autocompleteControl.placeholder || '输入关键词'"
          :options="autocompleteOptions(scenario)"
          :disabled="phaseFor(scenario) === 'processing'"
          :readonly="Boolean(scenario.autocompleteControl.readonly) || phaseFor(scenario) === 'success'"
          @update:model-value="(value: string) => updateAutocompleteValue(scenario, value)"
        />
        <UiInputNumber
          v-if="scenario.inputNumberControl"
          :model-value="inputNumberValueFor(scenario)"
          :label="scenario.inputNumberControl.label || '数量'"
          :min="scenario.inputNumberControl.min ?? 1"
          :max="scenario.inputNumberControl.max ?? 20"
          :step="scenario.inputNumberControl.step ?? 1"
          :unit="scenario.inputNumberControl.unit || ''"
          :disabled="phaseFor(scenario) === 'processing'"
          :readonly="Boolean(scenario.inputNumberControl.readonly) || phaseFor(scenario) === 'success'"
          @update:model-value="(value: number) => updateInputNumberValue(scenario, value)"
        />
        <div v-if="scenario.switchControl" class="configured-behavior-switch">
          <span><strong>{{ scenario.switchControl.label || '开关' }}</strong><small>{{ switchValueFor(scenario) ? '已开启' : '已关闭' }}</small></span>
          <UiSwitch
            :model-value="switchValueFor(scenario)"
            :disabled="phaseFor(scenario) === 'processing' || Boolean(scenario.switchControl.readonly) || phaseFor(scenario) === 'success'"
            :aria-label="scenario.switchControl.label || '开关'"
            @update:model-value="(value: boolean) => updateSwitchValue(scenario, value)"
          />
        </div>
        <UiTimePicker
          v-if="scenario.timeControl"
          :model-value="timeValueFor(scenario)"
          :label="scenario.timeControl.label || '选择时间'"
          :placeholder="scenario.timeControl.placeholder || '选择时间'"
          :disabled="phaseFor(scenario) === 'processing'"
          :readonly="Boolean(scenario.timeControl.readonly) || phaseFor(scenario) === 'success'"
          @update:model-value="(value: string) => updateTimeValue(scenario, value)"
        />
        <UiUpload
          v-if="scenario.uploadControl"
          :model-value="uploadValueFor(scenario)"
          :label="scenario.uploadControl.label || '上传文件'"
          :placeholder="scenario.uploadControl.placeholder || '尚未选择文件'"
          :button-label="scenario.uploadControl.buttonLabel || '选择文件'"
          :accept="scenario.uploadControl.accept"
          :status="uploadStatus(scenario)"
          :progress="uploadProgress(scenario)"
          :status-label="uploadStatusLabel(scenario)"
          :status-message="uploadStatusMessage(scenario)"
          :disabled="phaseFor(scenario) === 'processing'"
          :readonly="Boolean(scenario.uploadControl.readonly) || phaseFor(scenario) === 'success'"
          @update:model-value="(value: string) => updateUploadValue(scenario, value)"
        />
        <TermConfiguredChoiceControl
          v-if="scenario.choiceControl"
          :control="scenario.choiceControl"
          :model-value="choiceValues[scenario.id]"
          :disabled="phaseFor(scenario) === 'processing'"
          @update:model-value="value => choiceValues[scenario.id] = value"
        />
        <div v-if="scenario.rateControl" class="configured-behavior-rate">
          <span class="configured-behavior-rate__label">{{ scenario.rateControl.label || '评分' }}</span>
          <UiRate
            :model-value="rateValueFor(scenario)"
            :max="scenario.rateControl.max || 5"
            :readonly="Boolean(scenario.rateControl.readonly) || phaseFor(scenario) === 'success'"
            :disabled="phaseFor(scenario) === 'processing'"
            :label="scenario.rateControl.label || '选择评分'"
            @update:model-value="(value: number) => updateRateValue(scenario, value)"
          />
          <span class="configured-behavior-rate__result" aria-live="polite">{{ rateStateLabel(scenario) }}</span>
        </div>
        <div v-if="scenario.dateControl && modeFor(scenario) !== 'surface'" class="configured-behavior-date">
          <span class="configured-behavior-date__label">{{ scenario.dateControl.label || '选择日期' }}</span>
          <UiDatePicker
            :model-value="dateValueFor(scenario)"
            :label="scenario.dateControl.label || '选择日期'"
            :placeholder="scenario.dateControl.placeholder || '选择日期'"
            :min-date="scenario.dateControl.minDate"
            :max-date="scenario.dateControl.maxDate"
            :disabled-dates="scenario.dateControl.disabledDates"
            :disabled="phaseFor(scenario) === 'processing'"
            :readonly="Boolean(scenario.dateControl.readonly) || phaseFor(scenario) === 'success'"
            @update:model-value="(value: string) => updateDateValue(scenario, value)"
          />
          <span class="configured-behavior-date__result" aria-live="polite">
            {{ dateValueFor(scenario) ? `已选 ${dateValueFor(scenario)}` : '请选择一个可预约日期' }}
          </span>
        </div>
        <div v-if="modeFor(scenario) === 'form' || modeFor(scenario) === 'profile'" class="configured-behavior-shell__action-zone">
          <TermConfiguredActionControl
            :kind="scenario.action.kind"
            :label="actionLabel(scenario)"
            :icon="scenario.action.icon || 'check'"
            :href="`#behavior-${scenario.id}`"
            :button-variant="actionVariant(scenario)"
            block
            :loading="phaseFor(scenario) === 'processing'"
            :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
            @activate="runScenario(scenario)"
          />
        </div>
      </div>

      <template v-if="modeFor(scenario) === 'surface'">
        <div
          v-if="scenario.dateControl"
          class="configured-behavior-date"
        >
          <UiDatePicker
            :model-value="dateValueFor(scenario)"
            :label="scenario.dateControl.label || '选择日期'"
            :placeholder="scenario.dateControl.placeholder || '选择日期'"
            :min-date="scenario.dateControl.minDate"
            :max-date="scenario.dateControl.maxDate"
            :disabled-dates="scenario.dateControl.disabledDates"
            :disabled="phaseFor(scenario) === 'processing'"
            :readonly="Boolean(scenario.dateControl.readonly) || phaseFor(scenario) === 'success'"
            @update:model-value="(value: string) => updateDateValue(scenario, value)"
          />
        </div>
        <TermConfiguredActionControl
          :kind="scenario.action.kind"
          :label="actionLabel(scenario)"
          :icon="scenario.action.icon || 'check'"
          :href="`#behavior-${scenario.id}`"
          :button-variant="actionVariant(scenario)"
          block
          :loading="phaseFor(scenario) === 'processing'"
          :disabled="phaseFor(scenario) === 'success' || inputMissing(scenario)"
          @activate="runScenario(scenario)"
        />
      </template>

      <div class="configured-behavior-card__footer">
        <UiIconButton
          class="configured-behavior-reset"
          :label="scenario.resetLabel || '重新演示'"
          :title="scenario.resetLabel || '重新演示'"
          variant="secondary"
          size="lg"
          @click="resetScenario(scenario)"
        >
          <component :is="configuredDemoIcon('rotate-ccw')" :size="16" aria-hidden="true" />
        </UiIconButton>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive } from 'vue'
import type { ConfiguredDemoBehaviorScenario } from '~/types/term-configured-demo'
import { useAppMessage } from '~/composables/useAppMessage'
import TermConfiguredActionControl from './TermConfiguredActionControl.vue'
import TermConfiguredChoiceControl from './TermConfiguredChoiceControl.vue'

const props = defineProps<{
  scenarios: ConfiguredDemoBehaviorScenario[]
}>()

type ScenarioPhase = 'idle' | 'processing' | 'success' | 'failure'
const phases = reactive<Record<string, ScenarioPhase>>({})
const dialogOpen = reactive<Record<string, boolean>>({})
const fieldValues = reactive<Record<string, Record<string, string>>>({})
const choiceValues = reactive<Record<string, string | string[]>>({})
const rateValues = reactive<Record<string, number>>({})
const sliderValues = reactive<Record<string, number>>({})
const dateValues = reactive<Record<string, string>>({})
const autocompleteValues = reactive<Record<string, string>>({})
const inputNumberValues = reactive<Record<string, number>>({})
const switchValues = reactive<Record<string, boolean>>({})
const timeValues = reactive<Record<string, string>>({})
const uploadValues = reactive<Record<string, string>>({})
const tabsValues = reactive<Record<string, string>>({})
const popoverOpen = reactive<Record<string, boolean>>({})
const timers = new Map<string, ReturnType<typeof setTimeout>>()
const messages = new Map<string, { destroy: () => void }>()
const appMessage = useAppMessage()

function modeFor(scenario: ConfiguredDemoBehaviorScenario) {
  if (scenario.shell.kind === 'statistic') return 'statistic'
  if (scenario.tabsControl || scenario.shell.kind.toLowerCase() === 'tabs') return 'tabs'
  return scenario.shell.mode || 'surface'
}

function isAlertScenario(scenario: ConfiguredDemoBehaviorScenario) {
  return scenario.shell.kind === '预订表单'
}

function favoriteStatus(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return '保存中'
  if (phase === 'success') return '已收藏'
  if (phase === 'failure') return '未保存'
  return '未收藏'
}

function favoriteValue(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return '保存中…'
  if (phase === 'success') return '已收藏'
  return '未收藏'
}

function favoriteIcon(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return 'refresh-cw'
  if (phase === 'success') return 'check'
  if (phase === 'failure') return 'circle-alert'
  return 'star'
}

function favoriteTone(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return 'info'
  if (phase === 'success') return 'success'
  if (phase === 'failure') return 'danger'
  return 'neutral'
}

function badgeLabel(scenario: ConfiguredDemoBehaviorScenario) {
  const control = scenario.badgeControl!
  const phase = phaseFor(scenario)
  if (phase === 'processing') return control.processingLabel || '处理中'
  if (phase === 'success') return control.successLabel || '已完成'
  return control.label
}

function badgeTone(scenario: ConfiguredDemoBehaviorScenario): 'neutral' | 'info' | 'success' | 'danger' | 'warning' {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return 'info'
  if (phase === 'success') return 'success'
  if (phase === 'failure') return 'danger'
  return 'neutral'
}

function avatarLabel(scenario: ConfiguredDemoBehaviorScenario) {
  const control = scenario.avatarControl!
  return phaseFor(scenario) === 'success' ? control.successLabel || control.subjectLabel : control.subjectLabel
}

function avatarDetail(scenario: ConfiguredDemoBehaviorScenario) {
  const control = scenario.avatarControl!
  return phaseFor(scenario) === 'success' ? control.successDetail || scenario.shell.detail || '' : control.subjectDetail || scenario.shell.detail || ''
}

function avatarFallback(scenario: ConfiguredDemoBehaviorScenario) {
  const control = scenario.avatarControl!
  return phaseFor(scenario) === 'success' ? control.fallback || 'LM' : '?'
}

function avatarStatus(scenario: ConfiguredDemoBehaviorScenario): 'online' | 'busy' | 'offline' | undefined {
  if (phaseFor(scenario) !== 'success') return undefined
  return scenario.avatarControl?.successStatus || 'online'
}

function statisticScenarioLabel(scenario: ConfiguredDemoBehaviorScenario) {
  return scenario.shell.title || '今日完成'
}

function statisticScenarioValue(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return '…'
  if (phase === 'success') return '146'
  return '128'
}

function statisticScenarioTrend(scenario: ConfiguredDemoBehaviorScenario) {
  return phaseFor(scenario) === 'success' ? '+12.8%' : '+8.4%'
}

function ensureScenario(scenario: ConfiguredDemoBehaviorScenario) {
  if (!phases[scenario.id]) phases[scenario.id] = 'idle'
  if (modeFor(scenario) === 'dialog' && dialogOpen[scenario.id] === undefined) dialogOpen[scenario.id] = true
  if (!fieldValues[scenario.id]) {
    fieldValues[scenario.id] = Object.fromEntries((scenario.fields || []).map(field => [field.id, field.value || '']))
  }
  if (!choiceValues[scenario.id] && scenario.choiceControl) {
    const initial = scenario.choiceControl.initialChecked
    choiceValues[scenario.id] = Array.isArray(initial) ? [...initial] : String(initial || '')
  }
  if (rateValues[scenario.id] === undefined && scenario.rateControl) {
    rateValues[scenario.id] = Math.max(0, Number(scenario.rateControl.initialValue) || 0)
  }
  if (sliderValues[scenario.id] === undefined && scenario.sliderControl) {
    sliderValues[scenario.id] = sliderInitialValue(scenario)
  }
  if (dateValues[scenario.id] === undefined && scenario.dateControl) {
    dateValues[scenario.id] = scenario.dateControl.initialValue || ''
  }
  if (autocompleteValues[scenario.id] === undefined && scenario.autocompleteControl) {
    autocompleteValues[scenario.id] = scenario.autocompleteControl.initialValue || ''
  }
  if (inputNumberValues[scenario.id] === undefined && scenario.inputNumberControl) {
    inputNumberValues[scenario.id] = inputNumberInitialValue(scenario)
  }
  if (switchValues[scenario.id] === undefined && scenario.switchControl) {
    switchValues[scenario.id] = Boolean(scenario.switchControl.initialValue)
  }
  if (timeValues[scenario.id] === undefined && scenario.timeControl) {
    timeValues[scenario.id] = scenario.timeControl.initialValue || ''
  }
  if (uploadValues[scenario.id] === undefined && scenario.uploadControl) {
    uploadValues[scenario.id] = scenario.uploadControl.initialValue || ''
  }
  if (tabsValues[scenario.id] === undefined && scenario.tabsControl) {
    tabsValues[scenario.id] = scenario.tabsControl.initialValue
  }
  if (popoverOpen[scenario.id] === undefined && scenario.popoverControl) {
    popoverOpen[scenario.id] = Boolean(scenario.popoverControl.initialOpen)
  }
}

function phaseFor(scenario: ConfiguredDemoBehaviorScenario): ScenarioPhase {
  ensureScenario(scenario)
  return phases[scenario.id] || 'idle'
}

function dialogOpenFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return dialogOpen[scenario.id] !== false
}

function valuesFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return fieldValues[scenario.id]!
}

function tabsItemsFor(scenario: ConfiguredDemoBehaviorScenario) {
  return scenario.tabsControl?.tabs || []
}

function tabsValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return tabsValues[scenario.id] || tabsItemsFor(scenario)[0]?.id || ''
}

function updateTabsValue(scenario: ConfiguredDemoBehaviorScenario, value: string) {
  const control = scenario.tabsControl
  if (!control || phaseFor(scenario) !== 'idle' || control.readonly) return
  tabsValues[scenario.id] = value
  const target = control.targetValue || tabsItemsFor(scenario)[1]?.id
  if (value === target) runScenario(scenario)
}

function selectedChoice(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  const value = choiceValues[scenario.id]
  return Array.isArray(value) ? value[0] || '' : value || ''
}

function selectedChoices(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  const value = choiceValues[scenario.id]
  return Array.isArray(value) ? value : value ? [value] : []
}

function selectedChoiceLabels(scenario: ConfiguredDemoBehaviorScenario) {
  const ids = selectedChoices(scenario)
  return (scenario.choiceControl?.options || []).filter(option => ids.includes(option.id)).map(option => option.label)
}

function updateChoice(scenario: ConfiguredDemoBehaviorScenario, optionId: string) {
  if (!scenario.choiceControl || phaseFor(scenario) === 'processing') return
  if (scenario.choiceControl.type === 'checkbox') {
    const current = selectedChoices(scenario)
    choiceValues[scenario.id] = current.includes(optionId) ? current.filter(value => value !== optionId) : [...current, optionId]
  } else choiceValues[scenario.id] = optionId
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function choiceMissing(scenario: ConfiguredDemoBehaviorScenario) {
  return Boolean(scenario.choiceControl?.required !== false && scenario.choiceControl && selectedChoices(scenario).length === 0)
}

function rateValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return rateValues[scenario.id] || 0
}

function updateRateValue(scenario: ConfiguredDemoBehaviorScenario, value: number) {
  if (!scenario.rateControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  rateValues[scenario.id] = value
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function rateMissing(scenario: ConfiguredDemoBehaviorScenario) {
  return Boolean(scenario.rateControl?.required !== false && scenario.rateControl && rateValueFor(scenario) < 1)
}

function sliderMinFor(scenario: ConfiguredDemoBehaviorScenario) {
  return Number.isFinite(scenario.sliderControl?.min) ? Number(scenario.sliderControl?.min) : 0
}

function sliderMaxFor(scenario: ConfiguredDemoBehaviorScenario) {
  return Math.max(sliderMinFor(scenario), Number.isFinite(scenario.sliderControl?.max) ? Number(scenario.sliderControl?.max) : 100)
}

function sliderStepFor(scenario: ConfiguredDemoBehaviorScenario) {
  return Math.max(0.0001, Number.isFinite(scenario.sliderControl?.step) ? Number(scenario.sliderControl?.step) : 1)
}

function sliderInitialValue(scenario: ConfiguredDemoBehaviorScenario) {
  const value = Number(scenario.sliderControl?.initialValue)
  return Math.min(sliderMaxFor(scenario), Math.max(sliderMinFor(scenario), Number.isFinite(value) ? value : sliderMinFor(scenario)))
}

function sliderValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  const value = Number(sliderValues[scenario.id])
  return Math.min(sliderMaxFor(scenario), Math.max(sliderMinFor(scenario), Number.isFinite(value) ? value : sliderInitialValue(scenario)))
}

function sliderValueText(scenario: ConfiguredDemoBehaviorScenario) {
  return `${sliderValueFor(scenario)}${scenario.sliderControl?.unit || ''}`
}

function updateSliderValue(scenario: ConfiguredDemoBehaviorScenario, value: number) {
  if (!scenario.sliderControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  sliderValues[scenario.id] = Math.min(sliderMaxFor(scenario), Math.max(sliderMinFor(scenario), Number(value) || sliderMinFor(scenario)))
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function sliderStateLabel(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return `正在保存 ${sliderValueText(scenario)}`
  if (phase === 'success') return resultFor(scenario) || `已保存 ${sliderValueText(scenario)}`
  if (phase === 'failure') return `保存失败，保留 ${sliderValueText(scenario)}，可以重试`
  return `当前值 ${sliderValueText(scenario)}，可拖动调整`
}

function dateValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return dateValues[scenario.id] || ''
}

function updateDateValue(scenario: ConfiguredDemoBehaviorScenario, value: string) {
  if (!scenario.dateControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  dateValues[scenario.id] = value
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function dateMissing(scenario: ConfiguredDemoBehaviorScenario) {
  return Boolean(scenario.dateControl?.required !== false && scenario.dateControl && !dateValueFor(scenario))
}

function autocompleteValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return autocompleteValues[scenario.id] || ''
}

function updateAutocompleteValue(scenario: ConfiguredDemoBehaviorScenario, value: string) {
  if (!scenario.autocompleteControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  autocompleteValues[scenario.id] = value
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function autocompleteOptions(scenario: ConfiguredDemoBehaviorScenario) {
  return (scenario.autocompleteControl?.options || []).map(option => ({ value: option.id, label: option.label, detail: option.detail }))
}

function inputNumberMinFor(scenario: ConfiguredDemoBehaviorScenario) {
  return Math.ceil(Number.isFinite(scenario.inputNumberControl?.min) ? Number(scenario.inputNumberControl?.min) : 1)
}

function inputNumberMaxFor(scenario: ConfiguredDemoBehaviorScenario) {
  return Math.max(inputNumberMinFor(scenario), Math.floor(Number.isFinite(scenario.inputNumberControl?.max) ? Number(scenario.inputNumberControl?.max) : 20))
}

function inputNumberInitialValue(scenario: ConfiguredDemoBehaviorScenario) {
  const value = Number(scenario.inputNumberControl?.initialValue)
  return Math.min(inputNumberMaxFor(scenario), Math.max(inputNumberMinFor(scenario), Number.isFinite(value) ? Math.round(value) : inputNumberMinFor(scenario)))
}

function inputNumberValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return inputNumberValues[scenario.id] ?? inputNumberInitialValue(scenario)
}

function updateInputNumberValue(scenario: ConfiguredDemoBehaviorScenario, value: number) {
  if (!scenario.inputNumberControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  inputNumberValues[scenario.id] = Math.min(inputNumberMaxFor(scenario), Math.max(inputNumberMinFor(scenario), Math.round(value)))
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function switchValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return Boolean(switchValues[scenario.id])
}

function updateSwitchValue(scenario: ConfiguredDemoBehaviorScenario, value: boolean) {
  if (!scenario.switchControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  switchValues[scenario.id] = value
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function timeValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return timeValues[scenario.id] || ''
}

function updateTimeValue(scenario: ConfiguredDemoBehaviorScenario, value: string) {
  if (!scenario.timeControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  timeValues[scenario.id] = value
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function uploadValueFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return uploadValues[scenario.id] || ''
}

function updateUploadValue(scenario: ConfiguredDemoBehaviorScenario, value: string) {
  if (!scenario.uploadControl || phaseFor(scenario) === 'processing' || phaseFor(scenario) === 'success') return
  uploadValues[scenario.id] = value
  if (phaseFor(scenario) === 'failure') phases[scenario.id] = 'idle'
}

function uploadStatus(scenario: ConfiguredDemoBehaviorScenario): 'idle' | 'processing' | 'success' | 'error' {
  const phase = phaseFor(scenario)
  return phase === 'failure' ? 'error' : phase
}

function uploadProgress(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return 62
  if (phase === 'success') return 100
  return scenario.uploadControl?.progress ?? null
}

function uploadStatusLabel(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return '正在上传'
  if (phase === 'success') return '上传完成'
  if (phase === 'failure') return '上传失败'
  return scenario.uploadControl?.statusLabel || ''
}

function uploadStatusMessage(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return '文件正在上传，暂时不能重复操作。'
  if (phase === 'success') return '文件已上传，可以继续下一步。'
  if (phase === 'failure') return '上传失败，文件仍保留，可以重试。'
  return scenario.uploadControl?.statusMessage || ''
}

function inputMissing(scenario: ConfiguredDemoBehaviorScenario) {
  const autocompleteMissing = Boolean(scenario.autocompleteControl?.required !== false && scenario.autocompleteControl && !autocompleteValueFor(scenario))
  const timeMissing = Boolean(scenario.timeControl?.required !== false && scenario.timeControl && !timeValueFor(scenario))
  const uploadMissing = Boolean(scenario.uploadControl?.required !== false && scenario.uploadControl && !uploadValueFor(scenario))
  const switchMissing = Boolean(scenario.switchControl?.required === true && scenario.switchControl && !switchValueFor(scenario))
  const fieldsMissing = (scenario.fields || []).some(field => field.required === true && !String(valuesFor(scenario)[field.id] || '').trim())
  return choiceMissing(scenario) || rateMissing(scenario) || dateMissing(scenario) || autocompleteMissing || timeMissing || uploadMissing || switchMissing || fieldsMissing
}

function rateStateLabel(scenario: ConfiguredDemoBehaviorScenario) {
  const value = rateValueFor(scenario)
  const phase = phaseFor(scenario)
  if (phase === 'processing') return `正在提交 ${value} 星`
  if (phase === 'success') return `已提交 ${value} 星`
  if (phase === 'failure') return '提交失败，可以重新选择后重试'
  return value ? `当前选择：${value} 星` : '请选择 1–5 星'
}

function resultFor(scenario: ConfiguredDemoBehaviorScenario) {
  const value = scenario.sliderControl
    ? sliderValueText(scenario)
    : scenario.rateControl
      ? `${rateValueFor(scenario)} 星`
      : scenario.dateControl
        ? dateValueFor(scenario)
          : scenario.autocompleteControl
            ? autocompleteValueFor(scenario)
            : scenario.inputNumberControl
            ? `${inputNumberValueFor(scenario)}${scenario.inputNumberControl.unit ? ` ${scenario.inputNumberControl.unit}` : ''}`
            : scenario.switchControl
              ? (switchValueFor(scenario) ? '已开启' : '已关闭')
              : scenario.timeControl
                ? timeValueFor(scenario)
                : scenario.uploadControl
                  ? uploadValueFor(scenario)
                  : ''
  return interpolateCopy(scenario.result, scenario, value)
}

function feedbackFor(scenario: ConfiguredDemoBehaviorScenario) {
  return interpolateCopy(scenario.feedback[phaseFor(scenario)], scenario)
}

function interpolateCopy(copy: string | undefined, scenario: ConfiguredDemoBehaviorScenario, value = '') {
  return String(copy || '')
    .replace(/\{\{value\}\}/g, value || (scenario.sliderControl ? sliderValueText(scenario) : ''))
    .replace(/\{\{date\}\}/g, dateValueFor(scenario))
}

function actionLabel(scenario: ConfiguredDemoBehaviorScenario) {
  const phase = phaseFor(scenario)
  if (phase === 'processing') return scenario.action.processingLabel || '处理中…'
  if (phase === 'success') return scenario.action.successLabel || '已完成'
  if (phase === 'failure') return scenario.action.retryLabel || '重试'
  return scenario.action.label
}

function actionVariant(scenario: ConfiguredDemoBehaviorScenario): 'primary' | 'danger' {
  return scenario.action.tone === 'danger' || modeFor(scenario) === 'dialog'
    ? 'danger'
    : 'primary'
}

function popoverOpenFor(scenario: ConfiguredDemoBehaviorScenario) {
  ensureScenario(scenario)
  return Boolean(popoverOpen[scenario.id])
}

function updatePopoverOpen(scenario: ConfiguredDemoBehaviorScenario, value: boolean) {
  if (!scenario.popoverControl) return
  popoverOpen[scenario.id] = value
  phases[scenario.id] = value ? 'success' : 'idle'
}

function closePopover(scenario: ConfiguredDemoBehaviorScenario) {
  updatePopoverOpen(scenario, false)
}

function clearScenario(scenario: ConfiguredDemoBehaviorScenario) {
  const timer = timers.get(scenario.id)
  if (timer) clearTimeout(timer)
  timers.delete(scenario.id)
  messages.get(scenario.id)?.destroy()
  messages.delete(scenario.id)
}

function showMessage(scenario: ConfiguredDemoBehaviorScenario, type: 'loading' | 'success' | 'error') {
  clearScenarioMessage(scenario)
  const content = feedbackFor(scenario)
  const message = type === 'loading'
    ? appMessage.loading(content, { title: '正在处理', closable: true })
    : type === 'success'
      ? appMessage.success(content, { title: '操作完成' })
      : appMessage.error(content, { title: '操作未完成' })
  messages.set(scenario.id, message)
}

function clearScenarioMessage(scenario: ConfiguredDemoBehaviorScenario) {
  messages.get(scenario.id)?.destroy()
  messages.delete(scenario.id)
}

function runScenario(scenario: ConfiguredDemoBehaviorScenario) {
  const current = phaseFor(scenario)
  if (current === 'processing' || current === 'success' || inputMissing(scenario)) return
  const shouldSucceed = current === 'failure' && scenario.retryToSuccess ? true : scenario.outcome !== 'failure'
  phases[scenario.id] = 'processing'
  showMessage(scenario, 'loading')
  timers.set(scenario.id, setTimeout(() => {
    phases[scenario.id] = shouldSucceed ? 'success' : 'failure'
    showMessage(scenario, shouldSucceed ? 'success' : 'error')
    timers.delete(scenario.id)
  }, Math.min(1600, Math.max(260, Number(scenario.durationMs) || 680))))
}

function dismissDialog(scenario: ConfiguredDemoBehaviorScenario) {
  if (phaseFor(scenario) === 'processing') return
  clearScenario(scenario)
  phases[scenario.id] = 'idle'
  dialogOpen[scenario.id] = false
}

function openDialog(scenario: ConfiguredDemoBehaviorScenario) {
  clearScenario(scenario)
  phases[scenario.id] = 'idle'
  dialogOpen[scenario.id] = true
}

function resetScenario(scenario: ConfiguredDemoBehaviorScenario) {
  clearScenario(scenario)
  phases[scenario.id] = 'idle'
  dialogOpen[scenario.id] = modeFor(scenario) === 'dialog'
  fieldValues[scenario.id] = Object.fromEntries((scenario.fields || []).map(field => [field.id, field.value || '']))
  if (scenario.choiceControl) {
    const initial = scenario.choiceControl.initialChecked
    choiceValues[scenario.id] = Array.isArray(initial) ? [...initial] : String(initial || '')
  }
  if (scenario.rateControl) rateValues[scenario.id] = Math.max(0, Number(scenario.rateControl.initialValue) || 0)
  if (scenario.sliderControl) sliderValues[scenario.id] = sliderInitialValue(scenario)
  if (scenario.dateControl) dateValues[scenario.id] = scenario.dateControl.initialValue || ''
  if (scenario.autocompleteControl) autocompleteValues[scenario.id] = scenario.autocompleteControl.initialValue || ''
  if (scenario.inputNumberControl) inputNumberValues[scenario.id] = inputNumberInitialValue(scenario)
  if (scenario.switchControl) switchValues[scenario.id] = Boolean(scenario.switchControl.initialValue)
  if (scenario.timeControl) timeValues[scenario.id] = scenario.timeControl.initialValue || ''
  if (scenario.uploadControl) uploadValues[scenario.id] = scenario.uploadControl.initialValue || ''
  if (scenario.tabsControl) tabsValues[scenario.id] = scenario.tabsControl.initialValue
  if (scenario.popoverControl) popoverOpen[scenario.id] = Boolean(scenario.popoverControl.initialOpen)
}

onBeforeUnmount(() => {
  props.scenarios.forEach(clearScenario)
})
</script>

<style scoped>
.configured-behavior-choice { display: grid; gap: 7px; margin: 14px 0 0; padding: 0; border: 0; }
.configured-behavior-choice legend { margin-bottom: 2px; color: var(--ui-text); font-size: 12px; font-weight: 800; }
.configured-behavior-choice__option { display: grid; grid-template-columns: 20px minmax(0, 1fr); align-items: center; gap: 9px; min-height: 44px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 8px 10px; cursor: pointer; }
.configured-behavior-choice__option:has(:checked) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.configured-behavior-choice__option > span:last-child { display: grid; min-width: 0; gap: 2px; }
.configured-behavior-choice__option strong { color: var(--ui-text); font-size: 13px; }
.configured-behavior-choice__option small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.4; }
.configured-behavior-choice__result { margin-top: 10px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 9px 10px; color: var(--ui-text-muted); font-size: 12px; font-weight: 700; }
.configured-behavior-popover { display: grid; gap: 10px; margin-top: 2px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; transition: border-color .18s ease, background .18s ease; }
.configured-behavior-popover.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.configured-behavior-popover__panel { display: grid; gap: 8px; min-width: min(260px, calc(100vw - 48px)); padding: 14px; }
.configured-behavior-popover__panel > div { display: grid; gap: 3px; }
.configured-behavior-popover__panel span { color: var(--ui-action); font-size: 10px; font-weight: 800; }
.configured-behavior-popover__panel strong { color: var(--ui-text); font-size: 14px; }
.configured-behavior-popover__panel p { margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
.configured-behavior-popover__result { margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
.configured-behavior-rate { display: grid; gap: 8px; margin-top: 14px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 12px 14px; }
.configured-behavior-badge { display: grid; gap: 12px; margin-top: 2px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 16px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.configured-behavior-badge__header { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 14px; }
.configured-behavior-badge__header > div { display: grid; min-width: 0; gap: 3px; }
.configured-behavior-badge__header span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.configured-behavior-badge__header strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 18px; line-height: 1.25; }
.configured-behavior-badge__context { display: grid; gap: 3px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 10px 12px; }
.configured-behavior-badge__context strong { color: var(--ui-text); font-size: 13px; }
.configured-behavior-badge__context small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.configured-behavior-badge.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.configured-behavior-badge.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.configured-behavior-badge.is-failure { border-color: color-mix(in srgb, var(--ui-danger) 52%, var(--ui-border)); }
.configured-behavior-avatar { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 14px; margin-top: 2px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 16px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.configured-behavior-avatar__copy { display: grid; min-width: 0; gap: 3px; }
.configured-behavior-avatar__copy span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.configured-behavior-avatar__copy strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 18px; line-height: 1.25; }
.configured-behavior-avatar__copy small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.configured-behavior-avatar.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.configured-behavior-avatar.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.configured-behavior-avatar.is-failure { border-color: color-mix(in srgb, var(--ui-danger) 52%, var(--ui-border)); }
.configured-behavior-statistic { display: grid; width: min(100%, 560px); gap: 12px; margin: 2px auto 0; }
.configured-behavior-statistic :deep(.ui-statistic) { transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.configured-behavior-statistic.is-processing :deep(.ui-statistic) { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.configured-behavior-statistic.is-success :deep(.ui-statistic) { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.configured-behavior-statistic.is-failure :deep(.ui-statistic) { border-color: color-mix(in srgb, var(--ui-danger) 52%, var(--ui-border)); }
.configured-behavior-tabs { width: min(100%, 680px); margin: 2px auto 0; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: clamp(14px, 3vw, 20px); transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.configured-behavior-tabs.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.configured-behavior-tabs.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.configured-behavior-rate__label { color: var(--ui-text); font-size: 12px; font-weight: 800; }
.configured-behavior-rate__result { color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
.configured-behavior-slider { display: grid; gap: 10px; margin-top: 14px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 13px 14px; }
.configured-behavior-slider__state { color: var(--ui-text-muted); font-size: 12px; font-weight: var(--font-weight-semibold); line-height: 1.5; }
.configured-behavior-slider__state.is-processing { color: var(--ui-action); }
.configured-behavior-slider__state.is-success { color: var(--ui-success); }
.configured-behavior-slider__state.is-failure { color: var(--ui-danger); }
.configured-behavior-date { display: grid; gap: 8px; width: min(100%, 360px); margin: 14px auto 0; }
.configured-behavior-date__label { color: var(--ui-text); font-size: 12px; font-weight: 800; }
.configured-behavior-date__result { color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
@media (max-width: 480px) {
  .configured-behavior-avatar { grid-template-columns: auto minmax(0, 1fr); gap: 10px; padding: 13px; }
  .configured-behavior-avatar :deep(.ui-badge) { grid-column: 2; justify-self: start; }
}
</style>
