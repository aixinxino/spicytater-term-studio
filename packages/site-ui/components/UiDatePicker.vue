<template>
  <div
    ref="rootRef"
    class="ui-date-picker"
    :class="{ 'ui-date-picker--disabled': disabled, 'ui-date-picker--readonly': readonly }"
    v-bind="$attrs"
    @keydown="handleKeydown"
  >
    <UiPopover
      v-model:show="open"
      trigger="click"
      placement="bottom-start"
      role="dialog"
      :aria-label="dialogLabel"
      :disabled="disabled || readonly"
      panel-class="ui-date-picker__popover"
      @open="handleOpen"
    >
      <template #trigger>
        <UiButton
          :id="triggerId"
          class="ui-date-picker__trigger"
          variant="secondary"
          block
          :disabled="disabled"
          :aria-readonly="readonly || undefined"
          aria-haspopup="dialog"
          data-date-part="action"
        >
          <template #icon>
            <CalendarDays aria-hidden="true" />
          </template>
          <span class="ui-date-picker__trigger-value" data-date-part="value">
            {{ formattedValue || placeholder }}
          </span>
          <template #trailing>
            <ChevronDown class="ui-date-picker__chevron" :class="{ 'is-open': open }" aria-hidden="true" />
          </template>
        </UiButton>
      </template>

      <div class="ui-date-picker__panel">
        <div class="ui-date-picker__header">
          <UiIconButton
            label="上一个月"
            title="上一个月"
            variant="secondary"
            size="sm"
            :disabled="!canMoveMonth(-1)"
            @click.stop="moveMonth(-1)"
          >
            <ChevronLeft aria-hidden="true" />
          </UiIconButton>
          <strong data-date-part="value">{{ monthLabel }}</strong>
          <UiIconButton
            label="下一个月"
            title="下一个月"
            variant="secondary"
            size="sm"
            :disabled="!canMoveMonth(1)"
            @click.stop="moveMonth(1)"
          >
            <ChevronRight aria-hidden="true" />
          </UiIconButton>
        </div>
        <div class="ui-date-picker__weekdays" aria-hidden="true">
          <span v-for="weekday in weekdays" :key="weekday">{{ weekday }}</span>
        </div>
        <div
          class="ui-date-picker__grid"
          role="grid"
          :aria-label="`${monthLabel}日期`"
          data-date-part="action"
        >
          <span
            v-for="(cell, index) in calendarCells"
            :key="cell?.value || `empty-${index}`"
            class="ui-date-picker__cell"
          >
            <UiButton
              v-if="cell"
              :id="dayId(cell.value)"
              class="ui-date-picker__day"
              variant="text"
              size="sm"
              :disabled="cell.disabled"
              :aria-label="cell.ariaLabel"
              :aria-pressed="modelValue === cell.value"
              :data-date="cell.value"
              @click.stop="selectDate(cell.value)"
              @keydown.stop="handleDayKeydown($event, cell.value)"
            >
              {{ cell.day }}
            </UiButton>
          </span>
        </div>
        <p class="ui-date-picker__hint" data-date-part="feedback">
          {{ formattedValue ? `已选 ${formattedValue}` : helperText }}
        </p>
      </div>
    </UiPopover>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch, useId } from 'vue'
import CalendarDays from 'lucide-vue-next/dist/esm/icons/calendar-days.js'
import ChevronDown from 'lucide-vue-next/dist/esm/icons/chevron-down.js'
import ChevronLeft from 'lucide-vue-next/dist/esm/icons/chevron-left.js'
import ChevronRight from 'lucide-vue-next/dist/esm/icons/chevron-right.js'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '选择日期' },
  placeholder: { type: String, default: '选择日期' },
  helperText: { type: String, default: '选择一个可用日期。' },
  minDate: { type: String, default: '' },
  maxDate: { type: String, default: '' },
  disabledDates: { type: Array, default: () => [] },
  initialMonth: { type: String, default: '2026-08' },
  disabled: Boolean,
  readonly: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change', 'open', 'close'])

const rootRef = ref(null)
const open = ref(false)
const currentMonth = ref(normalizeMonth(props.initialMonth))
const triggerId = `date-picker-${useId()}`
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const dialogLabel = computed(() => `${props.label}日历`)
const formattedValue = computed(() => formatDateLabel(props.modelValue))
const monthLabel = computed(() => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  return `${year} 年 ${month} 月`
})
const calendarCells = computed(() => buildCalendarCells(currentMonth.value))

function normalizeMonth(value) {
  return /^\d{4}-\d{2}$/.test(value) ? value : '2026-08'
}

function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

function formatDateLabel(value) {
  const date = parseDate(value)
  return date ? `${date.year} 年 ${date.month} 月 ${date.day} 日` : ''
}

function monthToNumber(value) {
  const [year, month] = normalizeMonth(value).split('-').map(Number)
  return year * 12 + month - 1
}

function numberToMonth(value) {
  const year = Math.floor(value / 12)
  const month = (value % 12) + 1
  return `${year}-${String(month).padStart(2, '0')}`
}

function dateToNumber(value) {
  const date = parseDate(value)
  return date ? date.year * 372 + date.month * 31 + date.day : null
}

function dateLabel(value) {
  const date = parseDate(value)
  return date ? `${date.month} 月 ${date.day} 日` : value
}

