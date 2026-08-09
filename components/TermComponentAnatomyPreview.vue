<template>
  <div
    class="term-anatomy-preview grid min-h-36 w-full place-items-center"
    :class="{ 'is-component-static': !interactive }"
    :inert="!interactive"
  >
    <UiButton
      v-if="kind === 'button'"
      type="button"
      data-anatomy-part="body"
      class="min-w-40"
      :class="activeKey === 'body' ? 'outline outline-[4px] outline-[color-mix(in_srgb,var(--ui-action)_30%,transparent)]' : ''"
      @click="clicked = true"
    >
      <template #icon><Save :size="16" aria-hidden="true" /></template>
      <span
        data-anatomy-part="label"
        class="rounded px-0.5 outline-offset-2 transition"
        :class="activeKey === 'label' ? 'outline outline-[3px] outline-white/75' : ''"
      >
        {{ label }}
      </span>
    </UiButton>
    <fieldset
      v-else-if="kind === 'radio'"
      data-anatomy-part="group"
      class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5"
      :class="activeKey === 'group' ? anatomyOutline : ''"
    >
      <legend class="px-1 text-base font-extrabold text-[var(--ui-text)]">{{ label }}</legend>
      <div class="mt-3 grid gap-2">
        <label
          v-for="option in radioOptions"
          :key="option.value"
          class="grid min-h-12 grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-2 transition has-[:checked]:border-[var(--ui-action)] has-[:checked]:bg-[var(--ui-action-soft)]"
          :class="interactive ? 'cursor-pointer' : 'cursor-default'"
        >
          <UiRadio
            :model-value="radioValue"
            :value="option.value"
            name="anatomy-delivery-speed"
            :aria-label="option.label"
            part="control"
            indicator-part="indicator"
            :indicator-class="activeKey === 'indicator' ? anatomyOutline : ''"
            :readonly="!interactive"
            @update:model-value="radioValue = String($event)"
          />
          <span
            data-anatomy-part="label"
            class="grid rounded outline-offset-2 transition"
            :class="activeKey === 'label' ? anatomyOutline : ''"
          >
            <strong class="text-sm text-[var(--ui-text)]">{{ option.label }}</strong>
            <small class="text-xs text-[var(--ui-text-muted)]">{{ option.helper }}</small>
          </span>
        </label>
      </div>
      <p
        data-anatomy-part="feedback"
        class="mt-3 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--ui-text-muted)] outline-offset-2 transition"
        :class="activeKey === 'feedback' ? anatomyOutline : ''"
      >当前选择：{{ selectedRadioLabel }}</p>
    </fieldset>
    <fieldset
      v-else-if="kind === 'checkbox'"
      data-anatomy-part="group"
      class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5"
      :class="activeKey === 'group' ? anatomyOutline : ''"
    >
      <legend class="px-1 text-base font-extrabold text-[var(--ui-text)]">{{ label }}</legend>
      <div class="mt-3 grid gap-2">
        <label
          v-for="option in checkboxOptions"
          :key="option.value"
          class="grid min-h-12 grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-2 transition"
          :class="interactive ? 'cursor-pointer' : 'cursor-default'"
        >
          <UiCheckbox
            :model-value="checkboxValues.includes(option.value)"
            :value="option.value"
            name="anatomy-picnic-items"
            :aria-label="option.label"
            part="control"
            indicator-part="indicator"
            :indicator-class="activeKey === 'indicator' ? anatomyOutline : ''"
            :readonly="!interactive"
            @update:model-value="toggleCheckboxValue(option.value)"
          />
          <span
            data-anatomy-part="label"
            class="grid rounded outline-offset-2 transition"
            :class="activeKey === 'label' ? anatomyOutline : ''"
          >
            <strong class="text-sm text-[var(--ui-text)]">{{ option.label }}</strong>
            <small class="text-xs text-[var(--ui-text-muted)]">{{ option.helper }}</small>
          </span>
        </label>
      </div>
      <p
        data-anatomy-part="feedback"
        class="mt-3 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--ui-text-muted)] outline-offset-2 transition"
        :class="activeKey === 'feedback' ? anatomyOutline : ''"
      >当前选择：{{ selectedCheckboxLabel }}</p>
    </fieldset>
    <div v-else-if="kind === 'tabs'" class="w-full max-w-lg text-left">
      <UiTabs
        v-model="anatomyTabsValue"
        :items="anatomyTabsItems"
        aria-label="课程详情标签页"
        :disabled="!interactive"
        :anatomy-parts="{ tablist: 'tablist', tab: 'tab', active: 'active', tabpanel: 'tabpanel' }"
      />
    </div>
    <div v-else-if="kind === 'select'" class="w-full max-w-sm text-left">
      <label
        data-anatomy-part="label"
        class="mb-2 block rounded px-1 text-sm font-extrabold text-[var(--ui-text)] outline-offset-2 transition"
        :class="activeKey === 'label' ? anatomyOutline : ''"
        for="anatomy-select-preview"
      >{{ label }}</label>
      <div
        data-anatomy-part="trigger"
        class="relative rounded-[var(--ui-radius-control)] outline-offset-2 transition focus-within:border-[var(--ui-action)] focus-within:ring-4 focus-within:ring-[color-mix(in_srgb,var(--ui-action)_14%,transparent)]"
        :class="activeKey === 'trigger' ? anatomyOutline : ''"
      >
        <div
          data-anatomy-part="value"
          class="rounded-[var(--ui-radius-control)] outline-offset-2 transition"
          :class="activeKey === 'value' ? anatomyOutline : ''"
        >
          <UiSelect
            id="anatomy-select-preview"
            v-model="selectValue"
            :options="selectOptions"
            :placeholder="placeholder"
            :placeholder-disabled="false"
            aria-label="配送城市"
          />
        </div>
      </div>
      <div
        data-anatomy-part="options"
        class="mt-2 flex flex-wrap gap-1.5 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs text-[var(--ui-text-muted)] outline-offset-2 transition"
        :class="activeKey === 'options' ? anatomyOutline : ''"
      >
        <span class="font-bold text-[var(--ui-text)]">展开后可选</span>
        <span v-for="option in selectOptions" :key="option.value">{{ option.label }}</span>
      </div>
      <p
        data-anatomy-part="feedback"
        class="mt-2 min-h-10 rounded-lg px-3 py-2 text-xs font-semibold leading-5 outline-offset-2 transition"
        :class="[
          activeKey === 'feedback' ? anatomyOutline : '',
          selectValue
            ? 'bg-[var(--ui-success-soft)] text-[var(--ui-success)]'
            : 'bg-[var(--ui-surface-muted)] text-[var(--ui-text-muted)]',
        ]"
        aria-live="polite"
      >{{ selectValue ? `当前选择：${selectedSelectLabel}` : '选择后，这里显示当前城市' }}</p>
    </div>
    <div v-else-if="kind === 'popover'" class="w-full max-w-md text-left">
      <UiPopover v-model:show="popoverAnatomyOpen" placement="bottom-start" role="dialog" aria-label="配送说明">
        <template #trigger>
          <UiButton data-anatomy-part="popover-trigger" type="button" variant="primary" :class="activeKey === 'trigger' ? anatomyOutline : ''">
            {{ label || '查看订单说明' }}
          </UiButton>
        </template>
        <div data-anatomy-part="popover-panel" class="grid min-w-[220px] gap-2 p-3">
          <div data-anatomy-part="popover-content" class="grid gap-1">
            <strong class="text-sm text-[var(--ui-text)]">配送说明</strong>
            <span class="text-xs leading-5 text-[var(--ui-text-muted)]">今天 18:30 前送达 · 满额免配送费</span>
          </div>
          <UiButton data-anatomy-part="popover-dismiss" type="button" size="sm" variant="secondary" @click="popoverAnatomyOpen = false">关闭说明</UiButton>
        </div>
      </UiPopover>
      <p class="mt-3 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]" aria-live="polite">{{ popoverAnatomyOpen ? '面板已展开；编号会跟随入口和 Teleport 面板' : '面板已关闭；再次点击入口可以打开' }}</p>
    </div>
    <div v-else-if="kind === 'date-picker' || (kind === 'form-control' && variant === 'date-picker')" class="w-full max-w-md text-left">
      <label data-anatomy-part="label" class="mb-2 block rounded px-1 text-sm font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">预约日期</label>
      <div data-anatomy-part="control" class="rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 outline-offset-2 transition" :class="activeKey === 'control' ? anatomyOutline : ''">
        <UiDatePicker
          v-model="datePickerAnatomyValue"
          label="预约日期"
          placeholder="选择日期"
          min-date="2026-08-08"
          max-date="2026-09-30"
          :disabled-dates="['2026-08-19', '2026-08-26']"
          :readonly="!interactive"
          aria-label="选择预约日期"
        />
      </div>
      <p data-anatomy-part="feedback" class="mt-3 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'feedback' ? anatomyOutline : ''" aria-live="polite">{{ datePickerAnatomyValue ? `当前选择：${datePickerAnatomyValue}` : '选择后，日期值会回到字段中' }}</p>
    </div>

    <div v-else-if="kind === 'time-picker' || (kind === 'form-control' && variant === 'time-picker')" class="w-full max-w-md text-left">
      <label data-anatomy-part="label" class="mb-2 block rounded px-1 text-sm font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">会议时间</label>
      <div data-anatomy-part="control" class="rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 outline-offset-2 transition" :class="activeKey === 'control' ? anatomyOutline : ''">
        <UiTimePicker v-model="anatomyTimeValueModel" label="会议时间" placeholder="选择时间" :readonly="!interactive" aria-label="选择会议时间" />
      </div>
      <p data-anatomy-part="feedback" class="mt-3 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'feedback' ? anatomyOutline : ''" aria-live="polite">{{ anatomyTimeValueModel ? `当前选择：${anatomyTimeValueModel}` : '选择时间后，完整时间值会回到字段中' }}</p>
    </div>

    <div v-else-if="kind === 'upload' || (kind === 'form-control' && variant === 'upload')" class="w-full max-w-md text-left">
      <div data-anatomy-part="control" class="outline-offset-2 transition" :class="activeKey === 'control' ? anatomyOutline : ''">
        <UiUpload
          v-model="uploadAnatomyFile"
          :label="label || '旅行照片'"
          placeholder="选择或拖放照片"
          button-label="选择照片"
          accept="image/jpeg,image/png"
          :readonly="!interactive"
          :status="uploadAnatomyProgress === 100 ? 'success' : uploadAnatomyFile ? 'processing' : 'idle'"
          :progress="uploadAnatomyFile ? uploadAnatomyProgress : null"
          :status-label="uploadAnatomyFile ? '文件状态' : ''"
          :status-message="uploadAnatomyFile ? `当前文件：${uploadAnatomyFile}` : '选择照片后，这里显示文件名和进度。'"
          aria-label="上传旅行照片"
        />
      </div>
      <div data-anatomy-part="action" class="mt-3 flex gap-2 outline-offset-2 transition" :class="activeKey === 'action' ? anatomyOutline : ''">
        <UiButton variant="secondary" size="sm" :disabled="!uploadAnatomyFile || !interactive" @click="completeAnatomyUpload">{{ uploadAnatomyProgress === 100 ? '已上传' : '模拟上传' }}</UiButton>
        <UiButton variant="text" size="sm" :disabled="!uploadAnatomyFile || !interactive" @click="removeAnatomyUpload">移除</UiButton>
      </div>
      <p data-anatomy-part="feedback" class="mt-3 rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'feedback' ? anatomyOutline : ''" aria-live="polite">{{ uploadAnatomyFile ? (uploadAnatomyProgress === 100 ? `当前文件：${uploadAnatomyFile}，上传完成` : `当前文件：${uploadAnatomyFile}，等待上传`) : '选择照片后，这里显示文件名、进度和结果。' }}</p>
    </div>

    <article v-else-if="kind === 'profile-page'" class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="label" class="flex items-start justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-sm font-extrabold text-[var(--ui-text)]">个人资料</strong><small class="text-xs text-[var(--ui-text-muted)]">正在修改昵称</small></span>
        <UserRound :size="18" class="shrink-0 text-[var(--ui-action)]" aria-hidden="true" />
      </header>
      <label data-anatomy-part="control" class="mt-3 grid gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 text-xs font-extrabold text-[var(--ui-text-muted)] outline-offset-2 transition focus-within:border-[var(--ui-action)] focus-within:ring-4 focus-within:ring-[color-mix(in_srgb,var(--ui-action)_14%,transparent)]" :class="activeKey === 'control' ? anatomyOutline : ''" for="anatomy-profile-input">
        昵称
        <UiInput id="anatomy-profile-input" v-model="inputValue" type="text" placeholder="阿青" aria-label="昵称" />
      </label>
      <UiButton data-anatomy-part="action" block class="mt-3" :class="activeKey === 'action' ? anatomyOutline : ''" @click="clicked = true">
        <template #icon><Save :size="16" aria-hidden="true" /></template>{{ clicked ? '已保存昵称' : '保存昵称' }}
      </UiButton>
      <p data-anatomy-part="feedback" class="mt-3 min-h-9 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'feedback' ? anatomyOutline : ''" aria-live="polite">{{ clicked ? `页面结果：${inputValue || '阿青'}` : '页面结果：尚未重新读取' }}</p>
    </article>
    <div v-else-if="kind === 'input'" class="w-full max-w-sm">
      <label data-anatomy-part="label" class="mb-2 block rounded px-1 text-sm font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''" for="anatomy-input-preview">{{ label }}</label>
      <div data-anatomy-part="field" class="relative grid min-h-12 grid-cols-[2.5rem_minmax(0,1fr)] items-center rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-sm outline-offset-2 transition focus-within:border-[var(--ui-action)] focus-within:ring-4 focus-within:ring-[color-mix(in_srgb,var(--ui-action)_14%,transparent)]" :class="activeKey === 'field' ? anatomyOutline : ''">
        <Mail
          data-anatomy-part="icon"
          :size="17"
          class="mx-auto rounded text-[var(--ui-text-muted)] outline-offset-2 transition"
          :class="activeKey === 'icon' ? anatomyOutline : ''"
          aria-hidden="true"
        />
        <UiInput id="anatomy-input-preview" v-model="inputValue" type="email" :placeholder="placeholder" aria-label="邮箱" />
      </div>
      <p data-anatomy-part="help" class="mt-2 rounded px-1 text-xs leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'help' ? anatomyOutline : ''">用于接收确认邮件，不会公开显示。</p>
      <p data-anatomy-part="error" class="mt-2 rounded px-1 text-xs leading-5 text-[var(--ui-danger)] outline-offset-2 transition" :class="activeKey === 'error' ? anatomyOutline : ''">错误时保留原文，并说明修正方式。</p>
    </div>
    <div v-else-if="kind === 'link'" class="grid w-full max-w-md gap-4 rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-5 text-left shadow-sm">
      <UiLink
        data-anatomy-part="label"
        href="#delivery-note"
        variant="inline"
        class="min-h-11 rounded-[var(--ui-radius-control)] px-3 text-base font-extrabold outline-offset-4 transition hover:bg-[var(--ui-action-soft)]"
        :class="activeKey === 'label' ? anatomyOutline : ''"
        disabled
      >
        <LinkIcon data-anatomy-part="icon" :size="18" aria-hidden="true" :class="activeKey === 'icon' ? anatomyOutline : ''" />
        {{ label }}
      </UiLink>
      <code data-anatomy-part="target" class="rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'target' ? anatomyOutline : ''">href="#delivery-note"</code>
      <p data-anatomy-part="focus" class="rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'focus' ? anatomyOutline : ''">按 Tab 可看到清晰焦点轮廓；组件示意不执行真实跳转。</p>
      <p id="delivery-note" data-anatomy-part="destination" class="rounded-lg bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-bold text-[var(--ui-text-muted)]">目标：配送说明所在位置</p>
      <p data-anatomy-part="feedback" class="rounded-lg px-3 py-2 text-xs leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'feedback' ? anatomyOutline : ''">到达反馈：由目标页面或位置提供</p>
    </div>
    <article v-else-if="kind === 'textarea'" class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 shadow-sm sm:p-5">
      <label data-anatomy-part="label" for="anatomy-textarea-preview" class="block rounded text-sm font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">客服体验反馈</label>
      <div data-anatomy-part="field" class="relative mt-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] outline-offset-2 transition focus-within:border-[var(--ui-action)] focus-within:ring-4 focus-within:ring-[color-mix(in_srgb,var(--ui-action)_14%,transparent)]" :class="activeKey === 'field' ? anatomyOutline : ''">
        <Mail data-anatomy-part="icon" :size="17" class="pointer-events-none absolute left-3 top-3.5 text-[var(--ui-text-muted)]" aria-hidden="true" />
        <UiTextarea id="anatomy-textarea-preview" v-model="textareaValue" rows="4" placeholder="请写下至少 8 个字" aria-describedby="anatomy-textarea-help" />
      </div>
      <div class="mt-2 flex items-start justify-between gap-3 text-xs leading-5">
        <p id="anatomy-textarea-help" data-anatomy-part="help" class="min-w-0 rounded px-1 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'help' ? anatomyOutline : ''">不要填写手机号等隐私信息。</p>
        <span data-anatomy-part="counter" class="shrink-0 rounded px-1 font-bold tabular-nums text-[var(--ui-action)] outline-offset-2 transition" :class="activeKey === 'counter' ? anatomyOutline : ''">{{ textareaValue.length }}/120</span>
      </div>
    </article>
    <TermFormControlSubject
      v-else-if="kind === 'form-control'"
      class="w-full max-w-lg"
      :item="{
        id: `anatomy-${variant}`,
        kind: variant,
        title: label,
        helper: '操作真实控件或悬浮说明，查看对应部位。',
        actionLabel: variant === 'slider' ? '应用音量' : '确认操作',
        initialValue: variant === 'slider' ? '30' : undefined,
        rangeLabel: variant === 'slider' ? '音量' : undefined,
        rangeMin: variant === 'slider' ? 0 : undefined,
        rangeMax: variant === 'slider' ? 100 : undefined,
        rangeStep: variant === 'slider' ? 10 : undefined,
        rangeUnit: variant === 'slider' ? '%' : undefined,
        rangeInitialValue: variant === 'slider' ? 30 : undefined,
      }"
      :kind="variant"
      :component-interactive="interactive"
      :active-key="activeKey"
      anatomy
    />
    <article v-else-if="kind === 'parcel-locker'" class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <h3 data-anatomy-part="page-title" class="rounded text-lg font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'page-title' ? anatomyOutline : ''">快递柜取件</h3>
      <div class="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <UiInput
          v-model="inputValue"
          data-anatomy-part="pickup-code"
          class="min-w-0"
          :class="activeKey === 'pickup-code' ? anatomyOutline : ''"
          :placeholder="placeholder"
          aria-label="取件码"
          @keydown.enter="clicked = Boolean(inputValue.trim())"
        />
        <UiButton data-anatomy-part="query-button" type="button" @click="clicked = Boolean(inputValue.trim())">查询</UiButton>
      </div>
      <p data-anatomy-part="package-result" class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 text-sm font-bold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'package-result' ? anatomyOutline : ''">{{ clicked ? '找到 1 个包裹 · A12 柜' : '尚未查询包裹' }}</p>
      <p data-anatomy-part="pickup-help" class="mt-2 rounded px-1 text-xs leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'pickup-help' ? anatomyOutline : ''">取件码来自到件通知；没有结果时请检查字母和数字。</p>
    </article>
    <article v-else-if="kind === 'product-card'" class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 shadow-sm">
      <div class="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3">
        <div data-anatomy-part="visual" class="grid size-18 place-items-center rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] text-[var(--ui-action)] outline-offset-2 transition" :class="activeKey === 'visual' ? anatomyOutline : ''">
          <ShoppingBag :size="26" aria-hidden="true" />
        </div>
        <div class="min-w-0">
          <small class="text-xs font-bold text-[var(--ui-action)]">今日精选</small>
          <h3 data-anatomy-part="title" class="mt-1 rounded text-base font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'title' ? anatomyOutline : ''">{{ label }}</h3>
          <p data-anatomy-part="meta" class="mt-1 rounded text-xs text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'meta' ? anatomyOutline : ''">轻便 · 可折叠 · ¥39</p>
        </div>
      </div>
      <UiButton data-anatomy-part="action" type="button" block class="mt-4" :class="activeKey === 'action' ? anatomyOutline : ''" @click="clicked = true">
        <template #icon><Check v-if="clicked" :size="16" aria-hidden="true" /></template>
        {{ clicked ? '已加入购物车' : '加入购物车' }}
      </UiButton>
    </article>
    <article v-else-if="kind === 'state-product'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 shadow-sm sm:p-5">
      <div class="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3">
        <div class="grid size-18 place-items-center rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] text-[var(--ui-action)]">
          <BookOpen :size="26" aria-hidden="true" />
        </div>
        <div class="min-w-0">
          <small class="text-[11px] font-extrabold text-[var(--ui-action)]">{{ label }}</small>
          <strong data-anatomy-part="title" class="mt-1 block rounded text-base font-bold leading-5 text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'title' ? anatomyOutline : ''">三分钟看懂 State</strong>
          <small data-anatomy-part="meta" class="mt-1 block rounded text-xs font-semibold leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'meta' ? anatomyOutline : ''">阅读 · 3 分钟</small>
        </div>
      </div>
      <div data-anatomy-part="value" class="mt-4 flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'value' ? anatomyOutline : ''">
        <span class="text-xs font-semibold text-[var(--ui-text-muted)]">当前状态</span>
        <UiBadge :tone="clicked ? 'success' : 'neutral'" variant="soft" size="sm">
          {{ clicked ? '已收藏' : '未收藏' }}
        </UiBadge>
      </div>
      <div data-anatomy-part="action" class="mt-3 rounded-[var(--ui-radius-control)] outline-offset-4 transition" :class="activeKey === 'action' ? anatomyOutline : ''">
        <UiButton block :variant="clicked ? 'success' : 'primary'" @click="clicked = !clicked">
          <template #icon>
            <Check v-if="clicked" :size="16" aria-hidden="true" />
            <Star v-else :size="16" aria-hidden="true" />
          </template>
          {{ clicked ? '已收藏' : '收藏文章' }}
        </UiButton>
      </div>
      <p data-anatomy-part="feedback" class="mt-3 min-h-9 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'feedback' ? anatomyOutline : ''" aria-live="polite">{{ clicked ? '收藏状态已保留，下次打开仍能找到这篇文章。' : '还没收藏，点击按钮开始保存。' }}</p>
    </article>
    <article v-else-if="kind === 'badge-status'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <div data-anatomy-part="context" class="grid gap-1 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'context' ? anatomyOutline : ''">
        <small class="text-[10px] font-extrabold uppercase tracking-[.12em] text-[var(--ui-action)]">订单处理状态</small>
        <p class="m-0 text-xs leading-5 text-[var(--ui-text-muted)]">短提示必须让用户知道它正在说明哪一个对象。</p>
      </div>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 py-3">
        <div data-anatomy-part="subject" class="grid min-w-0 gap-1 rounded outline-offset-2 transition" :class="activeKey === 'subject' ? anatomyOutline : ''">
          <strong class="truncate text-sm font-extrabold text-[var(--ui-text)]">订单 #2048</strong>
          <small class="text-xs text-[var(--ui-text-muted)]">普通快递 · 明天送达</small>
        </div>
        <div data-anatomy-part="badge" class="grid shrink-0 gap-1 rounded outline-offset-2 transition" :class="activeKey === 'badge' ? anatomyOutline : ''">
          <span data-anatomy-part="tone" class="rounded outline-offset-2 transition" :class="activeKey === 'tone' ? anatomyOutline : ''">
            <UiBadge tone="success" variant="soft" size="sm"><span data-anatomy-part="label" class="rounded outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">已发货</span></UiBadge>
          </span>
        </div>
      </div>
      <p class="mt-3 min-h-9 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]" aria-live="polite">徽章只提示当前事实，不替代订单标题，也不承担点击动作。</p>
    </article>
    <article v-else-if="kind === 'avatar-identity'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <div data-anatomy-part="context" class="grid gap-1 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'context' ? anatomyOutline : ''">
        <small class="text-[10px] font-extrabold uppercase tracking-[.12em] text-[var(--ui-action)]">团队评论</small>
        <p class="m-0 text-xs leading-5 text-[var(--ui-text-muted)]">头像要回到评论内容和作者关系里，才能知道它表示谁。</p>
      </div>
      <div class="mt-3 flex items-center gap-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3">
        <div data-anatomy-part="avatar" class="rounded-full outline-offset-2 transition" :class="activeKey === 'avatar' ? anatomyOutline : ''">
          <span data-anatomy-part="fallback" class="block rounded-full outline-offset-2 transition" :class="activeKey === 'fallback' ? anatomyOutline : ''"><UiAvatar fallback="LM" alt="林墨的头像" status="online" size="lg" /></span>
        </div>
        <div data-anatomy-part="name" class="grid min-w-0 gap-1 rounded outline-offset-2 transition" :class="activeKey === 'name' ? anatomyOutline : ''">
          <strong class="truncate text-sm font-extrabold text-[var(--ui-text)]">林墨</strong>
          <small class="text-xs text-[var(--ui-text-muted)]">产品设计 · 正在编辑</small>
        </div>
        <span data-anatomy-part="status" class="ml-auto shrink-0 rounded outline-offset-2 transition" :class="activeKey === 'status' ? anatomyOutline : ''"><UiBadge tone="success" variant="soft" size="sm">在线</UiBadge></span>
      </div>
      <p class="mt-3 min-h-9 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]" aria-live="polite">头像图片失败时仍保留 LM 首字母和替代文本，评论正文不被遮住。</p>
    </article>
    <article v-else-if="kind === 'descriptions-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <div data-anatomy-part="context" class="grid gap-1 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'context' ? anatomyOutline : ''">
        <small class="text-[10px] font-extrabold uppercase tracking-[.12em] text-[var(--ui-action)]">配送单详情</small>
        <p class="m-0 text-xs leading-5 text-[var(--ui-text-muted)]">这组字段共同描述同一个配送单，不是多条记录的比较表。</p>
      </div>
      <div data-anatomy-part="group" class="mt-3 rounded outline-offset-2 transition" :class="activeKey === 'group' ? anatomyOutline : ''">
        <UiDescriptions
          :items="[
            { key: 'recipient', label: '收件人', value: '阿宁' },
            { key: 'delivery', label: '配送方式', value: '顺丰 · 标准件' },
            { key: 'time', label: '送达时间', value: '今天 18:30 前' },
            { key: 'status', label: '当前状态', value: '待收货' },
          ]"
          layout="horizontal"
          aria-label="配送单字段"
        >
          <template #label="{ item }">
            <span data-anatomy-part="label" class="rounded outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">{{ item.label }}</span>
          </template>
          <template #value="{ item }">
            <strong data-anatomy-part="value" class="min-w-0 rounded outline-offset-2 transition" :class="activeKey === 'value' ? anatomyOutline : ''">{{ item.value }}</strong>
          </template>
        </UiDescriptions>
      </div>
      <div data-anatomy-part="divider" class="mt-3 flex items-center gap-2 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 outline-offset-2 transition" :class="activeKey === 'divider' ? anatomyOutline : ''"><span class="h-px flex-1 bg-[var(--ui-border)]"></span><small class="text-[10px] font-semibold text-[var(--ui-text-muted)]">每组标签和值保持对应</small><span class="h-px flex-1 bg-[var(--ui-border)]"></span></div>
      <p class="mt-3 min-h-9 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]" aria-live="polite">Descriptions 负责读取一个对象的字段摘要，不承担编辑、提交或多记录排序。</p>
    </article>
    <article v-else-if="kind === 'statistic-metric'" data-anatomy-part="container" class="w-full max-w-lg rounded-[var(--ui-radius-card)] text-left outline-offset-2 transition" :class="activeKey === 'container' ? anatomyOutline : ''">
      <UiStatistic label="今日完成" value="146" unit="项" trend="+12.8%" trend-label="较昨日" helper="学习节奏保持稳定，继续完成下一项。" aria-label="学习进度指标">
        <template #label="{ label: statisticLabel }">
          <span data-anatomy-part="label" class="rounded outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">{{ statisticLabel }}</span>
        </template>
        <template #value="{ value: statisticValue }">
          <strong data-anatomy-part="value" class="rounded outline-offset-2 transition" :class="activeKey === 'value' ? anatomyOutline : ''">{{ statisticValue }}</strong>
        </template>
        <template #unit="{ unit: statisticUnit }">
          <span data-anatomy-part="unit" class="rounded outline-offset-2 transition" :class="activeKey === 'unit' ? anatomyOutline : ''">{{ statisticUnit }}</span>
        </template>
        <template #trend="{ trend: statisticTrend, trendLabel: statisticTrendLabel }">
          <span data-anatomy-part="trend" class="rounded outline-offset-2 transition" :class="activeKey === 'trend' ? anatomyOutline : ''">↗ {{ statisticTrend }} <small>{{ statisticTrendLabel }}</small></span>
        </template>
        <template #helper="{ helper: statisticHelper }">
          <span data-anatomy-part="helper" class="rounded outline-offset-2 transition" :class="activeKey === 'helper' ? anatomyOutline : ''">{{ statisticHelper }}</span>
        </template>
      </UiStatistic>
    </article>
    <article v-else-if="kind === 'alert-banner'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <div data-anatomy-part="context" class="grid gap-1 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'context' ? anatomyOutline : ''">
        <small class="text-[10px] font-extrabold uppercase tracking-[.12em] text-[var(--ui-action)]">预订表单</small>
        <strong class="text-sm font-extrabold text-[var(--ui-text)]">周末民宿 · 2 晚</strong>
        <span class="text-xs text-[var(--ui-text-muted)]">提交前检查必填项</span>
      </div>
      <div class="mt-3 grid grid-cols-2 gap-2">
        <span data-anatomy-part="field" class="rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] px-3 py-2 outline-offset-2 transition" :class="activeKey === 'field' ? anatomyOutline : ''"><small class="block text-[10px] font-bold text-[var(--ui-text-muted)]">联系人</small><strong class="text-xs text-[var(--ui-text)]">阿宁</strong></span>
        <span data-anatomy-part="missing" class="rounded-[var(--ui-radius-control)] border border-dashed border-[var(--ui-warning)] bg-[var(--ui-surface-muted)] px-3 py-2 outline-offset-2 transition" :class="activeKey === 'missing' ? anatomyOutline : ''"><small class="block text-[10px] font-bold text-[var(--ui-warning)]">联系电话</small><strong class="text-xs text-[var(--ui-text-muted)]">尚未填写</strong></span>
      </div>
      <div data-anatomy-part="alert" class="mt-3 rounded outline-offset-2 transition" :class="activeKey === 'alert' ? anatomyOutline : ''">
        <UiAlert tone="warning" title="还缺少联系电话" message="填写后才能提交预订。"><template #icon><span>!</span></template></UiAlert>
      </div>
      <div data-anatomy-part="action" class="mt-3 rounded outline-offset-2 transition" :class="activeKey === 'action' ? anatomyOutline : ''">
        <UiButton type="button" size="sm" variant="text" @click="clicked = !clicked">{{ clicked ? '已定位缺失字段' : '查看缺失字段' }}</UiButton>
      </div>
    </article>
    <article v-else-if="kind === 'status-card'" class="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 shadow-sm">
      <header class="flex items-center gap-3">
        <span data-anatomy-part="indicator" class="grid size-10 place-items-center rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] text-[var(--ui-action)] outline-offset-2 transition" :class="activeKey === 'indicator' ? anatomyOutline : ''">
          <Check v-if="clicked" :size="19" aria-hidden="true" />
          <Clock3 v-else :size="19" aria-hidden="true" />
        </span>
        <span class="min-w-0">
          <strong data-anatomy-part="label" class="block rounded text-base font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">{{ label }}</strong>
          <small data-anatomy-part="message" class="mt-1 block rounded text-xs text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'message' ? anatomyOutline : ''">{{ clicked ? '结果已经保存，可以继续' : '等待用户完成操作' }}</small>
        </span>
      </header>
      <UiButton data-anatomy-part="action" type="button" block class="mt-4" :variant="clicked ? 'success' : 'primary'" :class="activeKey === 'action' ? anatomyOutline : ''" @click="clicked = !clicked">
        <template #icon><Check v-if="clicked" :size="16" aria-hidden="true" /></template>
        {{ clicked ? '已完成' : '确认更新' }}
      </UiButton>
    </article>
    <article v-else-if="kind === 'flex-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="container" class="flex items-start justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'container' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-sm font-extrabold text-[var(--ui-text)]">订单摘要容器</strong><small class="text-xs text-[var(--ui-text-muted)]">同一组卡片共享空间规则</small></span>
        <span class="rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">display: flex</span>
      </header>
      <div class="mt-3 grid grid-cols-3 gap-2 text-[10px] font-bold text-[var(--ui-text-muted)]">
        <span data-anatomy-part="direction" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'direction' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">方向</b><code>row</code></span>
        <span data-anatomy-part="gap" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'gap' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">间距</b><code>12px</code></span>
        <span data-anatomy-part="align" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'align' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">对齐</b><code>flex-start</code></span>
      </div>
      <div data-anatomy-part="items" class="mt-3 flex flex-wrap items-start gap-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'items' ? anatomyOutline : ''">
        <div v-for="item in [{ label: '菜品', value: '牛肉饭' }, { label: '配送', value: '18:30' }, { label: '金额', value: '¥32' }]" :key="item.label" class="min-w-0 flex-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3">
          <small class="block text-[10px] font-bold text-[var(--ui-action)]">{{ item.label }}</small><strong class="mt-1 block break-words text-sm font-extrabold text-[var(--ui-text)]">{{ item.value }}</strong>
        </div>
      </div>
      <p class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]">容器负责排列规则，卡片只是同级项目。</p>
    </article>
    <article v-else-if="kind === 'grid-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="container" class="flex items-start justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'container' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-sm font-extrabold text-[var(--ui-text)]">课程总览容器</strong><small class="text-xs text-[var(--ui-text-muted)]">同一组卡片共享行列轨道</small></span>
        <span class="rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">display: grid</span>
      </header>
      <div class="mt-3 grid grid-cols-3 gap-2 text-[10px] font-bold text-[var(--ui-text-muted)]">
        <span data-anatomy-part="columns" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'columns' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">列</b><code>2 × 1fr</code></span>
        <span data-anatomy-part="rows" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'rows' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">行</b><code>auto</code></span>
        <span data-anatomy-part="gap" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'gap' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">间距</b><code>12px</code></span>
      </div>
      <div data-anatomy-part="items" class="mt-3 grid grid-cols-2 gap-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'items' ? anatomyOutline : ''">
        <div v-for="item in [{ label: '课程', value: '网页基础' }, { label: '时长', value: '12 分钟' }, { label: '进度', value: '68%' }, { label: '待复习', value: '3 项' }]" :key="item.label" class="min-w-0 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3">
          <small class="block text-[10px] font-bold text-[var(--ui-action)]">{{ item.label }}</small><strong class="mt-1 block break-words text-sm font-extrabold text-[var(--ui-text)]">{{ item.value }}</strong>
        </div>
      </div>
      <p class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]">容器负责行列轨道，卡片只是占据网格单元。</p>
    </article>
    <article v-else-if="kind === 'responsive-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="container" class="flex items-start justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'container' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-sm font-extrabold text-[var(--ui-text)]">活动列表容器</strong><small class="text-xs text-[var(--ui-text-muted)]">同一组内容随宽度重排</small></span>
        <span class="rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">responsive</span>
      </header>
      <div class="mt-3 grid grid-cols-3 gap-2 text-[10px] font-bold text-[var(--ui-text-muted)]">
        <span data-anatomy-part="breakpoint" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'breakpoint' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">断点</b><code>≤720px</code></span>
        <span data-anatomy-part="fluid" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'fluid' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">宽度</b><code>fluid</code></span>
        <span data-anatomy-part="stack" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2 outline-offset-2 transition" :class="activeKey === 'stack' ? anatomyOutline : ''"><b class="text-[var(--ui-action)]">降级</b><code>1 列</code></span>
      </div>
      <div data-anatomy-part="items" class="mt-3 grid grid-cols-3 gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'items' ? anatomyOutline : ''">
        <div v-for="item in [{ label: '城市慢跑', value: '周六 09:00' }, { label: '周末市集', value: '周六 14:00' }, { label: '街区摄影', value: '周日 10:30' }]" :key="item.label" class="min-w-0 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-2.5">
          <small class="block break-words text-[10px] font-bold text-[var(--ui-action)]">{{ item.label }}</small><strong class="mt-1 block break-words text-xs font-extrabold text-[var(--ui-text)]">{{ item.value }}</strong>
        </div>
      </div>
      <p class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]">宽度改变排列方式，但内容顺序和操作目标保持稳定。</p>
    </article>
    <article v-else-if="kind === 'box-model-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <div data-anatomy-part="margin" class="rounded-[var(--ui-radius-card)] border-2 border-dashed border-[color-mix(in_srgb,var(--ui-action)_40%,var(--ui-border))] bg-[color-mix(in_srgb,var(--ui-action-soft)_44%,var(--ui-surface))] p-4 outline-offset-2 transition" :class="activeKey === 'margin' ? anatomyOutline : ''">
        <div data-anatomy-part="border" class="rounded-[14px] border-8 border-[color-mix(in_srgb,var(--ui-action)_60%,var(--ui-border))] bg-[var(--ui-surface)] p-3 outline-offset-2 transition" :class="activeKey === 'border' ? anatomyOutline : ''">
          <div data-anatomy-part="padding" class="rounded-[10px] bg-[color-mix(in_srgb,var(--ui-success-soft)_58%,var(--ui-surface))] p-4 outline-offset-2 transition" :class="activeKey === 'padding' ? anatomyOutline : ''">
            <main data-anatomy-part="content" class="grid gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 outline-offset-2 transition" :class="activeKey === 'content' ? anatomyOutline : ''">
              <span class="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--ui-action)]">content · 内容区</span>
              <strong class="text-base font-extrabold text-[var(--ui-text)]">收件人：阿宁</strong>
              <small class="text-xs leading-5 text-[var(--ui-text-muted)]">顺丰 · 今日 18:30 前送达</small>
            </main>
          </div>
        </div>
      </div>
      <div data-anatomy-part="sizing" class="mt-3 flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'sizing' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-xs font-extrabold text-[var(--ui-text)]">尺寸计算</strong><small class="text-[10px] text-[var(--ui-text-muted)]">box-sizing</small></span>
        <code class="rounded bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">border-box</code>
      </div>
      <p class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]">从内容向外，四层空间各自有不同职责。</p>
    </article>
    <article v-else-if="kind === 'sidebar-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <div class="grid gap-3 sm:grid-cols-[minmax(0,160px)_minmax(0,1fr)]">
        <aside data-anatomy-part="sidebar" class="grid min-w-0 content-start gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'sidebar' ? anatomyOutline : ''">
          <header class="flex items-center justify-between gap-2">
            <strong class="text-xs font-extrabold text-[var(--ui-text)]">章节目录</strong>
            <small class="text-[10px] font-bold text-[var(--ui-text-muted)]">3 节</small>
          </header>
          <button data-anatomy-part="active" type="button" class="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-lg bg-[var(--ui-action-soft)] px-2 py-2 text-left outline-offset-2 transition" :class="activeKey === 'active' ? anatomyOutline : ''" @click="clicked = !clicked">
            <span class="font-mono text-[10px] font-extrabold text-[var(--ui-action)]">02</span>
            <span class="truncate text-[11px] font-bold text-[var(--ui-text)]">四层空间</span>
          </button>
          <div class="grid gap-1 text-[10px] text-[var(--ui-text-muted)]"><span>01 盒模型是什么？</span><span>03 尺寸计算</span></div>
        </aside>
        <main data-anatomy-part="content" class="grid min-w-0 content-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 outline-offset-2 transition" :class="activeKey === 'content' ? anatomyOutline : ''">
          <span class="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--ui-action)]">教程正文</span>
          <h3 class="text-base font-extrabold text-[var(--ui-text)]">盒模型：四层空间</h3>
          <p class="text-xs leading-5 text-[var(--ui-text-muted)]">主内容保留连续阅读宽度，侧栏只负责定位章节。</p>
        </main>
      </div>
      <div data-anatomy-part="toggle" class="mt-3 flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'toggle' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-xs font-extrabold text-[var(--ui-text)]">窄屏入口</strong><small class="text-[10px] text-[var(--ui-text-muted)]">侧栏收起后显示目录</small></span>
        <span class="rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">显示目录</span>
      </div>
      <div data-anatomy-part="divider" class="mt-3 flex items-center gap-2 outline-offset-2 transition" :class="activeKey === 'divider' ? anatomyOutline : ''"><span class="h-px flex-1 bg-[var(--ui-border)]"></span><small class="text-[10px] font-bold text-[var(--ui-text-muted)]">页面分隔</small><span class="h-px flex-1 bg-[var(--ui-border)]"></span></div>
    </article>
    <article v-else-if="kind === 'card-grid-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="container" class="flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'container' ? anatomyOutline : ''">
        <span class="grid gap-1"><strong class="text-sm font-extrabold text-[var(--ui-text)]">周末活动</strong><small class="text-[10px] font-bold text-[var(--ui-text-muted)]">Card Grid 容器</small></span>
        <code class="rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">display: grid</code>
      </header>
      <div class="mt-3 grid grid-cols-2 gap-2">
        <div data-anatomy-part="column" class="grid gap-2 rounded-[var(--ui-radius-control)] border border-dashed border-[color-mix(in_srgb,var(--ui-action)_36%,var(--ui-border))] p-2 outline-offset-2 transition" :class="activeKey === 'column' ? anatomyOutline : ''">
          <article data-anatomy-part="card" class="grid min-w-0 gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2.5 outline-offset-2 transition" :class="activeKey === 'card' ? anatomyOutline : ''">
            <small class="text-[10px] font-bold text-[var(--ui-action)]">活动</small><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">城市慢跑</strong><span class="text-[10px] text-[var(--ui-text-muted)]">周六 09:00</span>
          </article>
          <article class="grid min-w-0 gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2.5"><small class="text-[10px] font-bold text-[var(--ui-action)]">活动</small><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">街区摄影</strong><span class="text-[10px] text-[var(--ui-text-muted)]">周日 10:30</span></article>
        </div>
        <div data-anatomy-part="row" class="grid grid-cols-1 gap-2 rounded-[var(--ui-radius-control)] border border-dashed border-[color-mix(in_srgb,var(--ui-success)_42%,var(--ui-border))] p-2 outline-offset-2 transition" :class="activeKey === 'row' ? anatomyOutline : ''">
          <article class="grid min-w-0 gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2.5"><small class="text-[10px] font-bold text-[var(--ui-action)]">活动</small><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">周末市集</strong><span class="text-[10px] text-[var(--ui-text-muted)]">周六 14:00</span></article>
          <article class="grid min-w-0 gap-1 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-2.5"><small class="text-[10px] font-bold text-[var(--ui-action)]">活动</small><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">露天电影</strong><span class="text-[10px] text-[var(--ui-text-muted)]">周日 19:00</span></article>
        </div>
      </div>
      <div data-anatomy-part="gap" class="mt-3 flex items-center gap-2 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'gap' ? anatomyOutline : ''"><span class="h-px flex-1 border-t border-dashed border-[var(--ui-action)]"></span><strong class="text-xs font-extrabold text-[var(--ui-text)]">gap: 16px</strong><span class="h-px flex-1 border-t border-dashed border-[var(--ui-action)]"></span></div>
    </article>
    <article v-else-if="kind === 'table-layout'" class="w-full max-w-2xl rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <UiTable
        caption="订单记录表格"
        container-class="overflow-x-auto rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] outline-offset-2 transition"
        table-class="anatomy-table min-w-[520px] sm:min-w-0"
        :table-attrs="{ 'data-anatomy-part': 'table', 'aria-label': '订单记录表格' }"
      >
        <thead data-anatomy-part="header" class="bg-[var(--ui-action-soft)] text-[10px] font-extrabold text-[var(--ui-action)] outline-offset-2 transition" :class="activeKey === 'header' ? anatomyOutline : ''">
          <tr>
            <th scope="col" class="px-3 py-2 text-left">订单</th><th scope="col" class="px-3 py-2 text-left">状态</th><th scope="col" class="px-3 py-2 text-left">金额</th><th scope="col" class="px-3 py-2 text-left">更新</th>
          </tr>
        </thead>
        <tbody>
          <tr data-anatomy-part="row" class="outline-offset-2 transition" :class="activeKey === 'row' ? anatomyOutline : ''">
            <td data-anatomy-part="cell" class="border-t border-[var(--ui-border)] px-3 py-2.5 font-bold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'cell' ? anatomyOutline : ''">#2048</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-action)]">待发货</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-text)]">¥49</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-text-muted)]">09:20</td>
          </tr>
          <tr><td class="border-t border-[var(--ui-border)] px-3 py-2.5 font-bold text-[var(--ui-text)]">#2047</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-action)]">配送中</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-text)]">¥32</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-text-muted)]">08:45</td></tr>
          <tr><td class="border-t border-[var(--ui-border)] px-3 py-2.5 font-bold text-[var(--ui-text)]">#2046</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-success)]">已完成</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-text)]">¥86</td><td class="border-t border-[var(--ui-border)] px-3 py-2.5 text-[var(--ui-text-muted)]">昨天</td></tr>
        </tbody>
        <tfoot data-anatomy-part="summary" class="border-t border-[var(--ui-border)] outline-offset-2 transition" :class="activeKey === 'summary' ? anatomyOutline : ''">
          <tr><td colspan="4" class="px-3 py-3"><span class="font-bold text-[var(--ui-text-muted)]">共 3 条订单</span><span class="ml-2 rounded-full bg-[var(--ui-success-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-success)]">已加载</span></td></tr>
        </tfoot>
      </UiTable>
    </article>
    <article v-else-if="kind === 'list-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <ol data-anatomy-part="list" class="grid gap-2 m-0 list-none rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'list' ? anatomyOutline : ''">
        <li data-anatomy-part="item" class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-2.5 outline-offset-2 transition" :class="activeKey === 'item' ? anatomyOutline : ''">
          <span data-anatomy-part="marker" class="grid h-6 w-6 place-items-center rounded-full bg-[var(--ui-action-soft)] text-[10px] font-extrabold text-[var(--ui-action)] outline-offset-2 transition" :class="activeKey === 'marker' ? anatomyOutline : ''">01</span>
          <span data-anatomy-part="content" class="grid min-w-0 gap-1 outline-offset-2 transition" :class="activeKey === 'content' ? anatomyOutline : ''"><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">确认发布说明</strong><small class="text-[10px] text-[var(--ui-text-muted)]">今天 10:00 前</small></span>
          <UiButton data-anatomy-part="action" type="button" size="sm" variant="text" :disabled="!interactive" :class="activeKey === 'action' ? anatomyOutline : ''">查看</UiButton>
        </li>
        <li class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-2.5"><span class="grid h-6 w-6 place-items-center rounded-full bg-[var(--ui-action-soft)] text-[10px] font-extrabold text-[var(--ui-action)]">02</span><span class="grid min-w-0 gap-1"><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">回复设计反馈</strong><small class="text-[10px] text-[var(--ui-text-muted)]">今天 15:00 前</small></span><UiButton type="button" size="sm" variant="text" :disabled="!interactive">处理</UiButton></li>
        <li class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-2.5"><span class="grid h-6 w-6 place-items-center rounded-full bg-[var(--ui-action-soft)] text-[10px] font-extrabold text-[var(--ui-action)]">03</span><span class="grid min-w-0 gap-1"><strong class="truncate text-xs font-extrabold text-[var(--ui-text)]">准备周会材料</strong><small class="text-[10px] text-[var(--ui-text-muted)]">明天 09:00 前</small></span><UiButton type="button" size="sm" variant="text" :disabled="!interactive">查看</UiButton></li>
      </ol>
    </article>
    <article v-else-if="kind === 'card-layout'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <article data-anatomy-part="card" class="grid gap-3 rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'card' ? anatomyOutline : ''">
        <div data-anatomy-part="media" class="grid min-h-24 place-items-center rounded-[var(--ui-radius-control)] bg-[linear-gradient(145deg,var(--ui-action-soft),color-mix(in_srgb,var(--ui-action)_16%,var(--ui-surface)))] outline-offset-2 transition" :class="activeKey === 'media' ? anatomyOutline : ''"><span class="text-2xl font-black text-[var(--ui-action)]">18L</span></div>
        <h3 data-anatomy-part="title" class="m-0 text-base font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'title' ? anatomyOutline : ''">周末轻量背包</h3>
        <div data-anatomy-part="meta" class="flex items-center justify-between gap-2 outline-offset-2 transition" :class="activeKey === 'meta' ? anatomyOutline : ''"><span class="text-xs text-[var(--ui-text-muted)]">18L · 防水面料</span><strong class="text-sm font-extrabold text-[var(--ui-text)]">¥269</strong></div>
        <UiButton data-anatomy-part="action" type="button" size="sm" :disabled="!interactive" :variant="clicked ? 'success' : 'primary'" :class="activeKey === 'action' ? anatomyOutline : ''" @click="interactive && (clicked = !clicked)"><template #icon><Check v-if="clicked" :size="15" aria-hidden="true" /><Eye v-else :size="15" aria-hidden="true" /></template>{{ clicked ? '已打开详情' : '查看详情' }}</UiButton>
      </article>
    </article>
    <article v-else-if="kind === 'tagging'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <article data-anatomy-part="content" class="grid gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'content' ? anatomyOutline : ''">
        <span class="text-[10px] font-extrabold uppercase tracking-[.12em] text-[var(--ui-action)]">文章内容</span>
        <h3 class="m-0 text-base font-extrabold text-[var(--ui-text)]">响应式布局入门</h3>
        <p class="m-0 text-xs leading-5 text-[var(--ui-text-muted)]">说明页面如何随可用宽度改变排列。</p>
        <div data-anatomy-part="group" class="flex flex-wrap items-center gap-2 border-t border-[var(--ui-border)] pt-3 outline-offset-2 transition" :class="activeKey === 'group' ? anatomyOutline : ''">
          <div data-anatomy-part="tag" class="inline-flex items-center gap-1 rounded-[var(--ui-radius-control)] outline-offset-2 transition" :class="activeKey === 'tag' ? anatomyOutline : ''">
            <UiBadge tone="primary" variant="soft" size="sm"><span data-anatomy-part="label" class="outline-offset-2 transition" :class="activeKey === 'label' ? anatomyOutline : ''">响应式</span></UiBadge>
            <UiIconButton data-anatomy-part="action" label="移除响应式标签" title="移除响应式标签" size="sm" variant="ghost" :disabled="!interactive" :class="activeKey === 'action' ? anatomyOutline : ''" @click="interactive && (clicked = !clicked)">
              <Plus v-if="clicked" :size="14" aria-hidden="true" />
              <X v-else :size="14" aria-hidden="true" />
            </UiIconButton>
          </div>
          <UiBadge tone="accent" variant="soft" size="sm">入门</UiBadge>
          <UiBadge tone="success" variant="soft" size="sm">网页基础</UiBadge>
        </div>
      </article>
      <p class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]">{{ clicked ? '当前标签已经移除，其他分类和文章内容保持不变。' : '标签只补充分类线索，可以独立移除，不会改写文章内容。' }}</p>
    </article>
    <article v-else-if="kind === 'footer'" class="footer-anatomy w-full max-w-lg overflow-hidden rounded-[var(--ui-radius-card)] bg-[var(--ui-surface-muted)] text-left">
      <div class="footer-anatomy__body" aria-hidden="true"><i></i><i></i><i></i></div>
      <footer class="footer-anatomy__footer">
        <div data-anatomy-part="brand" class="footer-anatomy__brand outline-offset-4 transition" :class="activeKey === 'brand' ? anatomyOutline : ''">
          <strong>城市漫游</strong><small>发现值得停留的街区与路线</small>
        </div>
        <nav data-anatomy-part="links" class="footer-anatomy__links outline-offset-4 transition" :class="activeKey === 'links' ? anatomyOutline : ''" aria-label="页脚辅助链接">
          <span>关于我们</span><span>使用帮助</span><span>隐私说明</span>
        </nav>
        <div data-anatomy-part="info" class="footer-anatomy__info outline-offset-4 transition" :class="activeKey === 'info' ? anatomyOutline : ''"><small>公开、免费地分享城市灵感</small></div>
        <div data-anatomy-part="top" class="footer-anatomy__top outline-offset-4 transition" :class="activeKey === 'top' ? anatomyOutline : ''">返回顶部 ↑</div>
      </footer>
    </article>
    <article v-else-if="kind === 'css-card'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="source" class="flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'source' ? anatomyOutline : ''">
        <span class="flex min-w-0 items-center gap-2 text-sm font-extrabold text-[var(--ui-text)]"><Save :size="17" class="shrink-0 text-[var(--ui-action)]" aria-hidden="true" />signup-card.css</span>
        <small class="shrink-0 rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">CSS</small>
      </header>
      <div data-anatomy-part="selector" class="mt-3 flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] border border-dashed border-[var(--ui-border)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'selector' ? anatomyOutline : ''">
        <code class="min-w-0 break-all font-mono text-xs font-bold text-[var(--ui-action)]">.signup-button</code><span class="text-right text-[11px] text-[var(--ui-text-muted)]">选择器：找到按钮</span>
      </div>
      <div data-anatomy-part="declaration" class="mt-2 grid gap-1 rounded-[var(--ui-radius-control)] border border-dashed border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 font-mono text-xs leading-6 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'declaration' ? anatomyOutline : ''">
         <code>color: var(--ui-action);</code><code>padding: 12px 16px;</code>
      </div>
       <main data-anatomy-part="element" class="mt-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 outline-offset-2 transition" :class="activeKey === 'element' ? anatomyOutline : ''">
        <small class="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--ui-action)]">HTML 里的同一张卡</small>
        <h3 class="mt-1 text-lg font-extrabold text-[var(--ui-text)]">周末城市慢跑</h3>
        <p class="mt-1 text-xs leading-5 text-[var(--ui-text-muted)]">周六 09:00 · 城市公园东门</p>
       <UiButton data-anatomy-part="result" type="button" size="sm" class="mt-3" variant="primary" disabled :class="activeKey === 'result' ? anatomyOutline : ''">
         已应用规则
       </UiButton>
      </main>
       <p class="mt-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-action-soft)] px-3 py-2 text-xs font-semibold leading-5 text-[var(--ui-text-muted)]">最终外观：选择器命中后，声明改变按钮。</p>
    </article>
    <article v-else-if="kind === 'markdown-card'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="source" class="flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'source' ? anatomyOutline : ''">
        <span class="flex min-w-0 items-center gap-2 text-sm font-extrabold text-[var(--ui-text)]"><FileText :size="17" class="shrink-0 text-[var(--ui-action)]" aria-hidden="true" />周末野餐清单.md</span>
        <small class="shrink-0 rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">Markdown</small>
      </header>
      <div data-anatomy-part="syntax" class="mt-3 grid gap-1 rounded-[var(--ui-radius-control)] border border-dashed border-[var(--ui-border)] bg-[var(--ui-surface-muted)] p-3 font-mono text-xs leading-6 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'syntax' ? anatomyOutline : ''">
        <code># 周末野餐清单</code>
        <code>- 带水杯</code>
        <code>**别忘了湿巾**</code>
      </div>
      <main data-anatomy-part="preview" class="mt-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-white p-4 outline-offset-2 transition dark:bg-[var(--ui-surface)]" :class="activeKey === 'preview' ? anatomyOutline : ''">
        <small class="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--ui-action)]">页面预览</small>
        <h1 data-anatomy-part="heading" class="mt-1 rounded text-xl font-extrabold leading-tight text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'heading' ? anatomyOutline : ''">周末野餐清单</h1>
        <ul data-anatomy-part="list" class="mt-2 grid gap-1 pl-5 text-sm leading-6 text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'list' ? anatomyOutline : ''"><li>带水杯</li><li>准备水果</li></ul>
        <p data-anatomy-part="emphasis" class="mt-2 rounded bg-[var(--ui-action-soft)] px-2 py-1.5 text-sm font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'emphasis' ? anatomyOutline : ''"><strong>别忘了湿巾</strong></p>
      </main>
      <UiButton data-anatomy-part="action" type="button" size="sm" class="mt-3" :variant="clicked ? 'success' : 'primary'" :class="activeKey === 'action' ? anatomyOutline : ''" @click="clicked = !clicked">
        <template #icon><Eye v-if="clicked" :size="15" aria-hidden="true" /><FileText v-else :size="15" aria-hidden="true" /></template>{{ clicked ? '已显示页面结果' : '查看页面结果' }}
      </UiButton>
    </article>
    <article v-else-if="kind === 'html-card'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <header data-anatomy-part="header" class="flex items-center justify-between gap-3 rounded-[var(--ui-radius-control)] bg-[var(--ui-surface-muted)] px-3 py-2.5 outline-offset-2 transition" :class="activeKey === 'header' ? anatomyOutline : ''">
        <span class="flex min-w-0 items-center gap-2 text-sm font-extrabold text-[var(--ui-text)]"><Save :size="17" class="shrink-0 text-[var(--ui-action)]" aria-hidden="true" />页面头部</span>
        <small class="shrink-0 rounded-full bg-[var(--ui-action-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ui-action)]">HTML 结构</small>
      </header>
      <main data-anatomy-part="main" class="mt-3 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-white p-4 outline-offset-2 transition dark:bg-[var(--ui-surface)]" :class="activeKey === 'main' ? anatomyOutline : ''">
        <small class="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--ui-action)]">周末活动页面</small>
        <h1 data-anatomy-part="title" class="mt-1 rounded text-xl font-extrabold leading-tight text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'title' ? anatomyOutline : ''">{{ label }}</h1>
        <p data-anatomy-part="description" class="mt-2 rounded text-xs leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'description' ? anatomyOutline : ''">把标题、说明和操作组织成一张真实页面。</p>
        <UiButton data-anatomy-part="action" type="button" size="sm" class="mt-3" :variant="clicked ? 'success' : 'primary'" :class="activeKey === 'action' ? anatomyOutline : ''" @click="clicked = !clicked">
          <template #icon><Clock3 :size="15" aria-hidden="true" /></template>{{ clicked ? '已打开活动' : '查看活动详情' }}
        </UiButton>
      </main>
    </article>
    <article v-else-if="kind === 'dom-tree'" class="w-full max-w-lg rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 text-left shadow-sm sm:p-5">
      <main data-anatomy-part="root" class="grid gap-3 rounded-[var(--ui-radius-control)] border border-[color-mix(in_srgb,var(--ui-action)_42%,var(--ui-border))] bg-[var(--ui-surface-muted)] p-3 outline-offset-2 transition" :class="activeKey === 'root' ? anatomyOutline : ''">
        <header class="flex items-center justify-between gap-3"><span class="text-[10px] font-extrabold uppercase tracking-[.12em] text-[var(--ui-action)]">&lt;main&gt;</span><small class="text-[10px] font-semibold text-[var(--ui-text-muted)]">页面主体</small></header>
        <article data-anatomy-part="article" class="grid gap-2 rounded-[var(--ui-radius-control)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 outline-offset-2 transition" :class="activeKey === 'article' ? anatomyOutline : ''">
          <h2 data-anatomy-part="title" class="rounded text-lg font-extrabold text-[var(--ui-text)] outline-offset-2 transition" :class="activeKey === 'title' ? anatomyOutline : ''">周末旅行</h2>
          <p data-anatomy-part="detail" class="rounded text-xs leading-5 text-[var(--ui-text-muted)] outline-offset-2 transition" :class="activeKey === 'detail' ? anatomyOutline : ''">杭州西湖 · 周六出发 · 2 个行程点</p>
          <UiButton data-anatomy-part="action" type="button" size="sm" class="justify-self-start" :variant="clicked ? 'success' : 'primary'" :class="activeKey === 'action' ? anatomyOutline : ''" @click="clicked = !clicked">
            <template #icon><Eye v-if="clicked" :size="15" aria-hidden="true" /><FileText v-else :size="15" aria-hidden="true" /></template>{{ clicked ? '详情已展开' : '展开详情' }}
          </UiButton>
        </article>
      </main>
    </article>
    <p v-if="kind !== 'footer'" class="mt-5 min-h-5 text-xs font-semibold text-[var(--ui-action)]" aria-live="polite">
      {{ promptMessage }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Save from 'lucide-vue-next/dist/esm/icons/save'
import Mail from 'lucide-vue-next/dist/esm/icons/mail'
import ShoppingBag from 'lucide-vue-next/dist/esm/icons/shopping-bag'
import BookOpen from 'lucide-vue-next/dist/esm/icons/book-open'
import Check from 'lucide-vue-next/dist/esm/icons/check'
import Plus from 'lucide-vue-next/dist/esm/icons/plus'
import Star from 'lucide-vue-next/dist/esm/icons/star'
import Clock3 from 'lucide-vue-next/dist/esm/icons/clock-3'
import Eye from 'lucide-vue-next/dist/esm/icons/eye'
import FileText from 'lucide-vue-next/dist/esm/icons/file-text'
import LinkIcon from 'lucide-vue-next/dist/esm/icons/link'
import ChevronDown from 'lucide-vue-next/dist/esm/icons/chevron-down'
import UploadCloud from 'lucide-vue-next/dist/esm/icons/upload'
import UserRound from 'lucide-vue-next/dist/esm/icons/user-round'
import X from 'lucide-vue-next/dist/esm/icons/x'

const props = withDefaults(defineProps<{
  kind?: string
  label?: string
  activeKey?: string
  placeholder?: string
  variant?: string
  interactive?: boolean
}>(), {
  kind: 'button',
  label: '保存资料',
  activeKey: '',
  placeholder: '请输入邮箱',
  variant: '',
  interactive: true,
})

const clicked = ref(false)
const inputValue = ref(props.kind === 'profile-page' ? '阿青' : '')
const textareaValue = ref('')
const radioValue = ref('standard')
const checkboxValues = ref(['water'])
const selectValue = ref('')
const popoverAnatomyOpen = ref(false)
const datePickerAnatomyValue = ref('')
const timePickerAnatomyOpen = ref(false)
const anatomyTimeValueModel = ref('')
const anatomyTimeHour = ref('')
const anatomyTimeMinute = ref('')
const anatomyTimeHours = Array.from({ length: 10 }, (_, index) => String(index + 9).padStart(2, '0'))
const anatomyTimeMinutes = ['00', '15', '30', '45']
const uploadAnatomyFile = ref('')
const uploadAnatomyProgress = ref(0)
const anatomyTabsValue = ref('overview')
const anatomyTabsItems = [
  { id: 'overview', label: '课程概览', summary: '课程摘要', items: ['学习目标', '预计 12 分钟'] },
  { id: 'materials', label: '学习资料', summary: '资料清单', items: ['课件 PDF', '练习：盒模型'] },
  { id: 'discussion', label: '讨论', summary: '学习讨论', items: ['3 条新回复', '向同学提问'] },
]
const radioOptions = [
  { value: 'standard', label: '标准配送', helper: '预计明天送达' },
  { value: 'fast', label: '加急配送', helper: '预计 2 小时送达 · +¥8' },
  { value: 'scheduled', label: '预约配送', helper: '选择指定日期和时段' },
]
const selectedRadioLabel = computed(() => radioOptions.find(option => option.value === radioValue.value)?.label || '未选择')
const checkboxOptions = [
  { value: 'water', label: '带水壶', helper: '路上补充饮水' },
  { value: 'mat', label: '带野餐垫', helper: '到公园后铺开' },
  { value: 'fruit', label: '准备水果', helper: '切好后装盒' },
]
const selectedCheckboxLabel = computed(() => {
  const labels = checkboxOptions.filter(option => checkboxValues.value.includes(option.value)).map(option => option.label)
  return labels.length ? labels.join('、') : '未选择'
})
const selectOptions = [
  { value: 'hangzhou', label: '杭州' },
  { value: 'shanghai', label: '上海' },
  { value: 'shenzhen', label: '深圳' },
]
const selectedSelectLabel = computed(() => selectOptions.find(option => option.value === selectValue.value)?.label || '未选择')
const anatomyOutline = 'outline outline-[3px] outline-[color-mix(in_srgb,var(--ui-action)_35%,transparent)]'
function toggleCheckboxValue(value: string) {
  checkboxValues.value = checkboxValues.value.includes(value)
    ? checkboxValues.value.filter(item => item !== value)
    : [...checkboxValues.value, value]
}
function handleProfileInput(event: Event) {
  inputValue.value = (event.target as HTMLInputElement).value
}
const anatomyTimeValue = computed(() => anatomyTimeValueModel.value)
function selectAnatomyTime(part: 'hour' | 'minute', value: string) {
  if (part === 'hour') anatomyTimeHour.value = value
  else anatomyTimeMinute.value = value
}
function selectAnatomyUpload() {
  uploadAnatomyFile.value = 'sunset.jpg'
  uploadAnatomyProgress.value = 64
}
function handleAnatomyUpload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploadAnatomyFile.value = file.name
  uploadAnatomyProgress.value = 64
}
function completeAnatomyUpload() {
  if (uploadAnatomyFile.value) uploadAnatomyProgress.value = 100
}
function removeAnatomyUpload() {
  uploadAnatomyFile.value = ''
  uploadAnatomyProgress.value = 0
}
const promptMessage = computed(() => {
  if (!props.interactive) return '组件只做静态结构展示；点击编号或右侧说明查看对应部位。'
  if (props.kind === 'radio') return props.interactive
    ? `改选答案或点击编号，查看 Radio 组的真实结构；当前为${selectedRadioLabel.value}`
    : 'Radio 组为静态结构展示；选项和编号不会触发交互。'
  if (props.kind === 'tabs') return `当前面板：${anatomyTabsItems.find(item => item.id === anatomyTabsValue.value)?.label || '课程概览'}；标签和面板保持对应`
  if (props.kind === 'select') return selectValue.value
    ? `当前选择为${selectedSelectLabel.value}；编号仍然跟随真实 Select 结构`
    : '打开 Select 或点击编号，查看标签、当前值、选项和反馈'
  if (props.kind === 'popover') return popoverAnatomyOpen.value
    ? '面板已打开；点击编号或说明行，查看入口、面板、内容和关闭路径'
    : '面板已关闭；再次点击入口，查看真实打开状态'
  if (props.kind === 'date-picker') return datePickerAnatomyValue.value
    ? `当前选择为${datePickerAnatomyValue.value}；编号仍然跟随真实日期 DOM`
    : '打开日期选择器或点击编号，查看标签、月份、日期和反馈'
  if (props.kind === 'time-picker') return anatomyTimeValue.value
    ? `当前选择为${anatomyTimeValue.value}；编号仍然跟随真实时间 DOM`
    : '打开时间选择器或点击编号，查看标签、小时、分钟和反馈'
  if (props.kind === 'upload') return uploadAnatomyFile.value
    ? `当前文件：${uploadAnatomyFile.value}，编号仍然跟随真实上传 DOM`
    : '选择照片或点击编号，查看标签、文件值、动作和进度反馈'
  if (props.kind === 'input') return inputValue.value ? '内容可以真实填写，编号会跟随对应结构' : '点击输入框或编号，查看对应结构'
  if (props.kind === 'profile-page') return clicked.value ? '昵称已保存，结果留在资料页内' : '点击输入框或编号，查看资料页的对象、输入、动作和结果'
  if (props.kind === 'parcel-locker') return clicked.value ? '查询结果已经出现，编号仍跟随五个真实 DOM 部位' : '输入取件码并查询，或悬浮说明行查看真实结构'
  if (props.kind === 'link') return clicked.value ? '链接已经到达目标，编号仍然跟随真实 DOM' : '点击链接或编号，查看文字、目标和焦点'
  if (props.kind === 'state-product') return clicked.value ? '收藏值、按钮和反馈已经一起更新' : '点击文章卡按钮或编号，查看 State 记住的当前事实'
  if (props.kind === 'status-card') return clicked.value ? '状态已经真实响应，编号仍然跟随结构' : '点击按钮或编号，查看状态卡结构'
  if (props.kind === 'alert-banner') return clicked.value ? '警告条已经显示缺失字段，编号仍然跟随真实 DOM' : '点击编号或说明行，查看表单上下文、缺失字段、警告条和处理入口'
  if (props.kind === 'html-card') return clicked.value ? 'HTML 页面已经真实响应，编号跟随五个 DOM 部件' : '点击按钮或编号，查看页面结构'
  if (props.kind === 'dom-tree') return clicked.value ? '详情已经展开，编号仍跟随五个真实 DOM 节点' : '点击编号或说明行，查看根节点、对象容器、标题、详情和动作节点'
  if (props.kind === 'css-card') return '点击编号或说明行，查看 CSS 如何命中真实元素；示例组件保持静态。'
  if (props.kind === 'flex-layout') return '点击编号或说明行，查看 Flex 容器、方向、间距、对齐和同级项目'
  if (props.kind === 'box-model-layout') return '点击编号或说明行，查看 content、padding、border、margin 和 box-sizing'
  if (props.kind === 'sidebar-layout') return '点击编号或说明行，查看侧栏区域、显示入口、当前章节、主内容和页面分隔'
  if (props.kind === 'card-grid-layout') return '点击编号或说明行，查看网格容器、列、行、卡片和间距'
  if (props.kind === 'table-layout') return '点击编号或说明行，查看表格主体、字段表头、记录行、单元格和汇总'
  if (props.kind === 'descriptions-layout') return '点击编号或说明行，查看对象上下文、字段组、标签、值和分隔关系'
  if (props.kind === 'statistic-metric') return '点击编号或说明行，查看指标容器、标签、主数值、单位、趋势和辅助说明'
  if (props.kind === 'list-layout') return '点击编号或说明行，查看列表容器、项目、顺序标记、项目内容和局部动作'
  if (props.kind === 'card-layout') return '点击编号或说明行，查看卡片容器、媒体、标题、对象信息和详情动作'
  if (props.kind === 'tagging') return clicked.value ? '当前标签已移除，标注仍跟随文章、标签组和真实动作' : '点击编号或说明行，查看文章内容、标签组、单个标签、文字和移除动作'
  if (props.kind === 'badge-status') return '点击编号或说明行，查看订单对象、短徽章、徽章文字、语气和上下文'
  if (props.kind === 'avatar-identity') return '点击编号或说明行，查看评论上下文、头像、首字母、姓名角色和在线状态'
  if (props.kind === 'markdown-card') return clicked.value ? 'Markdown 预览已经真实响应，编号跟随六个 DOM 部件' : '点击按钮或编号，查看符号与页面结果'
  return clicked.value ? '按钮已经真实响应点击' : '点击按钮或编号，查看对应结构'
})
watch(() => [props.kind, props.label], () => {
  clicked.value = false
  inputValue.value = props.kind === 'profile-page' ? '阿青' : ''
  radioValue.value = 'standard'
  selectValue.value = ''
  popoverAnatomyOpen.value = false
  datePickerAnatomyValue.value = ''
  timePickerAnatomyOpen.value = false
  anatomyTimeValueModel.value = ''
  anatomyTimeHour.value = ''
  anatomyTimeMinute.value = ''
  uploadAnatomyFile.value = ''
  uploadAnatomyProgress.value = 0
  anatomyTabsValue.value = 'overview'
})

