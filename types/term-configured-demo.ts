export const CONFIGURED_DEMO_RENDER_MODE = 'configured-demo' as const
export const CONFIGURED_DEMO_SCHEMA_VERSION = 2 as const

export type ConfiguredDemoTemplateKey =
  | 'radio-hero'
  | 'checkbox-hero'
  | 'radio-cards'
  | 'checkbox-cards'
  | 'search-save'
  | 'form-controls'
  | 'profile-save-flow'
  | 'profile-refresh-debug'
  | 'concept-hero'
  | 'variants-grid'
  | 'behavior-scenarios'
  | 'usage-scenarios'

export type ConfiguredDemoTone = 'neutral' | 'info' | 'success' | 'danger' | 'warning'
export type ConfiguredDemoPhase = 'idle' | 'focused' | 'ready' | 'processing' | 'success' | 'failure'
export type ConfiguredDemoPrimitiveKind = 'button' | 'link' | 'radio' | 'checkbox' | 'input' | 'input-number' | 'autocomplete' | 'select' | 'textarea' | 'rate' | 'slider' | 'date-picker' | 'time-picker' | 'upload' | 'switch' | 'tabs' | 'surface' | 'badge' | 'avatar' | 'descriptions' | 'statistic' | 'dialog' | 'popover' | 'alert' | 'card' | 'list' | 'table' | 'tag'
export type ConfiguredDemoVariantFact = 'visualStyle' | 'semanticPurpose' | 'componentStates' | 'usageNote'

export interface ConfiguredDemoValue {
  title?: string
  detail?: string
  activeTitle?: string
  activeDetail?: string
}

export interface ConfiguredDemoAction {
  kind?: 'toggle' | 'async' | 'retry' | 'required-async'
  label?: string
  activeLabel?: string
  processingLabel?: string
  successLabel?: string
  failureLabel?: string
  icon?: string
  activeIcon?: string
  processingIcon?: string
  durationMs?: number
  requiredPattern?: string
  clearInputOnSuccess?: boolean
  result?: string
  activeResult?: string
  feedback?: string
  broadcast?: boolean
  tone?: 'primary' | 'danger'
}

export interface ConfiguredDemoState {
  badge?: string
  tone?: ConfiguredDemoTone
  buttonLabel?: string
  buttonIcon?: string
  helper?: string
  feedback?: string
}

export interface ConfiguredDemoInput {
  type?: 'text' | 'tel' | 'email' | 'search' | 'password' | 'textarea'
  label?: string
  placeholder?: string
  inputMode?: 'text' | 'search' | 'none' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal'
  maxLength?: number
  minLength?: number
  rows?: number
  wrap?: 'soft' | 'hard' | 'off'
  initialValue?: string
  disabled?: boolean
  ariaInvalid?: boolean
  clearable?: boolean
  clearLabel?: string
  visibility?: 'masked-by-default'
  toggleLabel?: string
  toggleIcon?: string
}

export interface ConfiguredDemoChoiceOption {
  id: string
  label: string
  detail?: string
  disabled?: boolean
  disabledReason?: string
}

export interface ConfiguredDemoChoiceControl {
  type: 'radio' | 'checkbox' | 'select'
  name?: string
  legend?: string
  label?: string
  placeholder?: string
  options: ConfiguredDemoChoiceOption[]
  initialChecked?: string | string[] | null
  required?: boolean
  localResult?: string
  keyboard?: string
}

export interface ConfiguredDemoRadioHeroOption {
  id: string
  label: string
  detail?: string
}

export interface ConfiguredDemoRadioHeroConfig {
  name?: string
  legend?: string
  badge?: string
  helper?: string
  resultLabel?: string
  idleResult?: string
  selectingResult?: string
  initialValue?: string
  autoplayValue?: string
  autoplayDelayMs?: number
  options: ConfiguredDemoRadioHeroOption[]
}

export interface ConfiguredDemoCheckboxHeroOption {
  id: string
  label: string
  detail?: string
}

export interface ConfiguredDemoCheckboxHeroConfig {
  name?: string
  legend?: string
  badge?: string
  helper?: string
  resultLabel?: string
  idleResult?: string
  selectingResult?: string
  initialValues?: string[]
  autoplayValues?: string[]
  autoplayDelayMs?: number
  options: ConfiguredDemoCheckboxHeroOption[]
}