function isDisabledDate(value) {
  const numeric = dateToNumber(value)
  if (numeric === null) return true
  const min = dateToNumber(props.minDate)
  const max = dateToNumber(props.maxDate)
  return (min !== null && numeric < min)
    || (max !== null && numeric > max)
    || props.disabledDates.includes(value)
}

function buildCalendarCells(month) {
  const [year = 2026, monthNumber = 8] = month.split('-').map(Number)
  const firstWeekday = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay()
  const dayCount = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const cells = Array.from({ length: firstWeekday }, () => null)
  for (let day = 1; day <= dayCount; day += 1) {
    const value = `${year}-${String(monthNumber).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const disabled = isDisabledDate(value)
    cells.push({
      value,
      day,
      disabled,
      ariaLabel: `${dateLabel(value)}${disabled ? '，不可选' : ''}`,
    })
  }
  while (cells.length % 7) cells.push(null)
  return cells
}

function monthBounds() {
  return {
    min: props.minDate ? props.minDate.slice(0, 7) : '',
    max: props.maxDate ? props.maxDate.slice(0, 7) : '',
  }
}

function canMoveMonth(delta) {
  const target = monthToNumber(currentMonth.value) + delta
  const bounds = monthBounds()
  return (!bounds.min || target >= monthToNumber(bounds.min))
    && (!bounds.max || target <= monthToNumber(bounds.max))
}

function moveMonth(delta) {
  if (!canMoveMonth(delta)) return
  currentMonth.value = numberToMonth(monthToNumber(currentMonth.value) + delta)
}

function handleOpen() {
  const selectedMonth = props.modelValue ? props.modelValue.slice(0, 7) : ''
  if (selectedMonth) currentMonth.value = normalizeMonth(selectedMonth)
  emit('open')
}

function selectDate(value) {
  if (isDisabledDate(value) || props.disabled || props.readonly) return
  emit('update:modelValue', value)
  emit('change', value)
  open.value = false
  nextTick(() => rootRef.value?.querySelector<HTMLButtonElement>('.ui-date-picker__trigger')?.focus({ preventScroll: true }))
}

function dayId(value) {
  return `${triggerId}-${value}`
}

function shiftDate(value, amount) {
  const date = parseDate(value)
  if (!date) return ''
  const shifted = new Date(Date.UTC(date.year, date.month - 1, date.day + amount))
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`
}

function focusDate(value) {
  const date = parseDate(value)
  if (!date) return
  currentMonth.value = `${date.year}-${String(date.month).padStart(2, '0')}`
  nextTick(() => document.getElementById(dayId(value))?.focus({ preventScroll: true }))
}

function handleDayKeydown(event, value) {
  const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowDown' ? 7 : event.key === 'ArrowUp' ? -7 : 0
  if (offset) {
    event.preventDefault()
    focusDate(shiftDate(value, offset))
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    open.value = false
    nextTick(() => rootRef.value?.querySelector<HTMLButtonElement>('.ui-date-picker__trigger')?.focus({ preventScroll: true }))
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    open.value = false
  }
}

watch(() => props.modelValue, value => {
  if (value && !open.value) currentMonth.value = normalizeMonth(value.slice(0, 7))
})
</script>

<style scoped>
.ui-date-picker { display: block; width: 100%; min-width: 0; }
.ui-date-picker :deep(.ui-popover) { display: block; width: 100%; }
:global(.ui-date-picker__popover) {
  width: min(326px, calc(100vw - 20px));
  margin-top: 6px;
  padding: 12px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-card);
  background: var(--ui-surface);
}
.ui-date-picker__trigger { justify-content: space-between; text-align: left; }
.ui-date-picker--readonly :deep(.ui-date-picker__trigger) { cursor: default; }
.ui-date-picker__trigger-value { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-date-picker__chevron { flex: 0 0 auto; transition: transform .18s ease; }
.ui-date-picker__chevron.is-open { transform: rotate(180deg); }
.ui-date-picker__panel { display: grid; gap: 10px; min-width: 0; }
.ui-date-picker__header { display: grid; grid-template-columns: 34px minmax(0, 1fr) 34px; align-items: center; gap: 8px; }
.ui-date-picker__header strong { color: var(--ui-text); font-size: var(--ui-control-font-size-md); font-weight: var(--font-weight-bold); text-align: center; }
.ui-date-picker__header :deep(svg) { width: 15px; height: 15px; }
.ui-date-picker__weekdays, .ui-date-picker__grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
.ui-date-picker__weekdays { color: var(--ui-text-muted); font-size: var(--ui-control-font-size-sm); font-weight: var(--font-weight-semibold); text-align: center; }
.ui-date-picker__cell { min-width: 0; }
.ui-date-picker__day { width: 100%; min-width: 0; padding-inline: 0; color: var(--ui-text); font-size: var(--ui-control-font-size-sm); font-variant-numeric: tabular-nums; }
.ui-date-picker__day[aria-pressed='true'] { color: var(--ui-action); background: var(--ui-action-soft); border-color: var(--ui-action); }
.ui-date-picker__day:disabled { color: var(--ui-text-muted); }
.ui-date-picker__hint { margin: 0; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 8px 10px; color: var(--ui-text-muted); font-size: var(--ui-control-font-size-sm); line-height: 1.45; }
@media (max-width: 390px) {
  :global(.ui-date-picker__popover) { width: min(306px, calc(100vw - 20px)); }
  .ui-date-picker__weekdays, .ui-date-picker__grid { gap: 2px; }
}
@media (prefers-reduced-motion: reduce) {
  .ui-date-picker__chevron { transition: none; }
}
</style>