watch(popoverAnatomyOpen, async () => {
  if (typeof window === 'undefined') return
  await nextTick()
  requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
})
</script>

<style scoped>
.term-anatomy-preview.is-component-static {
  pointer-events: none;
  user-select: none;
}
.footer-anatomy__body { display: grid; align-content: end; gap: 7px; min-height: 116px; padding: 22px 24px; }
.footer-anatomy__body i { display: block; width: 72%; height: 6px; border-radius: 999px; background: var(--ui-border); }
.footer-anatomy__body i:nth-child(2) { width: 54%; }
.footer-anatomy__body i:nth-child(3) { width: 36%; }
.footer-anatomy__footer { display: grid; grid-template-columns: minmax(135px, 1fr) minmax(170px, 1.2fr); gap: 18px 24px; border-top: 1px solid var(--ui-border); background: var(--ui-surface); padding: 22px 24px; }
.footer-anatomy__brand { display: grid; gap: 4px; }
.footer-anatomy__brand strong { color: var(--ui-text); font-size: 15px; }
.footer-anatomy__brand small, .footer-anatomy__info small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.footer-anatomy__links { display: flex; flex-wrap: wrap; align-content: start; justify-content: flex-end; gap: 8px 13px; color: var(--ui-action); font-size: 11px; font-weight: 700; }
.footer-anatomy__info, .footer-anatomy__top { border-top: 1px solid var(--ui-border); padding-top: 12px; }
.footer-anatomy__top { justify-self: end; color: var(--ui-action); font-size: 11px; font-weight: 750; }
@media (max-width: 520px) { .footer-anatomy__footer { grid-template-columns: 1fr; } .footer-anatomy__links { justify-content: flex-start; } .footer-anatomy__top { justify-self: start; } }
</style>