export interface ConfiguredDemoConceptHeroConfig {
  eyebrow: string
  subjectLabel: string
  sceneLabel: string
  description: string
  sceneType?: ConfiguredDemoConceptHeroScene
  kind: string
  controlLabel?: string
  idleValue: string
  processingValue: string
  successValue: string
  resultIdle: string
  resultProcessing: string
  resultSuccess: string
  action?: string
  processingAction?: string
  successAction?: string
  placeholder?: string
  min?: number
  max?: number
  step?: number
  unit?: string
  inputType?: string
  initialValue?: string
  successControlValue?: number
  href?: string
  external?: boolean
  destinationLabel?: string
  statisticLabel?: string
  statisticUnit?: string
  statisticTrend?: string
  statisticIdleTrend?: string
  statisticTrendLabel?: string
  statisticIdleHelper?: string
  statisticProcessingHelper?: string
  statisticSuccessHelper?: string
  options?: Array<{ value: string; label: string }>
  tabs?: ConfiguredDemoTabItem[]
}

export interface ConfiguredDemoTabItem {
  id: string
  label: string
  summary?: string
  items?: string[]
  disabled?: boolean
}

export const CONFIGURED_DEMO_CONCEPT_HERO_SCENES = [
  'button-action',
  'link-destination',
  'field-entry',
  'textarea-field',
  'number-field',
  'select-field',
  'date-field',
  'time-field',
  'autocomplete-field',
  'toggle-field',
  'state-card',
  'component-card',
  'form-summary',
  'upload-card',
  'rate-control',
  'slider-control',
  'frontend-chain',
  'html-structure',
  'dom-structure',
  'markdown-preview',
  'css-rule',
  'flex-layout',
  'grid-layout',
  'responsive-layout',
  'box-model-layout',
  'sidebar-layout',
  'card-grid-layout',
  'table-layout',
  'descriptions-layout',
  'statistic-metric',
  'list-layout',
  'card-layout',
  'tagging',
  'badge-status',
  'avatar-identity',
  'tabs-panels',
  'popover-overlay',
  'alert-banner',
  'footer-layout',
] as const

export type ConfiguredDemoConceptHeroScene = typeof CONFIGURED_DEMO_CONCEPT_HERO_SCENES[number]

export function isConfiguredDemoConceptHeroScene(value: unknown): value is ConfiguredDemoConceptHeroScene {
  return typeof value === 'string'
    && (CONFIGURED_DEMO_CONCEPT_HERO_SCENES as readonly string[]).includes(value)
}

export interface ConfiguredDemoFailureToggle {
  label?: string
  defaultChecked?: boolean
  disabledWhileProcessing?: boolean
}

export interface ConfiguredDemoCard {
  id: string
  sourceScenarioId?: string
  behaviorContract?: TermDemoBehaviorContract
  eyebrow?: string
  title: string
  icon?: string
  helper?: string
  value?: ConfiguredDemoValue
  action?: ConfiguredDemoAction
  input?: ConfiguredDemoInput
  choiceControl?: ConfiguredDemoChoiceControl
  states?: Partial<Record<ConfiguredDemoPhase, ConfiguredDemoState>>
  linkedGroup?: string
  feedback?: string
  link?: ConfiguredDemoLink
}

export interface ConfiguredDemoVariant {
  id: string
  sourceScenarioId?: string
  title: string
  eyebrow?: string
  kind: ConfiguredDemoPrimitiveKind
  componentType: string
  presentation?: 'control' | 'status' | 'image' | 'fallback' | 'horizontal' | 'vertical' | 'compact' | 'scrollable' | 'single-value' | 'with-trend' | 'summary' | 'actionable' | 'plain' | 'content' | 'readonly' | 'selectable' | 'category' | 'closable' | 'card'
  icon?: string
  visibleFacts?: ConfiguredDemoVariantFact[]
  visualStyle: string
  semanticPurpose: string
  componentStates?: string[]
  usageNote?: string
  label?: string
  inputValue?: string
  placeholder?: string
  invalid?: boolean
  invalidMessage?: string
  emptyMessage?: string
  required?: boolean
  validLength?: number
  autoFillOnFocus?: boolean
  autoFillValue?: string
  tone?: ConfiguredDemoTone
  disabled?: boolean
  loading?: boolean
  focused?: boolean
  selected?: boolean
  interactive?: boolean
  indeterminate?: boolean
  sliderLabel?: string
  min?: number
  value?: number
  max?: number
  step?: number
  unit?: string
  readonly?: boolean
  previewOpen?: boolean
  emptyText?: string
  options?: ConfiguredDemoChoiceOption[]
  dateValue?: string
  minDate?: string
  maxDate?: string
  disabledDates?: string[]
  src?: string
  alt?: string
  fallback?: string
  status?: 'online' | 'busy' | 'offline'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  items?: Array<{ key?: string; label: string; value: string }>
  metricValue?: string | number
  metricUnit?: string
  trend?: string
  trendLabel?: string
  helper?: string
  tabs?: ConfiguredDemoTabItem[]
}

