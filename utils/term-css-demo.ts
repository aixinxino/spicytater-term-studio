import { isConfiguredDemoConfig } from '~/types/term-configured-demo'

export const TERM_DEMO_HTML_LIMIT = 8000
export const TERM_DEMO_CSS_LIMIT = 20000

const forbiddenHtml = /<\s*\/?\s*(?:script|style|iframe|object|embed|link|meta|base|form|img|audio|video|source|canvas)\b|(?:^|[\s"'`])on[a-z0-9_-]+\s*=|(?:src|action|formaction|srcdoc|style)\s*=/i
const hrefAttribute = /<a\b[^>]*\bhref\s*=\s*["']([^"']*)["']/gi
const forbiddenCss = /@import\b|@font-face\b|url\s*\(|expression\s*\(|javascript\s*:|behavior\s*:|-moz-binding\b|<\/style/i
const controlCharacter = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/

export function validateTermDemoSource(html: string, css: string) {
  if (!html.trim() || !css.trim()) return 'HTML 和 CSS 都不能为空。'
  if (html.length > TERM_DEMO_HTML_LIMIT) return `HTML 不能超过 ${TERM_DEMO_HTML_LIMIT} 个字符。`
  if (css.length > TERM_DEMO_CSS_LIMIT) return `CSS 不能超过 ${TERM_DEMO_CSS_LIMIT} 个字符。`
  if (controlCharacter.test(html) || controlCharacter.test(css)) return '代码中包含不支持的控制字符。'
  if (forbiddenHtml.test(html)) return 'HTML 只能使用静态结构，不能包含脚本、外部资源、表单或内联事件。'
  for (const match of html.matchAll(hrefAttribute)) {
    const href = String(match[1] || '').trim()
    if (!href.startsWith('#') || href === '#') return '演示中的链接只能指向当前演示内的有效锚点。'
  }
  if (forbiddenCss.test(css)) return 'CSS 不能导入字体、图片、网络资源或可执行内容。'
  return ''
}

export function validateTermDemoContract(
  config: Record<string, unknown>,
  context: { termSlug?: string; nodeId?: string } = {},
) {
  const nodeId = context.nodeId || ''
  const termSlug = context.termSlug || ''
  const playbackMode = typeof config.playbackMode === 'string' ? config.playbackMode : ''
  const html = typeof config.html === 'string' ? config.html : ''
  const css = typeof config.css === 'string' ? config.css : ''

  if (config.renderMode === 'configured-demo') {
    if (!isConfiguredDemoConfig(config)) return '公共演示配置缺少有效的 schemaVersion 或 templateKey。'
    const isHeroRadio = config.templateKey === 'radio-hero'
    const isHeroCheckbox = config.templateKey === 'checkbox-hero'
    const isConceptHero = config.templateKey === 'concept-hero'
    const isConfiguredHero = isHeroRadio || isHeroCheckbox || isConceptHero
    if (config.playbackMode
      && config.playbackMode !== 'manual-entry-local-sequence'
      && !(isConfiguredHero && config.playbackMode === 'hero-autoplay')) {
      return '公共配置演示必须由用户手动进入，不能自动播放。'
    }
    if (isHeroRadio && (!config.radioHero || !Array.isArray(config.radioHero.options))) {
      return 'Radio Hero 演示必须包含 radioHero.options 配置。'
    }
    if (isHeroCheckbox && (!config.checkboxHero || !Array.isArray(config.checkboxHero.options))) {
      return 'Checkbox Hero 演示必须包含 checkboxHero.options 配置。'
    }
    if (config.templateKey === 'variants-grid' && !Array.isArray(config.variants)) {
      return 'Variants 演示必须包含 variants 配置。'
    }
    if (config.templateKey === 'behavior-scenarios' && !Array.isArray(config.scenarios)) {
      return 'Behavior Scenarios 演示必须包含 scenarios 配置。'
    }
    if (config.templateKey === 'usage-scenarios' && !Array.isArray(config.usageItems)) {
      return 'Usage Scenarios 演示必须包含 usageItems 配置。'
    }
    if (config.templateKey === 'search-save' && (!config.search || !config.save)) {
      return '搜索与保存演示必须同时包含 search 和 save 配置。'
    }
  }

  if (nodeId === 'markdown-source-preview-demo' || (termSlug === 'markdown' && nodeId.endsWith('-source-preview-demo'))) {
    if (playbackMode !== 'hero-autoplay' && playbackMode !== 'narrative') {
      return 'Markdown 首个演示必须使用 hero-autoplay 自动播放，并保留最终状态。'
    }

    const feedbackRule = css.match(/\.story-feedback\s*\{([^}]*)\}/i)?.[1] || ''
    const feedbackLayerRule = css.match(/\.story-feedback\s*>\s*span\s*\{([^}]*)\}/i)?.[1] || ''
    const hasIsolatedFeedbackSlot = /position\s*:\s*relative/i.test(feedbackRule)
      && /(?:display\s*:\s*grid|grid-template-columns\s*:)/i.test(feedbackRule)
      && /visibility\s*:\s*hidden/i.test(feedbackLayerRule)
    const hasVisibilityWindow = (name: string) => {
      const block = css.match(new RegExp('@keyframes\\s+' + name + '\\s*\\{((?:[^{}]|\\{[^{}]*\\})*)\\}', 'i'))?.[1] || ''
      return /visibility\s*:\s*hidden/i.test(block) && /visibility\s*:\s*visible/i.test(block)
    }
    const hasExclusiveStateWindows = hasVisibilityWindow('storyFeedbackSource')
      && hasVisibilityWindow('storyFeedbackScan')
      && hasVisibilityWindow('storyFeedbackDone')

    if (!hasIsolatedFeedbackSlot || !hasExclusiveStateWindows) {
      return 'Markdown 首个动画的状态文案必须使用固定单槽图层和互斥可见时间窗，不能让多段文字同时叠放。'
    }
  }

  if ((nodeId === 'textarea-definition-demo' || (termSlug === 'textarea' && nodeId.endsWith('-definition-demo'))) && playbackMode !== 'hero-autoplay' && playbackMode !== 'narrative') {
    return 'Textarea 首个演示必须使用 hero-autoplay 自动播放，并保留最终状态。'
  }

  if ((nodeId === 'textarea-limits-demo' || (termSlug === 'textarea' && nodeId.endsWith('-limits-demo'))) && config.renderMode !== 'configured-demo') {
    if (/type\s*=\s*["']radio["']/i.test(html) || /name\s*=\s*["']limit-zone["']/i.test(html)) {
      return 'Textarea 字数限制演示必须一次展开三个示例，不能用 radio、tabs 或 segmented 切换。'
    }
    if ((html.match(/<textarea\b/gi) || []).length < 3) {
      return 'Textarea 字数限制演示必须同时包含三个真实 textarea 示例。'
    }
  }

  return ''
}

// HTML/CSS 演示是可选的高级内容。默认只提供一个中性的空白模板，
// 不再根据词条名称注入 State、API 或 Git Branch 的固定样例。
export function defaultTermDemoSource(_engineKey = 'flow') {
  return {
    html: `<section class="term-custom-demo">
  <input id="term-custom-action" type="checkbox">
  <label for="term-custom-action">执行操作</label>
  <p><span>等待操作</span><strong>操作已经完成</strong></p>
</section>`,
    css: `.term-custom-demo {
  width: 100%;
  display: grid;
  justify-items: start;
  gap: 12px;
  color: #101828;
}

.term-custom-demo input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.term-custom-demo label {
  min-height: 44px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  border-radius: 10px;
  color: #fff;
  background: #5270df;
  font-weight: 800;
  cursor: pointer;
}

.term-custom-demo p {
  margin: 0;
  color: #667085;
  line-height: 1.65;
  display: grid;
}

.term-custom-demo p > * {
  grid-area: 1 / 1;
}

.term-custom-demo strong {
  color: #18794e;
  opacity: 0;
}

#term-custom-action:checked ~ p span {
  opacity: 0;
}

#term-custom-action:checked ~ p strong {
  opacity: 1;
}`,
  }
}