export interface ConfiguredDemoTabsControl {
  kind: 'tabs'
  ariaLabel?: string
  initialValue: string
  targetValue?: string
  tabs: ConfiguredDemoTabItem[]
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoRateControl {
  kind: 'rate'
  label?: string
  max?: number
  initialValue?: number
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoSliderControl {
  kind: 'slider'
  label?: string
  min?: number
  max?: number
  step?: number
  initialValue?: number
  unit?: string
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoDateControl {
  kind: 'date-picker'
  label?: string
  placeholder?: string
  initialValue?: string
  minDate?: string
  maxDate?: string
  disabledDates?: string[]
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoAutocompleteControl {
  kind: 'autocomplete'
  label?: string
  placeholder?: string
  options: ConfiguredDemoChoiceOption[]
  initialValue?: string
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoInputNumberControl {
  kind: 'input-number'
  label?: string
  min?: number
  max?: number
  step?: number
  initialValue?: number
  unit?: string
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoSwitchControl {
  kind: 'switch'
  label?: string
  initialValue?: boolean
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoTimeControl {
  kind: 'time-picker'
  label?: string
  placeholder?: string
  initialValue?: string
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoUploadControl {
  kind: 'upload'
  label?: string
  placeholder?: string
  buttonLabel?: string
  accept?: string
  initialValue?: string
  progress?: number | null
  status?: 'idle' | 'processing' | 'success' | 'error'
  statusLabel?: string
  statusMessage?: string
  required?: boolean
  readonly?: boolean
}

export interface ConfiguredDemoBadgeControl {
  kind: 'badge'
  subjectLabel: string
  subjectDetail?: string
  label: string
  processingLabel?: string
  successLabel?: string
}

export interface ConfiguredDemoAvatarControl {
  kind: 'avatar'
  subjectLabel: string
  subjectDetail?: string
  successLabel?: string
  successDetail?: string
  successStatus?: 'online' | 'busy' | 'offline'
  fallback?: string
  alt?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export interface ConfiguredDemoBehaviorScenario {
  id: string
  sourceScenarioId?: string
  eyebrow?: string
  title: string
  shell: ConfiguredDemoBehaviorShell
  fields?: Array<{
    id: string
    label: string
    value?: string
    type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'range' | 'textarea' | 'select' | 'autocomplete'
    placeholder?: string
    min?: number
    max?: number
    step?: number
    minLength?: number
    required?: boolean
    options?: Array<{ value: string; label: string; disabled?: boolean }>
  }>
  choiceControl?: ConfiguredDemoChoiceControl
  autocompleteControl?: ConfiguredDemoAutocompleteControl
  inputNumberControl?: ConfiguredDemoInputNumberControl
  switchControl?: ConfiguredDemoSwitchControl
  timeControl?: ConfiguredDemoTimeControl
  uploadControl?: ConfiguredDemoUploadControl
  badgeControl?: ConfiguredDemoBadgeControl
  avatarControl?: ConfiguredDemoAvatarControl
  rateControl?: ConfiguredDemoRateControl
  sliderControl?: ConfiguredDemoSliderControl
  dateControl?: ConfiguredDemoDateControl
  tabsControl?: ConfiguredDemoTabsControl
  popoverControl?: ConfiguredDemoPopoverControl
  action: ConfiguredDemoBehaviorAction
  notificationMode?: 'shared-message-host' | 'inline-durable-state'
  outcome?: 'success' | 'failure'
  durationMs?: number
  feedback: {
    idle: string
    processing: string
    success: string
    failure: string
  }
  result?: string
  resetLabel?: string
  retryToSuccess?: boolean
}

export interface ConfiguredDemoPopoverControl {
  kind: 'popover'
  triggerLabel: string
  panelTitle: string
  panelDetail: string
  closeLabel?: string
  initialOpen?: boolean
  successOpen?: boolean
}

export interface ConfiguredDemoBehaviorShell {
  mode?: 'surface' | 'form' | 'dialog' | 'profile' | 'favorite'
  kind: string
  title: string
  detail?: string
  value?: string
  badge?: string
  secondaryAction?: {
    label: string
    action: 'dismiss'
  }
}

export interface ConfiguredDemoBehaviorAction {
  kind: 'button' | 'link'
  label: string
  processingLabel?: string
  successLabel?: string
  failureLabel?: string
  retryLabel?: string
  confirmLabel?: string
  icon?: string
  tone?: 'primary' | 'danger'
}

export interface ConfiguredDemoUsageScenario {
  id: string
  sourceScenarioId?: string
  title: string
  summary: string
  judgment?: 'use' | 'avoid'
  variant?: string
  preview: ConfiguredDemoUsagePreview
}

export interface ConfiguredDemoUsagePreview {
  kind: 'form' | 'confirm' | 'alert' | 'list' | 'visual' | 'radio' | 'checkbox' | 'link' | 'button' | 'select' | 'input' | 'input-number' | 'autocomplete' | 'textarea' | 'rate' | 'slider' | 'date-picker' | 'time-picker' | 'switch' | 'upload' | 'popover' | 'avatar' | 'badge'
  visualGrammar?: 'axis' | 'grid' | 'metric' | 'table'
  visualColumns?: string[]
  columns?: number
  metricLabel?: string
  metricValue?: string | number
  metricUnit?: string
  metricTrend?: string
  metricTrendLabel?: string
  eyebrow?: string
  title: string
  label?: string
  detail?: string
  triggerLabel?: string
  panelTitle?: string
  panelText?: string
  closeLabel?: string
  rows?: Array<{ label: string; value: string } | [string, string]>
  items?: Array<{ label: string; detail?: string }>
  formFields?: Array<{
    id: string
    label: string
    type: 'text' | 'select'
    value?: string
    placeholder?: string
    options?: ConfiguredDemoChoiceOption[]
  }>
  formSubmitLabel?: string
  formSubmittedLabel?: string
  formResult?: string
  radioName?: string
  initialValue?: string
  initialValues?: string[]
  linkLabel?: string
  href?: string
  external?: boolean
  current?: boolean
  buttonLabel?: string
  buttonIcon?: string
  buttonVariant?: 'primary' | 'danger' | 'outline' | 'text'
  buttonResult?: string
  inputType?: 'text' | 'number' | 'date' | 'time'
  inputValue?: string
  inputPlaceholder?: string
  inputNumberMin?: number
  inputNumberMax?: number
  inputNumberStep?: number
  inputNumberUnit?: string
  sliderMin?: number
  sliderMax?: number
  sliderStep?: number
  sliderValue?: number
  sliderUnit?: string
  switchValue?: boolean
  timeValue?: string
  uploadLabel?: string
  uploadAccept?: string
  rateValue?: number
  rateMax?: number
  rateReadonly?: boolean
  rateResult?: string
  dateValue?: string
  dateMin?: string
  dateMax?: string
  dateDisabledDates?: string[]
  dateReadonly?: boolean
  dateResult?: string
  selectResult?: string
  avatarFallback?: string
  avatarAlt?: string
  avatarStatus?: 'online' | 'busy' | 'offline'
  avatarSize?: 'sm' | 'md' | 'lg' | 'xl'
  badgeLabel?: string
  badgeTone?: 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'accent'
  badgeVariant?: 'soft' | 'outline' | 'solid'
  badgeDot?: boolean
  options?: ConfiguredDemoChoiceOption[]
  actions?: Array<{ label: string; variant?: 'primary' | 'outline' | 'text' | 'danger' }>
  note?: string
}

export interface ConfiguredDemoSearchItem {
  title: string
  description: string
  keywords?: string
  href?: string
  target?: string
  rel?: string
  external?: boolean
  hint?: string
  keyboard?: string
}

export interface ConfiguredDemoLink {
  id: string
  label: string
  href: string
  target?: string
  rel?: string
  external?: boolean
  hint?: string
  keyboard?: string
  ariaCurrent?: 'page' | 'step' | 'location' | 'date' | 'time' | boolean
  ariaDisabled?: boolean
  tabbable?: boolean
}

export interface ConfiguredDemoSearchConfig {
  eyebrow?: string
  title?: string
  icon?: string
  label?: string
  placeholder?: string
  clearLabel?: string
  submitLabel?: string
  retryLabel?: string
  processingLabel?: string
  successLabel?: string
  processingText?: string
  successText?: string
  errorText?: string
  durationMs?: number
  nativeClear?: boolean
  emptyText?: string
  noResultText?: string
  items: ConfiguredDemoSearchItem[]
}

export interface ConfiguredDemoSaveConfig {
  id?: string
  eyebrow?: string
  title?: string
  icon?: string
  fieldLabel?: string
  placeholder?: string
  inputType?: 'text' | 'tel' | 'email' | 'textarea'
  actionLabel?: string
  retryLabel?: string
  processingLabel?: string
  successLabel?: string
  idleText?: string
  errorText?: string
  processingText?: string
  successText?: string
  durationMs?: number
  initialValue?: string
  rows?: number
  minLength?: number
  maxLength?: number
  wrap?: 'soft' | 'hard' | 'off'
  outcome?: 'success' | 'failure'
  successValue?: string
  failureValue?: string
  failureText?: string
  panels?: ConfiguredDemoSavePanel[]
}

export interface ConfiguredDemoSavePanel extends Omit<ConfiguredDemoSaveConfig, 'panels'> {
  id: string
}

export interface ConfiguredDemoSelectionOption {
  id: string
  label: string
  arrival?: string
  summary?: string
  values?: Record<string, string>
}

export interface ConfiguredDemoSelectionConfig {
  eyebrow?: string
  title?: string
  subtitle?: string
  meta?: string
  icon?: string
  label?: string
  placeholder?: string
  options: ConfiguredDemoSelectionOption[]
  controlType?: 'radio' | 'select'
  name?: string
  confirmLabelByOption?: Record<string, string>
  failureToggleLabel?: string
  confirmLabel?: string
  retryLabel?: string
  processingLabel?: string
  idleText?: string
  readyText?: string
  processingText?: string
  successText?: string
  failureText?: string
  durationMs?: number
  links?: ConfiguredDemoLink[]
}

export interface ConfiguredDemoSummaryItem {
  id: string
  label: string
  before: string
  success?: string
  source?: string
}

export interface TermDemoValueContract {
  value: unknown
  unit: string | null
  visible: string
}

export interface TermDemoBehaviorContract {
  scene: string
  sceneCausality?: Record<string, unknown>
  promise?: string
  learningPurpose?: Record<string, unknown>
  visibleSubject: { id: string; kind: string; label: string } | string
  control: {
    kind: string
    label: string
    interactive?: boolean
    [key: string]: unknown
  }
  initialValue: TermDemoValueContract
  userAction: { event: string; targetId: string; description: string } | string | null
  processingState: {
    required: boolean
    stateId?: string | null
    duplicateActivation: string
    disabledControlIds?: string[]
    visibleEvidence?: string | null
  }
  resultValue: TermDemoValueContract
  resultMode?: string
  visibleResult: { summary: string; value: unknown; valueRef: string; effectRefs: string[] } | string
  observableEffects?: Array<Record<string, unknown>>
  stateModel?: { initial: string; states: string[]; transitions: Array<Record<string, unknown>> }
  failureBehavior: Record<string, unknown> | string
  resetBehavior: Record<string, unknown> | string
  readOnly: boolean
  notificationBehavior: Record<string, unknown> | string | null
  accessibility: {
    name: string
    keyboard: string[]
  }
}

export interface ConfiguredDemoFormControlItem {
  id: string
  sourceScenarioId?: string
  behaviorContract?: TermDemoBehaviorContract
  kind?: string
  usageRole?: 'presentation' | 'input' | 'feedback'
  actionMode?: 'none' | 'direct' | 'submit'
  notificationMode?: 'shared-message-host' | 'inline-durable-state'
  inlineFeedback?: boolean
  contentDensityProfile?: 'compact-single-control' | 'compact-choice' | 'save-refresh'
  eyebrow?: string
  title: string
  helper?: string
  initialValue?: string
  initialOpen?: boolean
  successValue?: string
  failureValue?: string
  failureSummary?: string
  placeholder?: string
  rows?: number
  minLength?: number
  maxLength?: number
  wrap?: 'soft' | 'hard' | 'off'
  inputMode?: 'text' | 'search' | 'none' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal'
  suggestions?: string[]
  checkboxOptions?: string[]
  displayBlocks?: Array<{ label: string; value: string; detail?: string }>
  actionLabel?: string
  rangeLabel?: string
  rangeMin?: number
  rangeMax?: number
  rangeStep?: number
  rangeUnit?: string
  rangeInitialValue?: number
  preset?: 'idle' | 'processing' | 'success' | 'failure' | 'error'
  outcome?: 'success' | 'failure'
}

export interface ConfiguredDemoConfig extends Record<string, unknown> {
  renderMode: typeof CONFIGURED_DEMO_RENDER_MODE
  schemaVersion: typeof CONFIGURED_DEMO_SCHEMA_VERSION
  templateKey: ConfiguredDemoTemplateKey
  eyebrow?: string
  title?: string
  description?: string
  playbackMode?: 'manual-entry-local-sequence' | 'hero-autoplay'
  canvasLayout?: 'subject-fill'
  effectLogic?: Record<string, unknown>
  failureToggle?: ConfiguredDemoFailureToggle
  cards?: ConfiguredDemoCard[]
  variants?: ConfiguredDemoVariant[]
  scenarios?: ConfiguredDemoBehaviorScenario[]
  usageItems?: ConfiguredDemoUsageScenario[]
  search?: ConfiguredDemoSearchConfig
  save?: ConfiguredDemoSaveConfig
  selection?: ConfiguredDemoSelectionConfig
  summary?: ConfiguredDemoSummaryItem[]
  items?: ConfiguredDemoFormControlItem[]
  radioHero?: ConfiguredDemoRadioHeroConfig
  checkboxHero?: ConfiguredDemoCheckboxHeroConfig
  conceptHero?: ConfiguredDemoConceptHeroConfig
}

export function isConfiguredDemoTemplateKey(value: unknown): value is ConfiguredDemoTemplateKey {
  return value === 'radio-hero'
    || value === 'checkbox-hero'
    || value === 'radio-cards'
    || value === 'checkbox-cards'
    || value === 'search-save'
    || value === 'form-controls'
    || value === 'profile-save-flow'
    || value === 'profile-refresh-debug'
    || value === 'concept-hero'
    || value === 'variants-grid'
    || value === 'behavior-scenarios'
    || value === 'usage-scenarios'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function isConfiguredDemoConfig(value: unknown): value is ConfiguredDemoConfig {
  if (!isRecord(value)) return false
  const config = value
  if (config.renderMode !== CONFIGURED_DEMO_RENDER_MODE
    || config.schemaVersion !== CONFIGURED_DEMO_SCHEMA_VERSION
    || !isConfiguredDemoTemplateKey(config.templateKey)) return false

  if (config.templateKey === 'radio-hero') {
    return isRecord(config.radioHero) && Array.isArray(config.radioHero.options)
  }
  if (config.templateKey === 'checkbox-hero') {
    return isRecord(config.checkboxHero) && Array.isArray(config.checkboxHero.options)
  }
  if (config.templateKey === 'concept-hero') {
    return isRecord(config.conceptHero)
      && typeof config.conceptHero.subjectLabel === 'string'
      && typeof config.conceptHero.sceneLabel === 'string'
      && typeof config.conceptHero.kind === 'string'
      && isConfiguredDemoConceptHeroScene(config.conceptHero.sceneType)
  }
  if (config.templateKey === 'radio-cards' || config.templateKey === 'checkbox-cards') {
    return Array.isArray(config.cards)
  }
  if (config.templateKey === 'variants-grid') return Array.isArray(config.variants)
  if (config.templateKey === 'behavior-scenarios') return Array.isArray(config.scenarios)
  if (config.templateKey === 'usage-scenarios') return Array.isArray(config.usageItems)
  if (config.templateKey === 'search-save') {
    return isRecord(config.search)
      && Array.isArray(config.search.items)
      && isRecord(config.save)
      && (!Array.isArray(config.save.panels) || config.save.panels.length <= 2)
  }
  if (config.templateKey === 'form-controls') return Array.isArray(config.items)
  if (config.templateKey === 'profile-save-flow' || config.templateKey === 'profile-refresh-debug') return true
  return false
}
