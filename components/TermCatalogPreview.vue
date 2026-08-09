<template>
  <div class="catalog-preview" :data-kind="kind">
    <template v-if="isCompactIllustrationKind">
      <template v-if="kind === 'frontend'">
        <div id="frontend-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--frontend" aria-label="前端页面、样式和交互分工示意">
          <div class="catalog-mini__browserbar"><i></i><i></i><i></i><span>{{ frontendPreviewConfig.domain }}</span><small>已连接</small></div>
          <div class="catalog-mini__frontend-board">
            <div class="catalog-mini__frontend-page">
              <small>页面</small>
              <strong>{{ frontendPreviewConfig.title }}</strong>
              <span>{{ frontendPreviewConfig.inputLabel }}：{{ frontendCode || '阿宁' }}</span>
              <div class="catalog-mini__line"></div>
              <div class="catalog-mini__line is-short"></div>
            </div>
            <div class="catalog-mini__frontend-panel"><span>UI</span><b>页面反馈</b><em :class="{ 'is-saved': frontClicked }">{{ frontClicked ? '已保存' : '待处理' }}</em></div>
          </div>
          <div class="catalog-mini__footer">
            <span>HTML 内容结构</span><span>CSS 样式规则</span>
            <UiButton id="frontend-catalog-control" type="button" size="sm" variant="text" :disabled="!frontendCode.trim()" @click.prevent="frontClicked = !frontClicked">{{ frontClicked ? frontendPreviewConfig.successAction : frontendPreviewConfig.action }}</UiButton>
          </div>
        </div>
      </template>

      <template v-else-if="kind === 'component'">
        <div id="component-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--component" aria-label="组件复用示意">
          <div class="catalog-mini__flow">
            <span class="catalog-mini__flow-node is-source">资料数据</span><b>→</b>
            <span class="catalog-mini__flow-node is-component"><small>组件</small><strong>{{ componentPreviewConfig.title }}</strong></span><b>→</b>
            <span class="catalog-mini__flow-node"><code>&lt;{{ componentPreviewConfig.title }} /&gt;</code></span>
          </div>
          <small class="catalog-mini__caption">同一套资料卡，在不同页面保持同样的结构和信息。</small>
          <UiButton id="component-catalog-control" type="button" size="sm" variant="text" :loading="componentUpdating" :disabled="componentUpdating || componentUpdated" @click.prevent="runComponentCatalogPreview">{{ componentUpdating ? '更新中…' : componentUpdated ? componentPreviewConfig.successAction : componentPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'state'">
        <div id="state-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--state" aria-label="状态变化示意">
          <div class="catalog-mini__state-card"><span>昵称</span><strong>小林</strong><UiBadge :tone="stateDone ? 'success' : 'neutral'" variant="soft" size="sm">{{ stateDone ? '已保存' : '未保存' }}</UiBadge></div>
          <div class="catalog-mini__state-track"><span>未提交</span><span>保存中…</span><UiButton id="state-catalog-control" type="button" size="sm" variant="text" :loading="stateUpdating" :disabled="stateUpdating || stateDone" @click.prevent="runStateCatalogPreview">{{ stateDone ? '✓ 已保存' : '保存文章' }}</UiButton><span>重试</span></div>
        </div>
      </template>

      <template v-else-if="kind === 'html'">
        <div id="html-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--html" aria-label="HTML 页面结构示意">
          <div class="catalog-mini__code-tree"><span>&lt;header&gt;</span><strong>{{ htmlPreviewConfig.title }}</strong><span>&lt;main&gt;</span><span>&lt;h1&gt;标题&lt;/h1&gt;</span><span>&lt;a&gt;入口&lt;/a&gt;</span></div>
          <div class="catalog-mini__page"><small>小型的主页</small><strong>{{ htmlPreviewConfig.title }}</strong><span>我喜欢阅读和回顾。</span></div>
          <UiButton id="html-catalog-control" type="button" size="sm" variant="text" class="catalog-mini__hidden-action" @click.prevent="htmlExpanded = !htmlExpanded">{{ htmlExpanded ? htmlPreviewConfig.successAction : htmlPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'dom'">
        <div id="dom-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--dom" data-renderer-kind="dom" data-dom-grammar="tree" aria-label="DOM 页面对象树示意">
          <div class="catalog-mini__dom-source"><small>页面内容</small><strong>{{ domPreviewConfig.title }}</strong><span>标题 · 行程卡片 · 动作</span></div>
          <div id="dom-catalog-layout" class="catalog-mini__dom-tree" :class="domPreviewExpanded ? 'is-expanded' : 'is-summary'">
            <span>&lt;main&gt; 页面主体</span><span v-if="domPreviewExpanded">└ &lt;article&gt; 行程卡片</span><span v-if="domPreviewExpanded">　└ &lt;button&gt; 展开详情</span>
          </div>
          <UiButton id="dom-catalog-control" type="button" size="sm" variant="text" :loading="domPreviewExpanding" :disabled="domPreviewExpanding || domPreviewExpanded" @click.prevent="runDomCatalogPreview">{{ domPreviewExpanding ? domPreviewConfig.processingAction : domPreviewExpanded ? domPreviewConfig.successAction : domPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'api'">
        <div id="api-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--api" :class="`is-${apiCatalogPhase}`" data-renderer-kind="api" data-api-grammar="request-response" aria-label="接口请求与返回示意">
          <div class="catalog-mini__api-route">
            <span>{{ apiCatalogConfig.method }}</span>
            <code>{{ apiCatalogConfig.endpoint }}</code>
            <UiBadge :tone="apiCatalogPhase === 'success' ? 'success' : apiCatalogPhase === 'processing' ? 'info' : 'neutral'" variant="soft" size="sm">{{ apiCatalogPhase === 'success' ? apiCatalogConfig.successStatus : apiCatalogPhase === 'processing' ? '处理中' : '待发送' }}</UiBadge>
          </div>
          <div class="catalog-mini__api-flow">
            <div class="catalog-mini__api-request">
              <small>{{ apiCatalogConfig.requestLabel }}</small>
              <strong>{{ apiCatalogConfig.requestValue }}</strong>
              <code>{{ apiCatalogConfig.requestDetail }}</code>
            </div>
            <ArrowRight class="catalog-mini__api-arrow" aria-hidden="true" />
            <div class="catalog-mini__api-response" :class="{ 'is-success': apiCatalogPhase === 'success' }">
              <small>{{ apiCatalogConfig.responseLabel }}</small>
              <strong>{{ apiCatalogPhase === 'success' ? apiCatalogConfig.responseValue : apiCatalogPhase === 'processing' ? apiCatalogConfig.processingResponse : apiCatalogConfig.initialResponse }}</strong>
            </div>
          </div>
          <div class="catalog-mini__api-footer">
            <small v-if="apiCatalogPhase === 'processing'">{{ apiCatalogConfig.processingSummary }}</small>
            <UiButton id="api-catalog-control" type="button" size="sm" variant="text" :loading="apiCatalogPhase === 'processing'" :disabled="apiCatalogPhase !== 'idle'" @click.prevent="runApiCatalogPreview">{{ apiCatalogPhase === 'success' ? apiCatalogConfig.successAction : apiCatalogPhase === 'processing' ? apiCatalogConfig.processingAction : apiCatalogConfig.action }}</UiButton>
          </div>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-flow'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--flow" :class="`is-${coreCatalogPhase}`" data-renderer-kind="catalog-flow" :data-contract-key="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}流程预览`">
          <div class="catalog-contract__eyebrow"><span>事件流</span><UiBadge :tone="coreCatalogPhase === 'success' ? 'success' : coreCatalogPhase === 'processing' ? 'info' : 'neutral'" variant="soft" size="sm">{{ catalogContractStatus }}</UiBadge></div>
          <div class="catalog-flow__rail"><div class="catalog-flow__node"><small>入口</small><strong>{{ catalogContractConfig.action }}</strong></div><b>→</b><div class="catalog-flow__node is-state"><small>当前状态</small><strong>{{ catalogContractCurrentValue }}</strong></div><b>→</b><div class="catalog-flow__node is-result"><small>结果</small><strong>{{ catalogContractConfig.successValue }}</strong></div></div>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-data'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--data" :class="`is-${coreCatalogPhase}`" data-renderer-kind="catalog-data" :data-contract-key="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}数据结构预览`">
          <div class="catalog-contract__eyebrow"><span>数据对象</span><UiBadge :tone="coreCatalogPhase === 'success' ? 'success' : coreCatalogPhase === 'processing' ? 'info' : 'neutral'" variant="soft" size="sm">{{ catalogContractStatus }}</UiBadge></div>
          <div class="catalog-data__canvas"><code>{</code><div><span v-for="item in catalogContractConfig.items" :key="item.label"><b>"{{ item.label }}"</b><em>:</em><small>{{ item.value }}</small></span></div><code>}</code></div>
          <div class="catalog-data__result"><small>{{ catalogContractConfig.subjectLabel }}</small><strong>{{ catalogContractCurrentValue }}</strong></div>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-alert'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--alert" :class="`is-${coreCatalogPhase}`" data-renderer-kind="catalog-alert" data-alert-grammar="inline-warning" :data-alert-severity="catalogContractConfig.alertSeverity" :aria-label="`${catalogContractConfig.title}警告预览`">
          <div class="catalog-alert__form-head"><span><small>{{ catalogContractConfig.alertContext }}</small><strong>{{ catalogContractConfig.title }}</strong></span><UiBadge :tone="coreCatalogPhase === 'success' ? 'warning' : coreCatalogPhase === 'processing' ? 'info' : 'neutral'" variant="soft" size="sm">{{ coreCatalogPhase === 'success' ? '需处理' : coreCatalogPhase === 'processing' ? '检查中' : '待检查' }}</UiBadge></div>
          <div class="catalog-alert__fields" aria-label="表单必填字段"><span v-for="field in catalogContractConfig.alertFields" :key="field.label"><small>必填 · {{ field.state || '待填写' }}</small><b>{{ field.label }}</b><i :class="{ 'is-missing': field.state !== '已填写' }"></i></span></div>
          <div class="catalog-alert__notice" role="status" aria-live="polite"><TriangleAlert aria-hidden="true" /><span><strong>{{ coreCatalogPhase === 'success' ? catalogContractConfig.alertTitle : coreCatalogPhase === 'processing' ? catalogContractConfig.alertProcessingTitle : catalogContractConfig.alertInitialTitle }}</strong><small>{{ coreCatalogCurrentEvidence }}</small></span></div>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-state'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--state-contract" :class="[`is-${coreCatalogPhase}`, `is-${catalogContractConfig.templateKey}`]" data-renderer-kind="catalog-state" :data-state-grammar="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}状态预览`">
          <div class="catalog-contract__eyebrow"><span>{{ catalogContractConfig.title }}</span><UiBadge :tone="coreCatalogPhase === 'success' ? 'success' : coreCatalogPhase === 'processing' ? 'info' : 'neutral'" variant="soft" size="sm">{{ catalogContractStatus }}</UiBadge></div>
          <div class="catalog-state__track"><span class="is-before"><small>之前</small><strong>{{ catalogContractConfig.initialValue }}</strong></span><i :class="`is-${coreCatalogPhase}`"></i><span class="is-after"><small>结果</small><strong>{{ catalogContractConfig.successValue }}</strong></span></div>
          <p>{{ catalogContractCurrentValue }}</p>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-overlay'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--overlay" :class="[`is-${coreCatalogPhase}`, `is-${catalogContractConfig.templateKey}`]" data-renderer-kind="catalog-overlay" :data-overlay-grammar="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}浮层预览`">
          <div class="catalog-overlay__backdrop"></div><div class="catalog-overlay__anchor"><span>{{ catalogContractConfig.subjectLabel }}</span><small>{{ catalogContractConfig.initialValue }}</small></div><div class="catalog-overlay__panel"><header><strong>{{ catalogContractConfig.title }}</strong><UiBadge :tone="coreCatalogPhase === 'success' ? 'success' : 'neutral'" variant="soft" size="sm">{{ catalogContractStatus }}</UiBadge></header><p>{{ catalogContractCurrentValue }}</p><small>{{ catalogContractConfig.successValue }}</small></div>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-navigation'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--navigation" :class="`is-${coreCatalogPhase}`" data-renderer-kind="catalog-navigation" :data-navigation-grammar="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}导航预览`">
          <div class="catalog-navigation__path"><span v-for="(item, index) in catalogContractConfig.items" :key="item.label" :class="{ 'is-active': coreCatalogPhase === 'success' && index === catalogContractConfig.items.length - 1 }"><b>{{ index + 1 }}</b>{{ item.label }}</span></div><div class="catalog-navigation__detail"><small>{{ catalogContractConfig.subjectLabel }}</small><strong>{{ catalogContractCurrentValue }}</strong></div>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="props.slug === 'footer'">
        <div id="footer-catalog-subject" class="catalog-preview__illustration catalog-footer-preview" data-renderer-kind="footer-static" aria-label="页面底部页脚预览">
          <div class="catalog-footer-preview__body"><i></i><i></i></div>
          <footer><strong>城市漫游</strong><nav aria-label="页脚补充导航"><span>关于</span><span>帮助</span><span>隐私</span></nav><small>返回顶部 ↑</small></footer>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-layout'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--layout-contract" :class="[`is-${coreCatalogPhase}`, `is-${catalogContractConfig.templateKey}`]" data-renderer-kind="catalog-layout" :data-layout-grammar="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}布局预览`">
          <div class="catalog-layout__chrome"><span></span><span></span><span></span><strong>{{ catalogContractConfig.title }}</strong></div><div class="catalog-layout__zones"><span v-for="item in catalogContractConfig.items" :key="item.label"><b>{{ item.label }}</b><small>{{ item.value }}</small></span></div><div class="catalog-layout__result"><strong>{{ catalogContractCurrentValue }}</strong><small>{{ catalogContractStatus }}</small></div>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-motion'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--motion" :class="`is-${coreCatalogPhase}`" data-renderer-kind="catalog-motion" :data-motion-grammar="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}动效预览`">
          <div class="catalog-motion__stage"><span v-for="(item, index) in catalogContractConfig.items" :key="item.label" :class="{ 'is-active': coreCatalogPhase === 'success' || (coreCatalogPhase === 'processing' && index === 1) }"><i></i><small>{{ item.label }}</small><b>{{ item.value }}</b></span></div><p>{{ catalogContractCurrentValue }}</p>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-token'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--token" :class="`is-${coreCatalogPhase}`" data-renderer-kind="catalog-token" :data-token-grammar="catalogContractConfig.templateKey" :aria-label="`${catalogContractConfig.title}令牌预览`">
          <div class="catalog-token__sample"><span class="catalog-token__swatch"></span><strong>{{ catalogContractConfig.title }}</strong><small>{{ catalogContractConfig.initialValue }}</small></div><div class="catalog-token__values"><span v-for="item in catalogContractConfig.items" :key="item.label"><b>{{ item.label }}</b><small>{{ item.value }}</small></span></div><p>{{ catalogContractCurrentValue }}</p>
          <UiButton :id="`${props.slug}-catalog-control`" type="button" size="sm" variant="text" :loading="coreCatalogPhase === 'processing'" :disabled="coreCatalogPhase !== 'idle'" @click.prevent="runCoreCatalogPreview">{{ catalogContractActionLabel }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'catalog-missing'">
        <div :id="`${props.slug}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--contract catalog-mini--missing" data-renderer-kind="catalog-missing" role="alert">
          <Shapes aria-hidden="true" /><strong>预览契约缺少可执行字段</strong><small>{{ props.catalogPreview?.templateKey || props.slug }} 未注册或未提供完整状态值。</small>
        </div>
      </template>

      <template v-else-if="kind === 'markdown'">
        <div id="markdown-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--markdown" aria-label="Markdown 源文档到页面示意">
          <div class="catalog-mini__markdown-source"><small>SOURCE · 源码</small><span># {{ markdownPreviewConfig.title }}</span><span>- 页面结构</span><span>- 内容说明</span><span>npm run dev</span></div>
          <b class="catalog-mini__transform">→</b>
          <div class="catalog-mini__markdown-rendered"><small>RENDERED · 渲染后</small><strong>{{ markdownPreviewConfig.title }}</strong><span>{{ markdownPreviewConfig.description }}</span><code>npm run dev</code></div>
          <UiButton id="markdown-catalog-control" type="button" size="sm" variant="text" class="catalog-mini__hidden-action" @click.prevent="markdownExpanded = !markdownExpanded">{{ markdownExpanded ? markdownPreviewConfig.successAction : markdownPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'css'">
        <div id="css-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--css" aria-label="CSS 规则作用示意">
          <div class="catalog-mini__css-rule"><span>{{ cssPreviewConfig.rules[0]?.selector || '.card' }}</span><b>颜色、间距、边框</b><small>{{ cssPreviewConfig.title }}</small></div>
          <b class="catalog-mini__transform">→</b>
          <div class="catalog-mini__css-result"><small>{{ cssPreviewConfig.title }}</small><strong>已应用样式</strong><span></span><span class="is-short"></span></div>
          <UiButton id="css-catalog-control" type="button" size="sm" variant="text" class="catalog-mini__hidden-action" @click.prevent="cssExpanded = !cssExpanded">{{ cssExpanded ? cssPreviewConfig.successAction : cssPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'flex' || kind === 'grid' || kind === 'responsive' || kind === 'card-grid'">
        <div :id="`${kind}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--layout" :class="`is-${kind}`" :data-layout-model="layoutPreviewConfig.grammar.model" :data-visible-items="layoutPreviewConfig.grammar.visibleItems" :aria-label="`${title}布局示意`">
          <div class="catalog-mini__layout-head"><strong>{{ layoutPreviewConfig.title }}</strong><small>{{ kind === 'flex' ? (flexPreviewArranged ? '同一行' : '上下堆叠') : kind === 'grid' ? (gridPreviewArranged ? '两列网格' : '单列堆叠') : kind === 'responsive' ? (responsivePreviewAdapted ? '手机单列' : '桌面三列') : (cardGridPreviewArranged ? '两列网格' : '单列堆叠') }}</small></div>
          <div class="catalog-mini__layout-items" :class="[
            { 'is-processing': (kind === 'flex' && flexPreviewArranging) || (kind === 'grid' && gridPreviewArranging) || (kind === 'responsive' && responsivePreviewAdapting) || (kind === 'card-grid' && cardGridPreviewArranging) },
            { 'is-stacked': (kind === 'flex' && !flexPreviewArranged) || (kind === 'grid' && !gridPreviewArranged) || (kind === 'card-grid' && !cardGridPreviewArranged), 'is-arranged': (kind === 'flex' && flexPreviewArranged) || (kind === 'grid' && gridPreviewArranged) || (kind === 'card-grid' && cardGridPreviewArranged) },
            { 'is-desktop': kind === 'responsive' && !responsivePreviewAdapted, 'is-adapted': kind === 'responsive' && responsivePreviewAdapted },
          ]">
            <span v-for="(item, index) in layoutPreviewCards" :key="`${kind}-${index}`"><b>{{ item.label }}</b><small>{{ item.value }}</small></span>
          </div>
          <UiButton :id="`${kind}-catalog-control`" type="button" size="sm" variant="text" :loading="(kind === 'flex' && flexPreviewArranging) || (kind === 'grid' && gridPreviewArranging) || (kind === 'responsive' && responsivePreviewAdapting) || (kind === 'card-grid' && cardGridPreviewArranging)" :disabled="(kind === 'flex' && (flexPreviewArranging || flexPreviewArranged)) || (kind === 'grid' && (gridPreviewArranging || gridPreviewArranged)) || (kind === 'responsive' && (responsivePreviewAdapting || responsivePreviewAdapted)) || (kind === 'card-grid' && (cardGridPreviewArranging || cardGridPreviewArranged))" @click.prevent="kind === 'flex' ? runFlexCatalogPreview() : kind === 'grid' ? runGridCatalogPreview() : kind === 'responsive' ? runResponsiveCatalogPreview() : runCardGridCatalogPreview()">{{ kind === 'flex' ? (flexPreviewArranging ? flexPreviewConfig.processingAction : flexPreviewArranged ? flexPreviewConfig.successAction : flexPreviewConfig.action) : kind === 'grid' ? (gridPreviewArranging ? gridPreviewConfig.processingAction : gridPreviewArranged ? gridPreviewConfig.successAction : gridPreviewConfig.action) : kind === 'responsive' ? (responsivePreviewAdapting ? responsivePreviewConfig.processingAction : responsivePreviewAdapted ? responsivePreviewConfig.successAction : responsivePreviewConfig.action) : cardGridPreviewArranging ? cardGridPreviewConfig.processingAction : cardGridPreviewArranged ? cardGridPreviewConfig.successAction : cardGridPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'box-model'">
        <div id="box-model-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--box-model" :class="boxModelPreviewExpanding ? 'is-processing' : boxModelPreviewExpanded ? 'is-expanded' : 'is-compact'" aria-label="盒模型四层空间示意">
          <div class="catalog-mini__box-layer is-margin"><span>外边距</span><div class="catalog-mini__box-layer is-border"><span>边框</span><div class="catalog-mini__box-layer is-padding"><span>内边距</span><div class="catalog-mini__box-content">{{ boxModelPreviewConfig.content }}</div></div></div></div>
          <UiButton id="box-model-catalog-control" type="button" size="sm" variant="text" :loading="boxModelPreviewExpanding" :disabled="boxModelPreviewExpanding || boxModelPreviewExpanded" @click.prevent="runBoxModelCatalogPreview">{{ boxModelPreviewExpanding ? boxModelPreviewConfig.processingAction : boxModelPreviewExpanded ? boxModelPreviewConfig.successAction : boxModelPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'sidebar'">
        <div id="sidebar-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--sidebar" :class="sidebarPreviewArranging ? 'is-processing' : sidebarPreviewVisible ? 'is-visible' : 'is-hidden'" aria-label="侧边栏和正文示意">
          <aside v-if="sidebarPreviewVisible || sidebarPreviewArranging"><strong>章节目录</strong><span v-for="item in sidebarPreviewConfig.items.slice(0, 3)" :key="item.label" :class="item.label === '02' ? 'is-active' : ''">{{ item.value }}</span></aside>
          <article><small>教程正文</small><strong>{{ sidebarPreviewConfig.contentTitle }}</strong><span>主内容保持连续阅读。</span></article>
          <UiButton id="sidebar-catalog-control" type="button" size="sm" variant="text" :loading="sidebarPreviewArranging" :disabled="sidebarPreviewArranging || sidebarPreviewVisible" @click.prevent="runSidebarCatalogPreview">{{ sidebarPreviewArranging ? sidebarPreviewConfig.processingAction : sidebarPreviewVisible ? sidebarPreviewConfig.successAction : sidebarPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'table' || kind === 'list' || kind === 'descriptions'">
        <div :id="`${kind}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--data" :class="[`is-${kind}`, kind === 'table' ? (tablePreviewArranging ? 'is-processing' : tablePreviewExpanded ? 'is-expanded' : 'is-summary') : kind === 'list' ? (listPreviewArranging ? 'is-processing' : listPreviewArranged ? 'is-expanded' : 'is-summary') : '']" :aria-label="`${title}数据排列示意`">
          <template v-if="kind === 'table'">
            <template v-if="tablePreviewExpanded || tablePreviewArranging">
              <div class="catalog-mini__data-head"><span v-for="column in tablePreviewConfig.columns.slice(0, 3)" :key="column">{{ column }}</span></div>
              <div v-for="(row, index) in tablePreviewConfig.rows.slice(0, 2)" :key="index" class="catalog-mini__data-row"><span v-for="(cell, cellIndex) in row.slice(0, 3)" :key="cellIndex">{{ cell }}</span></div>
            </template>
            <template v-else>
              <div v-for="(row, index) in tablePreviewConfig.rows.slice(0, 2)" :key="index" class="catalog-mini__list-row"><b>{{ row[0] }}</b><span>{{ row[1] }} · {{ row[2] }}</span><small>{{ row[3] }}</small></div>
            </template>
            <UiButton id="table-catalog-control" type="button" size="sm" variant="text" :loading="tablePreviewArranging" :disabled="tablePreviewArranging || tablePreviewExpanded" @click.prevent="runTableCatalogPreview">{{ tablePreviewArranging ? tablePreviewConfig.processingAction : tablePreviewExpanded ? tablePreviewConfig.successAction : tablePreviewConfig.action }}</UiButton>
          </template>
          <template v-else-if="kind === 'list'">
            <template v-if="listPreviewArranged || listPreviewArranging">
              <div v-for="item in listPreviewConfig.items.slice(0, 3)" :key="item.index" class="catalog-mini__list-row"><b>{{ item.index }}</b><span>{{ item.title }}</span><small>{{ item.detail }}</small></div>
            </template>
            <small v-else class="catalog-mini__caption">{{ listPreviewConfig.summary }}</small>
            <UiButton id="list-catalog-control" type="button" size="sm" variant="text" :loading="listPreviewArranging" :disabled="listPreviewArranging || listPreviewArranged" @click.prevent="runListCatalogPreview">{{ listPreviewArranging ? listPreviewConfig.processingAction : listPreviewArranged ? listPreviewConfig.successAction : listPreviewConfig.action }}</UiButton>
          </template>
          <template v-else>
            <UiDescriptions :items="descriptionsPreviewConfig.items.slice(0, 3)" layout="horizontal" density="compact" aria-label="描述列表字段预览" />
            <UiButton id="descriptions-catalog-control" type="button" size="sm" variant="text" :loading="descriptionsPreviewArranging" @click.prevent="runDescriptionsCatalogPreview">{{ descriptionsPreviewExpanded ? '详情已展开' : '查看字段' }}</UiButton>
          </template>
        </div>
      </template>

      <template v-else-if="kind === 'card'">
        <div id="card-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--product-card" aria-label="商品对象卡片示意">
          <template v-if="cardPreviewExpanded || cardPreviewArranging">
            <div class="catalog-mini__product-media"><span>图片</span></div>
            <div class="catalog-mini__product-copy"><strong>{{ cardPreviewConfig.title }}</strong><small>{{ cardPreviewConfig.meta }}</small><b>{{ cardPreviewConfig.price }}</b><UiButton id="card-catalog-control" type="button" size="sm" variant="text" :loading="cardPreviewArranging" :disabled="cardPreviewArranging || cardPreviewExpanded" @click.prevent="runCardCatalogPreview">{{ cardPreviewArranging ? cardPreviewConfig.processingAction : cardPreviewConfig.successAction }}</UiButton></div>
          </template>
          <template v-else>
            <small class="catalog-mini__caption">{{ cardPreviewConfig.summary }}</small>
            <UiButton id="card-catalog-control" type="button" size="sm" variant="text" :loading="cardPreviewArranging" :disabled="cardPreviewArranging || cardPreviewExpanded" @click.prevent="runCardCatalogPreview">{{ cardPreviewConfig.action }}</UiButton>
          </template>
        </div>
      </template>

      <template v-else-if="kind === 'tag'">
        <div id="tag-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--tag" aria-label="内容标签示意">
          <div class="catalog-mini__tag-copy"><small>文章内容</small><strong>{{ tagPreviewConfig.title }}</strong><span>按主题快速找到相关内容</span></div>
          <div v-if="tagPreviewApplied || tagPreviewApplying" class="catalog-mini__tag-list"><UiBadge v-for="tag in tagPreviewConfig.tags.slice(0, 3)" :key="tag.label" :tone="tag.tone" variant="soft" size="sm">{{ tag.label }}</UiBadge></div>
          <UiButton id="tag-catalog-control" type="button" size="sm" variant="text" :loading="tagPreviewApplying" :disabled="tagPreviewApplying || tagPreviewApplied" @click.prevent="runTagCatalogPreview">{{ tagPreviewApplying ? tagPreviewConfig.processingAction : tagPreviewApplied ? tagPreviewConfig.successAction : tagPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'badge' || kind === 'avatar'">
        <div :id="`${kind}-catalog-subject`" class="catalog-preview__illustration catalog-mini catalog-mini--identity" :class="`is-${kind}`" :aria-label="`${title}身份提示示意`">
          <template v-if="kind === 'badge'">
            <span class="catalog-mini__badge-anchor" aria-hidden="true"><MessageCircle :size="18" /><UiBadge :tone="badgePreviewDone ? 'success' : 'danger'" variant="solid" size="sm">{{ badgePreviewDone ? '0' : '2' }}</UiBadge></span>
            <div class="catalog-mini__identity-copy"><strong>{{ badgePreviewConfig.title }}</strong><span>{{ badgePreviewDone ? badgePreviewConfig.successValue : badgePreviewConfig.idleValue }}</span></div>
            <UiButton id="badge-catalog-control" type="button" size="sm" variant="secondary" :loading="badgePreviewUpdating" @click.prevent="runBadgeCatalogPreview">{{ badgePreviewDone ? badgePreviewConfig.successAction : badgePreviewConfig.action }}</UiButton>
          </template>
          <template v-else>
            <UiAvatar :fallback="avatarPreviewReady ? avatarPreviewConfig.fallback : '?'" :alt="avatarPreviewConfig.alt" :status="avatarPreviewReady ? 'online' : ''" size="lg" />
            <div class="catalog-mini__identity-copy"><small>评论者</small><strong>{{ avatarPreviewReady ? '林墨' : '评论者' }}</strong><span>{{ avatarPreviewReady ? '产品设计 · 在线' : '头像提供身份线索' }}</span></div>
            <UiButton id="avatar-catalog-control" type="button" size="sm" variant="text" :loading="avatarPreviewLoading" @click.prevent="runAvatarCatalogPreview">{{ avatarPreviewReady ? '已显示' : '显示头像' }}</UiButton>
          </template>
        </div>
      </template>

      <template v-else-if="kind === 'statistic'">
        <div id="statistic-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--statistic" aria-label="统计数值示意">
          <div class="catalog-mini__statistic-head"><small>{{ statisticPreviewConfig.title }}</small><span>{{ statisticPreviewConfig.trend }} · {{ statisticPreviewConfig.trendLabel }}</span></div>
          <strong class="catalog-mini__statistic-value">{{ statisticPreviewUpdated ? statisticPreviewConfig.successValue : statisticPreviewConfig.idleValue }}<em>{{ statisticPreviewConfig.unit }}</em></strong>
          <UiButton id="statistic-catalog-control" type="button" size="sm" variant="text" :loading="statisticPreviewSyncing" @click.prevent="runStatisticCatalogPreview">{{ statisticPreviewUpdated ? statisticPreviewConfig.successAction : statisticPreviewConfig.action }}</UiButton>
        </div>
      </template>

      <template v-else-if="kind === 'tabs'">
        <div id="tabs-catalog-subject" class="catalog-preview__illustration catalog-mini catalog-mini--tabs" aria-label="标签页切换示意">
          <div class="catalog-mini__tabs-list" role="tablist" aria-label="课程详情标签页">
            <UiButton v-for="tab in tabsPreviewConfig.tabs.slice(0, 3)" :id="`tabs-catalog-tab-${tab.id}`" :key="tab.id" type="button" size="sm" variant="text" role="tab" :aria-selected="tabsPreviewValue === tab.id" :class="{ 'is-active': tabsPreviewValue === tab.id }" @click.stop="selectTabsPreview(tab.id)">{{ tab.label }}</UiButton>
          </div>
          <div class="catalog-mini__tabs-panel" role="tabpanel"><strong>{{ tabsPreviewActive.summary }}</strong><span>{{ tabsPreviewActive.items.join(' · ') }}</span></div>
          <UiButton id="tabs-catalog-control" type="button" size="sm" variant="text" @click.prevent="selectTabsPreview(tabsPreviewConfig.tabs[1]?.id || tabsPreviewConfig.tabs[0]?.id || 'overview')">切换内容</UiButton>
        </div>
      </template>
    </template>

    <template v-else>
    <template v-if="kind === 'button'">
      <div id="button-catalog-subject" class="catalog-preview__button-card" data-renderer-kind="button" data-button-grammar="primary-action">
        <header>
          <strong>{{ buttonPreviewConfig.title }}</strong>
          <small :class="buttonUpdating ? 'is-processing' : buttonDone ? 'is-success' : 'is-idle'">
            {{ buttonUpdating ? '处理中' : buttonDone ? buttonPreviewConfig.successStatus : buttonPreviewConfig.idleStatus }}
          </small>
        </header>
        <div class="catalog-preview__button-summary">
          <strong>{{ buttonUpdating ? '正在加入购物车' : buttonDone ? buttonPreviewConfig.successValue : buttonPreviewConfig.idleValue }}</strong>
          <span>商品详情页只保留一个主要动作。</span>
        </div>
        <UiButton
          id="button-catalog-control"
          type="button"
          block
          :variant="buttonDone ? 'success' : 'primary'"
          :loading="buttonUpdating"
          :disabled="buttonUpdating || buttonDone"
          @click.prevent="runButtonCatalogPreview"
        >
          <template #icon v-if="!buttonUpdating"><Check v-if="buttonDone" aria-hidden="true" /><Activity v-else aria-hidden="true" /></template>
          {{ buttonUpdating ? '加入中…' : buttonDone ? buttonPreviewConfig.successAction : buttonPreviewConfig.action }}
        </UiButton>
      </div>
    </template>

    <template v-else-if="kind === 'input'">
      <label class="catalog-preview__field">
        <span>收件人姓名</span>
        <span class="catalog-preview__input-wrap">
          <UserRound aria-hidden="true" />
          <UiInput v-model="inputValue" placeholder="请输入姓名" aria-label="收件人姓名" @click.stop />
        </span>
        <small>{{ inputValue ? `将保存为：${inputValue}` : '填写后才能继续' }}</small>
      </label>
    </template>

    <template v-else-if="kind === 'autocomplete'">
      <div class="catalog-preview__autocomplete">
        <UiAutocomplete
          v-model="autocompletePreviewValue"
          id="autocomplete-catalog-control"
          :label="autocompletePreviewConfig.label"
          :placeholder="autocompletePreviewConfig.placeholder"
          :options="autocompletePreviewOptions"
          empty-text="没有相关候选，可以修改关键词。"
          @click.stop
        />
        <small>{{ autocompletePreviewValue ? `已选择：${autocompletePreviewValue}` : '输入关键词后选择一个真实车站' }}</small>
      </div>
    </template>

    <template v-else-if="kind === 'textarea'">
      <label class="catalog-preview__textarea-field">
        <span>写一句反馈</span>
        <UiTextarea v-model="textareaValue" :maxlength="120" :rows="3" placeholder="例如：希望下次早点出餐" aria-label="反馈内容" @click.stop />
        <small>{{ textareaValue ? `已写 ${textareaValue.length} 字` : '还能输入 120 字' }}</small>
      </label>
    </template>

    <template v-else-if="kind === 'slider'">
      <div class="catalog-preview__slider">
        <UiSlider
          v-model="sliderPreviewValue"
          :label="sliderConfig.label"
          :min="sliderConfig.min"
          :max="sliderConfig.max"
          :step="sliderConfig.step"
          :value-suffix="sliderConfig.unit"
          show-scale
          :aria-label="sliderConfig.ariaLabel"
          @click.stop
        />
      </div>
    </template>

    <template v-else-if="kind === 'input-number'">
      <div class="catalog-preview__input-number">
        <UiInputNumber
          v-model="inputNumberPreviewValue"
          :label="catalogInputNumberConfig.label"
          :min="catalogInputNumberConfig.min"
          :max="catalogInputNumberConfig.max"
          :step="catalogInputNumberConfig.step"
          :unit="catalogInputNumberConfig.unit"
          :aria-label="catalogInputNumberConfig.ariaLabel"
        />
      </div>
    </template>

    <template v-else-if="kind === 'rate'">
      <div class="catalog-preview__rate">
        <span class="catalog-preview__rate-heading"><strong>{{ catalogRateConfig.label }}</strong><small>{{ ratePreviewValue ? `当前 ${ratePreviewValue} 星` : '尚未选择' }}</small></span>
        <UiRate v-model="ratePreviewValue" :max="catalogRateConfig.max" :label="catalogRateConfig.label" />
      </div>
    </template>

    <template v-else-if="kind === 'switch'">
      <div class="catalog-preview__switch">
        <span><strong>接收活动提醒</strong><small>{{ switchPreviewValue ? '已开启' : '已关闭' }}</small></span>
        <UiSwitch v-model="switchPreviewValue" aria-label="接收活动提醒" />
      </div>
    </template>

    <template v-else-if="kind === 'checkbox'">
      <fieldset id="catalog-picnic-card" class="catalog-preview__checkbox">
        <legend><span>周末野餐清单</span><small>已选 {{ checkboxPreviewValues.length }} 项</small></legend>
        <label v-for="option in checkboxPreviewOptions" :key="option">
          <UiCheckbox
            id="catalog-checkbox-control"
            :model-value="checkboxPreviewValues.includes(option)"
            :value="option"
            name="catalog-checkbox-preview"
            :aria-label="option"
            @update:model-value="toggleCheckboxPreview(option)"
          />
          <span>{{ option }}</span>
        </label>
      </fieldset>
    </template>

    <template v-else-if="kind === 'date-picker'">
      <fieldset class="catalog-preview__date-picker">
        <legend><span>牙医预约日期</span><small>{{ datePreviewLabel || '选择 1 天' }}</small></legend>
        <UiDatePicker
          v-model="datePreviewValue"
          label="牙医预约日期"
          placeholder="选择日期"
          min-date="2026-08-08"
          max-date="2026-09-30"
          :disabled-dates="['2026-08-19', '2026-08-26']"
          aria-label="选择牙医预约日期"
        />
      </fieldset>
    </template>

    <template v-else-if="kind === 'time-picker'">
      <div class="catalog-preview__time-picker" role="group" aria-label="会议室预约时间">
        <div class="catalog-preview__time-picker-heading"><span>{{ timePickerPreviewConfig.title }}</span><small>{{ timePreviewValue || timePickerPreviewConfig.helper }}</small></div>
        <UiTimePicker id="time-picker-catalog-control" v-model="timePreviewValue" :placeholder="timePickerPreviewConfig.placeholder" :hours="timePreviewHours" :minutes="timePreviewMinutes" aria-label="选择会议室预约时间" />
      </div>
    </template>

    <template v-else-if="kind === 'upload'">
      <fieldset class="catalog-preview__upload">
        <legend><span>旅行照片</span><small>JPG/PNG · 5MB</small></legend>
        <UiUpload
          v-model="uploadPreviewFile"
          placeholder="未选择照片"
          detail=""
          button-label="选择照片"
          accept="image/jpeg,image/png"
          :status="uploadPreviewSaved ? 'success' : uploadPreviewStarted ? 'processing' : 'idle'"
          :progress="uploadPreviewStarted ? uploadPreviewProgress : null"
          :status-label="uploadPreviewSaved ? '上传完成' : uploadPreviewStarted ? '正在上传' : ''"
          :status-message="uploadPreviewSaved ? `${uploadPreviewFile} · 上传完成` : ''"
          @change="handleCatalogUpload"
        />
        <UiButton type="button" block size="sm" :loading="uploadPreviewStarted" :disabled="!uploadPreviewFile || uploadPreviewStarted || uploadPreviewSaved" @click.prevent="startCatalogUpload">{{ uploadPreviewSaved ? '上传完成' : uploadPreviewStarted ? '上传中…' : '上传照片' }}</UiButton>
      </fieldset>
    </template>

    <template v-else-if="kind === 'form'">
      <form class="catalog-preview__form" @submit.prevent="formPreviewSaved = Boolean(formPreviewName.trim() && formPreviewFlavor)">
        <div class="catalog-preview__form-heading"><strong>生日蛋糕预订</strong><small>{{ formPreviewSaved ? '已提交' : '必填 2 项' }}</small></div>
        <div class="catalog-preview__form-fields">
          <label><span>姓名</span><UiInput v-model="formPreviewName" class="form-preview-name-input" placeholder="小林" autocomplete="name" aria-label="取货人姓名" @click.stop /></label>
          <label><span>口味</span><UiSelect v-model="formPreviewFlavor" :options="formPreviewFlavorOptions" placeholder="选择" aria-label="预订蛋糕口味" /></label>
        </div>
        <UiButton id="form-catalog-control" type="submit" block size="sm" :disabled="!formPreviewName.trim() || !formPreviewFlavor">{{ formPreviewSaved ? '预订已提交' : '提交预订' }}</UiButton>
      </form>
    </template>

    <template v-else-if="kind === 'html'">
      <div class="catalog-preview__html">
        <header>
          <span><CodeXml aria-hidden="true" />HTML 页面结构</span>
          <small>{{ htmlExpanded ? '结构已展开' : htmlPreviewConfig.summary }}</small>
        </header>
        <div class="catalog-preview__html-page">
          <span class="catalog-preview__html-tag">&lt;header&gt;</span>
          <strong>{{ htmlPreviewConfig.title }}</strong>
          <span class="catalog-preview__html-tag">&lt;main&gt;</span>
          <p>{{ htmlPreviewConfig.description }}</p>
          <UiButton type="button" size="sm" variant="secondary" @click.prevent="htmlExpanded = !htmlExpanded">
            <template #icon><ListTree aria-hidden="true" /></template>
            {{ htmlExpanded ? htmlPreviewConfig.successAction : htmlPreviewConfig.action }}
          </UiButton>
        </div>
        <div v-if="htmlExpanded" class="catalog-preview__html-tree" aria-live="polite">
          <span v-for="(item, index) in htmlPreviewConfig.structure" :key="item.tag">
            <b>{{ index + 1 }}</b>{{ item.tag }} {{ item.description }}
          </span>
        </div>
      </div>
    </template>

    <template v-else-if="kind === 'markdown'">
      <div class="catalog-preview__markdown">
        <header>
          <span><FileText aria-hidden="true" />Markdown 目录</span>
          <small>{{ markdownExpanded ? '预览已展开' : markdownPreviewConfig.summary }}</small>
        </header>
        <div class="catalog-preview__markdown-page">
          <strong># {{ markdownPreviewConfig.title }}</strong>
          <span>{{ markdownPreviewConfig.description }}</span>
          <UiButton type="button" size="sm" variant="secondary" @click.prevent="markdownExpanded = !markdownExpanded">
            <template #icon><ListTree aria-hidden="true" /></template>
            {{ markdownExpanded ? markdownPreviewConfig.successAction : markdownPreviewConfig.action }}
          </UiButton>
        </div>
        <div v-if="markdownExpanded" class="catalog-preview__markdown-tree" aria-live="polite">
          <span v-for="(item, index) in markdownPreviewConfig.tree" :key="`${item}-${index}`">{{ item }}</span>
        </div>
      </div>
    </template>

    <template v-else-if="kind === 'css'">
      <div class="catalog-preview__css">
        <header>
          <span><CodeXml aria-hidden="true" />CSS 规则</span>
          <small>{{ cssExpanded ? '规则已展开' : cssPreviewConfig.summary }}</small>
        </header>
        <div class="catalog-preview__css-page">
          <strong>{{ cssPreviewConfig.title }}</strong>
          <span>{{ cssPreviewConfig.description }}</span>
          <UiButton type="button" size="sm" variant="secondary" @click.prevent="cssExpanded = !cssExpanded">
            <template #icon><ListTree aria-hidden="true" /></template>
            {{ cssExpanded ? cssPreviewConfig.successAction : cssPreviewConfig.action }}
          </UiButton>
        </div>
        <div v-if="cssExpanded" class="catalog-preview__css-tree" aria-live="polite">
          <span v-for="rule in cssPreviewConfig.rules" :key="rule.selector"><b>{{ rule.selector }}</b> {{ rule.description }}</span>
        </div>
      </div>
    </template>

    <template v-else-if="kind === 'flex'">
      <div id="flex-catalog-subject" class="catalog-preview__flex">
        <header>
          <span>{{ flexPreviewConfig.title }}</span>
          <small>{{ flexPreviewArranging ? '处理中' : flexPreviewArranged ? flexPreviewConfig.successSummary : flexPreviewConfig.summary }}</small>
        </header>
        <div id="flex-catalog-items" class="catalog-preview__flex-items" :class="flexPreviewArranging ? 'is-processing' : flexPreviewArranged ? 'is-arranged' : 'is-stacked'">
          <article v-for="card in flexPreviewConfig.cards" :key="card.label" class="catalog-preview__flex-item">
            <span>{{ card.label }}</span><strong>{{ card.value }}</strong>
          </article>
        </div>
        <UiButton id="flex-catalog-control" type="button" block :loading="flexPreviewArranging" :disabled="flexPreviewArranging || flexPreviewArranged" :variant="flexPreviewArranged ? 'success' : 'primary'" @click.prevent="runFlexCatalogPreview">
          {{ flexPreviewArranging ? flexPreviewConfig.processingAction : flexPreviewArranged ? flexPreviewConfig.successAction : flexPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ flexPreviewArranged ? '卡片已沿一行排好，间距保持一致。' : flexPreviewArranging ? '容器正在给同级卡片分配空间。' : flexPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'grid'">
      <div id="grid-catalog-subject" class="catalog-preview__grid">
        <header>
          <span>{{ gridPreviewConfig.title }}</span>
          <small>{{ gridPreviewArranging ? '处理中' : gridPreviewArranged ? gridPreviewConfig.successSummary : gridPreviewConfig.summary }}</small>
        </header>
        <div id="grid-catalog-items" class="catalog-preview__grid-items" :class="gridPreviewArranging ? 'is-processing' : gridPreviewArranged ? 'is-arranged' : 'is-stacked'">
          <article v-for="card in gridPreviewConfig.cards" :key="card.label" class="catalog-preview__grid-item">
            <span>{{ card.label }}</span><strong>{{ card.value }}</strong>
          </article>
        </div>
        <UiButton id="grid-catalog-control" type="button" block :loading="gridPreviewArranging" :disabled="gridPreviewArranging || gridPreviewArranged" :variant="gridPreviewArranged ? 'success' : 'primary'" @click.prevent="runGridCatalogPreview">
          {{ gridPreviewArranging ? gridPreviewConfig.processingAction : gridPreviewArranged ? gridPreviewConfig.successAction : gridPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ gridPreviewArranged ? '卡片已进入两列网格，行列间距保持一致。' : gridPreviewArranging ? '容器正在建立网格轨道。' : gridPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'responsive'">
      <div id="responsive-catalog-subject" class="catalog-preview__responsive">
        <header>
          <span>{{ responsivePreviewConfig.title }}</span>
          <small>{{ responsivePreviewAdapting ? '处理中' : responsivePreviewAdapted ? responsivePreviewConfig.successSummary : responsivePreviewConfig.summary }}</small>
        </header>
        <div id="responsive-catalog-items" class="catalog-preview__responsive-items" :class="responsivePreviewAdapting ? 'is-processing' : responsivePreviewAdapted ? 'is-adapted' : 'is-desktop'">
          <article v-for="card in responsivePreviewConfig.cards" :key="card.label" class="catalog-preview__responsive-item">
            <span>{{ card.label }}</span><strong>{{ card.value }}</strong>
          </article>
        </div>
        <UiButton id="responsive-catalog-control" type="button" block :loading="responsivePreviewAdapting" :disabled="responsivePreviewAdapting || responsivePreviewAdapted" :variant="responsivePreviewAdapted ? 'success' : 'primary'" @click.prevent="runResponsiveCatalogPreview">
          {{ responsivePreviewAdapting ? responsivePreviewConfig.processingAction : responsivePreviewAdapted ? responsivePreviewConfig.successAction : responsivePreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ responsivePreviewAdapted ? '活动卡已变成手机单列，内容保持可读。' : responsivePreviewAdapting ? '容器正在根据可用宽度重排。' : responsivePreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'box-model'">
      <div id="box-model-catalog-subject" class="catalog-preview__box-model">
        <header>
          <span>{{ boxModelPreviewConfig.title }}</span>
          <small>{{ boxModelPreviewExpanding ? '处理中' : boxModelPreviewExpanded ? boxModelPreviewConfig.successSummary : boxModelPreviewConfig.summary }}</small>
        </header>
        <div id="box-model-catalog-layers" class="catalog-preview__box-model-layers" :class="boxModelPreviewExpanding ? 'is-processing' : boxModelPreviewExpanded ? 'is-expanded' : 'is-compact'">
          <div v-for="layer in boxModelPreviewConfig.layers" :key="layer.label" class="catalog-preview__box-model-layer">
            <span>{{ layer.label }}</span><strong>{{ layer.value }}</strong>
          </div>
          <article class="catalog-preview__box-model-content"><b>{{ boxModelPreviewConfig.content }}</b><small>{{ boxModelPreviewConfig.detail }}</small></article>
        </div>
        <UiButton id="box-model-catalog-control" type="button" block :loading="boxModelPreviewExpanding" :disabled="boxModelPreviewExpanding || boxModelPreviewExpanded" :variant="boxModelPreviewExpanded ? 'success' : 'primary'" @click.prevent="runBoxModelCatalogPreview">
          {{ boxModelPreviewExpanding ? boxModelPreviewConfig.processingAction : boxModelPreviewExpanded ? boxModelPreviewConfig.successAction : boxModelPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ boxModelPreviewExpanded ? '内容、内边距、边框和外边距已经分开。' : boxModelPreviewExpanding ? '正在从内容向外拆开空间层。' : boxModelPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'sidebar'">
      <div id="sidebar-catalog-subject" class="catalog-preview__sidebar">
        <header>
          <span>{{ sidebarPreviewConfig.title }}</span>
          <small>{{ sidebarPreviewArranging ? sidebarPreviewConfig.processingAction : sidebarPreviewVisible ? sidebarPreviewConfig.successSummary : sidebarPreviewConfig.summary }}</small>
        </header>
        <div id="sidebar-catalog-layout" class="catalog-preview__sidebar-layout" :class="sidebarPreviewArranging ? 'is-processing' : sidebarPreviewVisible ? 'is-visible' : 'is-hidden'">
          <aside class="catalog-preview__sidebar-aside">
            <strong>章节目录</strong>
            <span v-for="item in sidebarPreviewConfig.items" :key="item.label" :class="item.label === '02' ? 'is-active' : ''"><b>{{ item.label }}</b>{{ item.value }}</span>
          </aside>
          <article class="catalog-preview__sidebar-content">
            <span>教程正文</span>
            <strong>{{ sidebarPreviewConfig.contentTitle }}</strong>
            <p>主内容保持连续阅读宽度，目录只负责定位章节。</p>
          </article>
        </div>
        <UiButton id="sidebar-catalog-control" type="button" block :loading="sidebarPreviewArranging" :disabled="sidebarPreviewArranging || sidebarPreviewVisible" :variant="sidebarPreviewVisible ? 'success' : 'primary'" @click.prevent="runSidebarCatalogPreview">
          {{ sidebarPreviewArranging ? sidebarPreviewConfig.processingAction : sidebarPreviewVisible ? sidebarPreviewConfig.successAction : sidebarPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ sidebarPreviewVisible ? '目录已经显示，当前章节和正文保持对应。' : sidebarPreviewArranging ? '正在为阅读页分配目录区域。' : sidebarPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'card-grid'">
      <div id="card-grid-catalog-subject" class="catalog-preview__card-grid">
        <header>
          <span>{{ cardGridPreviewConfig.title }}</span>
          <small>{{ cardGridPreviewArranging ? cardGridPreviewConfig.processingAction : cardGridPreviewArranged ? cardGridPreviewConfig.successSummary : cardGridPreviewConfig.summary }}</small>
        </header>
        <div id="card-grid-catalog-layout" class="catalog-preview__card-grid-layout" :class="cardGridPreviewArranging ? 'is-processing' : cardGridPreviewArranged ? 'is-grid' : 'is-stacked'">
          <article v-for="card in cardGridPreviewConfig.cards" :key="card.label" class="catalog-preview__card-grid-card">
            <span>{{ card.label }}</span><strong>{{ card.value }}</strong><small>查看详情</small>
          </article>
        </div>
        <UiButton id="card-grid-catalog-control" type="button" block :loading="cardGridPreviewArranging" :disabled="cardGridPreviewArranging || cardGridPreviewArranged" :variant="cardGridPreviewArranged ? 'success' : 'primary'" @click.prevent="runCardGridCatalogPreview">
          {{ cardGridPreviewArranging ? cardGridPreviewConfig.processingAction : cardGridPreviewArranged ? cardGridPreviewConfig.successAction : cardGridPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ cardGridPreviewArranged ? '四张活动卡片已经形成两列网格。' : cardGridPreviewArranging ? '正在给同类卡片分配列和行。' : cardGridPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'table'">
      <div id="table-catalog-subject" class="catalog-preview__table">
        <header>
          <span>{{ tablePreviewConfig.title }}</span>
          <small>{{ tablePreviewArranging ? tablePreviewConfig.processingAction : tablePreviewExpanded ? tablePreviewConfig.successSummary : tablePreviewConfig.summary }}</small>
        </header>
        <UiTable id="table-catalog-layout" caption="订单记录表格" container-class="catalog-preview__table-layout" table-class="catalog-preview__table-grid" :class="tablePreviewArranging ? 'is-processing' : tablePreviewExpanded ? 'is-expanded' : 'is-summary'" :table-attrs="{ 'aria-label': '订单记录表格' }">
          <thead class="catalog-preview__table-head"><tr><th v-for="column in tablePreviewConfig.columns" :key="column" scope="col">{{ column }}</th></tr></thead>
          <tbody>
            <tr v-for="(row, rowIndex) in tablePreviewConfig.rows" :key="`${row[0]}-${rowIndex}`" class="catalog-preview__table-row">
              <td v-for="(cell, cellIndex) in row" :key="`${rowIndex}-${cellIndex}`">{{ cell }}</td>
            </tr>
          </tbody>
        </UiTable>
        <UiButton id="table-catalog-control" type="button" block :loading="tablePreviewArranging" :disabled="tablePreviewArranging || tablePreviewExpanded" :variant="tablePreviewExpanded ? 'success' : 'primary'" @click.prevent="runTableCatalogPreview">
          {{ tablePreviewArranging ? tablePreviewConfig.processingAction : tablePreviewExpanded ? tablePreviewConfig.successAction : tablePreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ tablePreviewExpanded ? '3 条订单已经沿字段列对齐。' : tablePreviewArranging ? '正在对齐订单字段。' : tablePreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'list'">
      <div id="list-catalog-subject" class="catalog-preview__list">
        <header>
          <span>{{ listPreviewConfig.title }}</span>
          <small>{{ listPreviewArranging ? listPreviewConfig.processingAction : listPreviewArranged ? listPreviewConfig.successSummary : listPreviewConfig.summary }}</small>
        </header>
        <ol id="list-catalog-layout" class="catalog-preview__list-layout" :class="listPreviewArranging ? 'is-processing' : listPreviewArranged ? 'is-list' : 'is-summary'">
          <li v-for="item in listPreviewConfig.items" :key="item.index" class="catalog-preview__list-item">
            <span class="catalog-preview__list-marker">{{ item.index }}</span>
            <span class="catalog-preview__list-content"><strong>{{ item.title }}</strong><small>{{ item.detail }}</small></span>
            <UiButton
              type="button"
              variant="text"
              size="sm"
              class="catalog-preview__list-action"
              :disabled="!listPreviewArranged"
              :aria-label="`${item.action}${item.title}`"
              :aria-pressed="listPreviewAction === item.index"
              @click.stop="selectListPreviewItem(item)"
            >{{ item.action }}</UiButton>
          </li>
        </ol>
        <UiButton id="list-catalog-control" type="button" block :loading="listPreviewArranging" :disabled="listPreviewArranging || listPreviewArranged" :variant="listPreviewArranged ? 'success' : 'primary'" @click.prevent="runListCatalogPreview">
          {{ listPreviewArranging ? listPreviewConfig.processingAction : listPreviewArranged ? listPreviewConfig.successAction : listPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ listPreviewAction ? listPreviewActionFeedback : listPreviewArranged ? '3 条任务已经按顺序展示，并保留各自的动作。' : listPreviewArranging ? '正在给任务建立稳定顺序。' : listPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'card'">
      <div id="card-catalog-subject" class="catalog-preview__product-card">
        <header>
          <span>{{ cardPreviewConfig.title }}</span>
          <small>{{ cardPreviewArranging ? cardPreviewConfig.processingAction : cardPreviewExpanded ? cardPreviewConfig.successSummary : cardPreviewConfig.summary }}</small>
        </header>
        <article id="card-catalog-layout" class="catalog-preview__product-card-layout" :class="cardPreviewArranging ? 'is-processing' : cardPreviewExpanded ? 'is-card' : 'is-summary'">
          <div class="catalog-preview__product-card-media"><span>轻量</span><strong>18L</strong><small>{{ cardPreviewConfig.media }}</small></div>
          <div class="catalog-preview__product-card-content"><span>城市通勤</span><strong>{{ cardPreviewConfig.title }}</strong><small>{{ cardPreviewConfig.meta }}</small><b>{{ cardPreviewConfig.price }}</b></div>
          <UiButton
            class="catalog-preview__product-card-entry"
            type="button"
            size="sm"
            variant="secondary"
            :disabled="!cardPreviewExpanded"
            :aria-pressed="cardPreviewEntrySelected"
            @click.stop="selectCardPreviewEntry"
          >{{ cardPreviewConfig.entry }}</UiButton>
        </article>
        <UiButton id="card-catalog-control" type="button" block :loading="cardPreviewArranging" :disabled="cardPreviewArranging || cardPreviewExpanded" :variant="cardPreviewExpanded ? 'success' : 'primary'" @click.prevent="runCardCatalogPreview">
          {{ cardPreviewArranging ? cardPreviewConfig.processingAction : cardPreviewExpanded ? cardPreviewConfig.successAction : cardPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ cardPreviewEntrySelected ? cardPreviewEntryFeedback : cardPreviewExpanded ? '一个商品已经形成独立卡片，入口只属于当前对象。' : cardPreviewArranging ? '正在把商品重点信息收进卡片。' : cardPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'tag'">
      <div id="tag-catalog-subject" class="catalog-preview__tag">
        <header>
          <span>{{ tagPreviewConfig.title }}</span>
          <small>{{ tagPreviewApplying ? tagPreviewConfig.processingAction : tagPreviewApplied ? tagPreviewConfig.successSummary : tagPreviewConfig.summary }}</small>
        </header>
        <article id="tag-catalog-layout" class="catalog-preview__tag-layout" :class="tagPreviewApplying ? 'is-processing' : tagPreviewApplied ? 'is-tagged' : 'is-plain'">
          <div class="catalog-preview__tag-copy"><span>文章内容</span><strong>{{ tagPreviewConfig.title }}</strong><small>分类线索紧邻文章内容。</small></div>
          <div v-if="tagPreviewApplied" class="catalog-preview__tag-list" aria-label="文章主题标签">
            <UiBadge v-for="tag in tagPreviewConfig.tags" :key="tag.label" :tone="tag.tone" variant="soft" size="sm">{{ tag.label }}</UiBadge>
          </div>
        </article>
        <UiButton id="tag-catalog-control" type="button" block :loading="tagPreviewApplying" :disabled="tagPreviewApplying || tagPreviewApplied" :variant="tagPreviewApplied ? 'success' : 'primary'" @click.prevent="runTagCatalogPreview">
          {{ tagPreviewApplying ? tagPreviewConfig.processingAction : tagPreviewApplied ? tagPreviewConfig.successAction : tagPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ tagPreviewApplied ? '3 个主题标签已经贴在文章旁，可以作为筛选线索。' : tagPreviewApplying ? '正在根据文章主题生成标签。' : tagPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'badge'">
      <div id="badge-catalog-subject" class="catalog-preview__badge">
        <header>
          <span>{{ badgePreviewConfig.title }}</span>
          <small>{{ badgePreviewUpdating ? badgePreviewConfig.processingStatus : badgePreviewDone ? badgePreviewConfig.successStatus : badgePreviewConfig.idleStatus }}</small>
        </header>
        <article id="badge-catalog-layout" class="catalog-preview__badge-layout" :class="badgePreviewUpdating ? 'is-processing' : badgePreviewDone ? 'is-shipped' : 'is-pending'">
          <div class="catalog-preview__badge-copy"><span>通知入口</span><strong>{{ badgePreviewConfig.title }}</strong><small>{{ badgePreviewDone ? badgePreviewConfig.successValue : badgePreviewUpdating ? badgePreviewConfig.processingValue : badgePreviewConfig.idleValue }}</small></div>
          <div class="catalog-preview__badge-target" aria-label="未读数量">
            <MessageCircle aria-hidden="true" />
            <UiBadge :tone="badgePreviewDone ? 'success' : badgePreviewUpdating ? 'info' : 'danger'" variant="solid" size="sm">
              {{ badgePreviewDone ? '0' : badgePreviewUpdating ? '…' : '2' }}
            </UiBadge>
          </div>
        </article>
        <UiButton id="badge-catalog-control" type="button" block :loading="badgePreviewUpdating" :disabled="badgePreviewUpdating || badgePreviewDone" :variant="badgePreviewDone ? 'success' : 'primary'" @click.prevent="runBadgeCatalogPreview">
          {{ badgePreviewUpdating ? badgePreviewConfig.processingAction : badgePreviewDone ? badgePreviewConfig.successAction : badgePreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ badgePreviewDone ? '未读数量已归零。' : badgePreviewUpdating ? '正在同步未读数量。' : '数字徽章只提示数量，不替代消息入口。' }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'avatar'">
      <div id="avatar-catalog-subject" class="catalog-preview__avatar">
        <header>
          <span>{{ avatarPreviewConfig.title }}</span>
          <small>{{ avatarPreviewLoading ? avatarPreviewConfig.processingStatus : avatarPreviewReady ? avatarPreviewConfig.successStatus : avatarPreviewConfig.idleStatus }}</small>
        </header>
        <article id="avatar-catalog-layout" class="catalog-preview__avatar-layout" :class="avatarPreviewLoading ? 'is-processing' : avatarPreviewReady ? 'is-identified' : 'is-placeholder'">
          <UiAvatar :fallback="avatarPreviewReady ? avatarPreviewConfig.fallback : '?'" :alt="avatarPreviewConfig.alt" :status="avatarPreviewReady ? 'online' : ''" size="lg" />
          <div class="catalog-preview__avatar-copy"><span>评论者</span><strong>{{ avatarPreviewReady ? '林墨' : '评论者' }}</strong><small>{{ avatarPreviewReady ? '产品设计 · 在线' : avatarPreviewLoading ? avatarPreviewConfig.processingValue : avatarPreviewConfig.idleValue }}</small></div>
        </article>
        <UiButton id="avatar-catalog-control" type="button" block :loading="avatarPreviewLoading" :disabled="avatarPreviewLoading || avatarPreviewReady" :variant="avatarPreviewReady ? 'success' : 'primary'" @click.prevent="runAvatarCatalogPreview">
          {{ avatarPreviewLoading ? avatarPreviewConfig.processingAction : avatarPreviewReady ? avatarPreviewConfig.successAction : avatarPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ avatarPreviewReady ? '头像、姓名和在线状态已经对应到同一个评论者。' : avatarPreviewLoading ? '正在读取评论者身份，评论正文保持可读。' : '头像只提供身份线索，不替代评论内容。' }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'descriptions'">
      <div id="descriptions-catalog-subject" class="catalog-preview__descriptions">
        <header>
          <span>{{ descriptionsPreviewConfig.title }}</span>
          <small>{{ descriptionsPreviewArranging ? descriptionsPreviewConfig.processingStatus : descriptionsPreviewExpanded ? descriptionsPreviewConfig.successStatus : descriptionsPreviewConfig.idleStatus }}</small>
        </header>
        <article id="descriptions-catalog-layout" class="catalog-preview__descriptions-layout" :class="descriptionsPreviewArranging ? 'is-processing' : descriptionsPreviewExpanded ? 'is-described' : 'is-summary'">
          <UiDescriptions
            :items="descriptionsPreviewExpanded ? descriptionsPreviewConfig.items : descriptionsPreviewConfig.items.slice(0, 2)"
            layout="horizontal"
            density="compact"
            aria-label="配送单详情"
          />
        </article>
        <UiButton id="descriptions-catalog-control" type="button" block :loading="descriptionsPreviewArranging" :disabled="descriptionsPreviewArranging || descriptionsPreviewExpanded" :variant="descriptionsPreviewExpanded ? 'success' : 'primary'" @click.prevent="runDescriptionsCatalogPreview">
          {{ descriptionsPreviewArranging ? descriptionsPreviewConfig.processingAction : descriptionsPreviewExpanded ? descriptionsPreviewConfig.successAction : descriptionsPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ descriptionsPreviewExpanded ? '标签和值已经对应到同一个配送单。' : descriptionsPreviewArranging ? '正在整理配送字段，详情暂时保持可读。' : descriptionsPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'statistic'">
      <div id="statistic-catalog-subject" class="catalog-preview__statistic">
        <header>
          <span>{{ statisticPreviewConfig.title }}</span>
          <small>{{ statisticPreviewSyncing ? statisticPreviewConfig.processingStatus : statisticPreviewUpdated ? statisticPreviewConfig.successStatus : statisticPreviewConfig.idleStatus }}</small>
        </header>
        <article id="statistic-catalog-layout" class="catalog-preview__statistic-layout" :class="statisticPreviewSyncing ? 'is-processing' : statisticPreviewUpdated ? 'is-updated' : 'is-stale'">
          <div class="catalog-preview__statistic-copy"><span>完成数</span><strong>{{ statisticPreviewSyncing ? statisticPreviewConfig.processingValue : statisticPreviewUpdated ? statisticPreviewConfig.successValue : statisticPreviewConfig.idleValue }}<small>{{ statisticPreviewConfig.unit }}</small></strong><em>今日完成</em></div>
          <div class="catalog-preview__statistic-trend"><b>↗ {{ statisticPreviewConfig.trend }}</b><small>{{ statisticPreviewConfig.trendLabel }}</small></div>
        </article>
        <UiButton id="statistic-catalog-control" type="button" block :loading="statisticPreviewSyncing" :disabled="statisticPreviewSyncing || statisticPreviewUpdated" :variant="statisticPreviewUpdated ? 'success' : 'primary'" @click.prevent="runStatisticCatalogPreview">
          {{ statisticPreviewSyncing ? statisticPreviewConfig.processingAction : statisticPreviewUpdated ? statisticPreviewConfig.successAction : statisticPreviewConfig.action }}
        </UiButton>
        <p aria-live="polite">{{ statisticPreviewUpdated ? '主数值、单位和趋势已经回到同一个学习指标。' : statisticPreviewSyncing ? '正在同步今日完成数，旧指标暂时保持可读。' : statisticPreviewConfig.description }}</p>
      </div>
    </template>

    <template v-else-if="kind === 'tabs'">
      <div id="tabs-catalog-subject" class="catalog-preview__tabs">
        <header>
          <strong>{{ tabsPreviewConfig.title }}</strong>
          <small>当前：{{ tabsPreviewActive.label }}</small>
        </header>
        <div class="catalog-preview__tabs-list" role="tablist" aria-label="课程详情标签页">
          <button
            v-for="tab in tabsPreviewConfig.tabs"
            :id="`tabs-catalog-tab-${tab.id}`"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="tabsPreviewValue === tab.id"
            :aria-controls="`tabs-catalog-panel-${tab.id}`"
            :class="{ 'is-active': tabsPreviewValue === tab.id }"
            @click.stop="selectTabsPreview(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
        <div
          :id="`tabs-catalog-panel-${tabsPreviewActive.id}`"
          class="catalog-preview__tabs-panel"
          role="tabpanel"
          :aria-labelledby="`tabs-catalog-tab-${tabsPreviewActive.id}`"
        >
          <strong>{{ tabsPreviewActive.summary }}</strong>
          <span>{{ tabsPreviewActive.items.join(' · ') }}</span>
        </div>
      </div>
    </template>

    <template v-else-if="kind === 'popover'">
      <div id="popover-catalog-subject" class="catalog-preview__popover" aria-label="订单说明弹出层示意">
        <UiPopover :show="popoverPreviewOpen" placement="bottom" role="dialog" :aria-label="popoverPreviewConfig.panelTitle" @update:show="popoverPreviewOpen = $event">
          <template #trigger>
            <UiButton id="popover-catalog-control" type="button" size="sm" variant="primary">{{ popoverPreviewConfig.triggerLabel }}</UiButton>
          </template>
          <div class="catalog-preview__popover-panel"><strong>{{ popoverPreviewConfig.panelTitle }}</strong><span>{{ popoverPreviewConfig.panelText }}</span></div>
        </UiPopover>
        <small aria-live="polite">{{ popoverPreviewOpen ? '说明已展开' : '点入口查看说明' }}</small>
      </div>
    </template>

    <template v-else-if="kind === 'radio'">
      <fieldset class="catalog-preview__radio">
        <legend><span>{{ radioPreviewConfig.title }}</span><small>{{ radioPreviewValue ? radioPreviewConfig.selectedStatus : radioPreviewConfig.idleStatus }}</small></legend>
        <label v-for="option in [{ id: 'delivery', label: '配送到家', detail: radioPreviewConfig.optionDetail }]" :key="option.id">
          <UiRadio
            :model-value="radioPreviewValue"
            :value="option.id"
            name="catalog-radio-preview"
            :aria-label="option.label"
            @update:model-value="radioPreviewValue = String($event)"
          />
          <span><strong>{{ option.label }}</strong><small>{{ option.detail }}</small></span>
        </label>
        <p aria-live="polite">{{ radioPreviewValue ? radioPreviewConfig.selectedResult : radioPreviewConfig.idleResult }}</p>
      </fieldset>
    </template>

    <template v-else-if="kind === 'select'">
      <div class="catalog-preview__select">
        <label for="catalog-select-preview">配送时段</label>
        <UiSelect
          id="catalog-select-preview"
          v-model="selectPreviewValue"
          :options="[
            { value: 'noon', label: '今天 12:00—14:00' },
            { value: 'evening', label: '今天 18:00—20:00' },
            { value: 'tomorrow', label: '明天 09:00—11:00' },
          ]"
          placeholder="请选择配送时段"
          :placeholder-disabled="false"
          aria-describedby="catalog-select-preview-feedback"
        />
        <p id="catalog-select-preview-feedback" aria-live="polite">
          {{ selectPreviewValue === 'evening' ? '预计今天 20:00 前送达' : selectPreviewValue === 'noon' ? '预计今天 14:00 前送达' : selectPreviewValue === 'tomorrow' ? '预计明天 11:00 前送达' : '预计送达：等待选择' }}
        </p>
      </div>
    </template>

    <template v-else-if="kind === 'frontend'">
      <div id="frontend-catalog-subject" class="catalog-preview__browser catalog-preview__frontend">
        <header><i></i><i></i><i></i><span>{{ frontendPreviewConfig.domain }}</span></header>
        <div class="catalog-preview__frontend-body">
          <div class="catalog-preview__frontend-title"><UserRound aria-hidden="true" /><strong>{{ frontendPreviewConfig.title }}</strong></div>
          <label><span>{{ frontendPreviewConfig.inputLabel }}</span><UiInput v-model="frontendCode" :placeholder="frontendPreviewConfig.placeholder" :maxlength="12" aria-label="目录预览昵称" @click.stop /></label>
          <UiButton id="frontend-catalog-control" type="button" block :disabled="!frontendCode.trim()" :variant="frontClicked ? 'success' : 'primary'" @click.prevent="frontClicked = !frontClicked">
            {{ frontClicked ? frontendPreviewConfig.successAction : frontendPreviewConfig.action }}
          </UiButton>
          <p aria-live="polite">{{ frontClicked ? `${frontendPreviewConfig.successMessage}${frontendCode}` : frontendPreviewConfig.idleMessage }}</p>
        </div>
      </div>
    </template>

    <template v-else-if="kind === 'link'">
      <div id="link-catalog-subject" class="catalog-preview__link">
        <header>
          <span><LinkIcon aria-hidden="true" />{{ linkPreviewConfig.title }}</span>
          <small :class="linkUpdating ? 'is-processing' : linkClicked ? 'is-success' : 'is-idle'">
            {{ linkUpdating ? linkPreviewConfig.processingStatus : linkClicked ? linkPreviewConfig.successStatus : linkPreviewConfig.idleStatus }}
          </small>
        </header>
        <div id="catalog-link-destination" class="catalog-preview__link-summary">
          <strong>{{ linkUpdating ? linkPreviewConfig.processingValue : linkClicked ? linkPreviewConfig.successValue : linkPreviewConfig.idleValue }}</strong>
        </div>
        <UiLink
          id="link-catalog-control"
          href="#catalog-link-destination"
          :variant="linkClicked ? 'current' : 'inline'"
          :disabled="linkUpdating || linkClicked"
          class="catalog-preview__link-trigger"
          @click.prevent="runLinkCatalogPreview"
        >
          {{ linkUpdating ? linkPreviewConfig.processingAction : linkClicked ? linkPreviewConfig.successAction : linkPreviewConfig.action }}
          <template #trailing>
            <Activity v-if="linkUpdating" :size="15" aria-hidden="true" />
            <Check v-else-if="linkClicked" :size="15" aria-hidden="true" />
            <LinkIcon v-else :size="15" aria-hidden="true" />
          </template>
        </UiLink>
      </div>
    </template>

    <template v-else-if="kind === 'component'">
      <div id="component-catalog-subject" class="catalog-preview__component">
        <header>
          <span><Shapes aria-hidden="true" />{{ componentPreviewConfig.title }}</span>
          <small>{{ componentUpdating ? '处理中' : componentUpdated ? componentPreviewConfig.successStatus : componentPreviewConfig.idleStatus }}</small>
        </header>
        <div class="catalog-preview__component-list">
          <span><b>昵称</b><em>{{ componentUpdating ? '正在更新' : componentUpdated ? '已更新' : '阿青' }}</em></span>
          <span><b>资料状态</b><em>{{ componentUpdating ? '处理中' : componentUpdated ? '已同步' : '待更新' }}</em></span>
        </div>
        <UiButton
          id="component-catalog-control"
          type="button"
          :variant="componentUpdated ? 'success' : 'primary'"
          :loading="componentUpdating"
          :disabled="componentUpdating || componentUpdated"
          @click.prevent="runComponentCatalogPreview"
        >
          <template #icon v-if="!componentUpdating"><Check v-if="componentUpdated" aria-hidden="true" /><Shapes v-else aria-hidden="true" /></template>
          {{ componentUpdating ? '更新中…' : componentUpdated ? componentPreviewConfig.successAction : componentPreviewConfig.action }}
        </UiButton>
      </div>
    </template>

    <template v-else-if="kind === 'state'">
      <div id="state-catalog-subject" class="catalog-preview__state">
        <header>
          <span><Activity aria-hidden="true" />{{ statePreviewConfig.title }}</span>
          <small :class="stateUpdating ? 'is-processing' : stateDone ? 'is-success' : 'is-idle'">
            {{ stateUpdating ? '处理中' : stateDone ? statePreviewConfig.successStatus : statePreviewConfig.idleStatus }}
          </small>
        </header>
        <div class="catalog-preview__state-card">
          <strong>{{ stateUpdating ? '正在保存收藏' : stateDone ? statePreviewConfig.successValue : statePreviewConfig.idleValue }}</strong>
          <span>{{ stateUpdating ? '当前按钮暂时锁定' : stateDone ? '下次打开仍能看到已收藏' : '点击后记录这篇文章的收藏状态' }}</span>
          <UiButton
            id="state-catalog-control"
            type="button"
            class="catalog-preview__state-action"
            :variant="stateDone ? 'success' : 'primary'"
            :loading="stateUpdating"
            :disabled="stateUpdating || stateDone"
            @click.prevent="runStateCatalogPreview"
          >
            <template #icon v-if="!stateUpdating"><Check v-if="stateDone" aria-hidden="true" /><Activity v-else aria-hidden="true" /></template>
            {{ stateUpdating ? '保存中…' : stateDone ? statePreviewConfig.successAction : statePreviewConfig.action }}
          </UiButton>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="catalog-preview__missing" role="alert">
        <Shapes aria-hidden="true" />
        <span>目录预览尚未配置：{{ title }}</span>
      </div>
    </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Activity from 'lucide-vue-next/dist/esm/icons/activity.js'
import ArrowRight from 'lucide-vue-next/dist/esm/icons/arrow-right.js'
import Check from 'lucide-vue-next/dist/esm/icons/check.js'
import CodeXml from 'lucide-vue-next/dist/esm/icons/code-xml.js'
import FileText from 'lucide-vue-next/dist/esm/icons/file-text.js'
import LinkIcon from 'lucide-vue-next/dist/esm/icons/link.js'
import ListTree from 'lucide-vue-next/dist/esm/icons/list-tree.js'
import MessageCircle from 'lucide-vue-next/dist/esm/icons/message-circle.js'
import Shapes from 'lucide-vue-next/dist/esm/icons/shapes.js'
import TriangleAlert from 'lucide-vue-next/dist/esm/icons/triangle-alert.js'
import UserRound from 'lucide-vue-next/dist/esm/icons/user-round.js'

type CatalogPreviewInput = {
  templateKey?: string
  behaviorContract?: Record<string, unknown>
}

const props = defineProps<{ slug: string; title: string; catalogPreview?: CatalogPreviewInput }>()
const buttonDone = ref(false)
const buttonUpdating = ref(false)
let buttonUpdateTimer: ReturnType<typeof setTimeout> | undefined
const linkUpdating = ref(false)
let linkUpdateTimer: ReturnType<typeof setTimeout> | undefined
const inputValue = ref('')
const textareaValue = ref('')
const sliderPreviewValue = ref(30)
const inputNumberPreviewValue = ref(1)
const ratePreviewValue = ref(0)
const switchPreviewValue = ref(true)
const frontendCode = ref('阿宁')
const autocompletePreviewValue = ref('')
const frontClicked = ref(false)
const linkClicked = ref(false)
const componentUpdated = ref(false)
const componentUpdating = ref(false)
let componentUpdateTimer: ReturnType<typeof setTimeout> | undefined
const stateDone = ref(false)
const stateUpdating = ref(false)
let stateUpdateTimer: ReturnType<typeof setTimeout> | undefined
const htmlExpanded = ref(false)
const markdownExpanded = ref(false)
const domPreviewExpanded = ref(false)
const domPreviewExpanding = ref(false)
let domPreviewTimer: ReturnType<typeof setTimeout> | undefined
const apiCatalogPhase = ref<'idle' | 'processing' | 'success'>('idle')
let apiCatalogTimer: ReturnType<typeof setTimeout> | undefined
const coreCatalogPhase = ref<'idle' | 'processing' | 'success'>('idle')
let coreCatalogTimer: ReturnType<typeof setTimeout> | undefined
  const cssExpanded = ref(false)
const flexPreviewArranged = ref(false)
const flexPreviewArranging = ref(false)
let flexPreviewTimer: ReturnType<typeof setTimeout> | undefined
const gridPreviewArranged = ref(false)
const gridPreviewArranging = ref(false)
let gridPreviewTimer: ReturnType<typeof setTimeout> | undefined
const responsivePreviewAdapted = ref(false)
const responsivePreviewAdapting = ref(false)
let responsivePreviewTimer: ReturnType<typeof setTimeout> | undefined
const boxModelPreviewExpanded = ref(false)
const boxModelPreviewExpanding = ref(false)
let boxModelPreviewTimer: ReturnType<typeof setTimeout> | undefined
const sidebarPreviewVisible = ref(false)
const sidebarPreviewArranging = ref(false)
let sidebarPreviewTimer: ReturnType<typeof setTimeout> | undefined
const cardGridPreviewArranged = ref(false)
const cardGridPreviewArranging = ref(false)
let cardGridPreviewTimer: ReturnType<typeof setTimeout> | undefined
const tablePreviewExpanded = ref(false)
const tablePreviewArranging = ref(false)
let tablePreviewTimer: ReturnType<typeof setTimeout> | undefined
const listPreviewArranged = ref(false)
const listPreviewArranging = ref(false)
const listPreviewAction = ref('')
let listPreviewTimer: ReturnType<typeof setTimeout> | undefined
const cardPreviewExpanded = ref(false)
const cardPreviewArranging = ref(false)
const cardPreviewEntrySelected = ref(false)
let cardPreviewTimer: ReturnType<typeof setTimeout> | undefined
const tagPreviewApplied = ref(false)
const tagPreviewApplying = ref(false)
let tagPreviewTimer: ReturnType<typeof setTimeout> | undefined
const badgePreviewDone = ref(false)
const badgePreviewUpdating = ref(false)
let badgePreviewTimer: ReturnType<typeof setTimeout> | undefined
const avatarPreviewReady = ref(false)
const avatarPreviewLoading = ref(false)
let avatarPreviewTimer: ReturnType<typeof setTimeout> | undefined
const descriptionsPreviewExpanded = ref(false)
const descriptionsPreviewArranging = ref(false)
let descriptionsPreviewTimer: ReturnType<typeof setTimeout> | undefined
const statisticPreviewUpdated = ref(false)
const statisticPreviewSyncing = ref(false)
let statisticPreviewTimer: ReturnType<typeof setTimeout> | undefined
const tabsPreviewValue = ref('overview')
const radioPreviewValue = ref('')
const selectPreviewValue = ref('')
const popoverPreviewOpen = ref(false)
const checkboxPreviewOptions = ['带水壶']
const checkboxPreviewValues = ref<string[]>([])
function toggleCheckboxPreview(option: string) {
  checkboxPreviewValues.value = checkboxPreviewValues.value.includes(option)
    ? checkboxPreviewValues.value.filter(value => value !== option)
    : [...checkboxPreviewValues.value, option]
}
const datePreviewValue = ref('')
const timePreviewValue = ref('')
const timePreviewFixtureValues = computed(() => {
  const contract = props.catalogPreview?.behaviorContract
  const policy = contract?.dataFixturePolicy
  const fixedValues = policy && typeof policy === 'object'
    ? (policy as Record<string, unknown>).fixedValues
    : null
  return Array.isArray(fixedValues)
    ? fixedValues.map((value: unknown) => String(value)).filter((value: string) => /^\d{2}:\d{2}$/.test(value))
    : []
})
const timePreviewHours = computed(() => {
  const hours = [...new Set(timePreviewFixtureValues.value.map(value => value.slice(0, 2)))]
  return hours.length ? hours : ['09', '10']
})
const timePreviewMinutes = computed(() => {
  const minutes = [...new Set(timePreviewFixtureValues.value.map(value => value.slice(3, 5)))]
  return minutes.length ? minutes : ['00', '30']
})
const timePickerPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '会议室预约时间'),
    helper: String(preview.helper || '15 分钟步长'),
    placeholder: String(preview.placeholder || '选择时间'),
  }
})
const uploadPreviewFile = ref('')
const uploadPreviewProgress = ref(0)
const uploadPreviewStarted = ref(false)
const uploadPreviewSaved = ref(false)
let uploadPreviewTimer: ReturnType<typeof setTimeout> | undefined
const formPreviewName = ref('')
const formPreviewFlavor = ref('')
const formPreviewSaved = ref(false)
const formPreviewFlavorOptions = [
  { value: '草莓奶油', label: '草莓奶油' },
  { value: '巧克力', label: '巧克力' },
  { value: '抹茶红豆', label: '抹茶红豆' },
]
const datePreviewLabel = computed(() => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePreviewValue.value)
  return match ? `${Number(match[1])} 年 ${Number(match[2])} 月 ${Number(match[3])} 日` : ''
})
const autocompletePreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const options = Array.isArray(preview.options)
    ? preview.options
      .filter(option => option && typeof option === 'object')
      .map(option => option as Record<string, unknown>)
      .map(option => ({ value: String(option.value || ''), label: String(option.label || ''), detail: String(option.detail || '') }))
      .filter(option => option.value && option.label)
    : []
  return {
    label: String(preview.label || '火车票目的地'),
    placeholder: String(preview.placeholder || '输入“上”'),
    options: options.length ? options : [
      { value: '上海虹桥站', label: '上海虹桥站', detail: '高铁站' },
      { value: '上海站', label: '上海站', detail: '市区车站' },
      { value: '上饶站', label: '上饶站', detail: '高铁站' },
    ],
  }
})
const autocompletePreviewOptions = computed(() => autocompletePreviewConfig.value.options)
function handleCatalogUpload(file: File) {
  if (!file) return
  if (uploadPreviewTimer) clearTimeout(uploadPreviewTimer)
  uploadPreviewFile.value = file.name
  uploadPreviewProgress.value = 0
  uploadPreviewStarted.value = false
  uploadPreviewSaved.value = false
}
function startCatalogUpload() {
  if (!uploadPreviewFile.value || uploadPreviewStarted.value || uploadPreviewSaved.value) return
  uploadPreviewStarted.value = true
  uploadPreviewProgress.value = 28
  uploadPreviewTimer = setTimeout(() => {
    uploadPreviewProgress.value = 100
    uploadPreviewStarted.value = false
    uploadPreviewSaved.value = true
    uploadPreviewTimer = undefined
  }, 480)
}
function runComponentCatalogPreview() {
  if (componentUpdating.value || componentUpdated.value) return
  componentUpdating.value = true
  componentUpdateTimer = setTimeout(() => {
    componentUpdating.value = false
    componentUpdated.value = true
    componentUpdateTimer = undefined
  }, 680)
}
function runButtonCatalogPreview() {
  if (buttonUpdating.value || buttonDone.value) return
  buttonUpdating.value = true
  buttonUpdateTimer = setTimeout(() => {
    buttonUpdating.value = false
    buttonDone.value = true
    buttonUpdateTimer = undefined
  }, 680)
}
function runLinkCatalogPreview() {
  if (linkUpdating.value || linkClicked.value) return
  linkUpdating.value = true
  linkUpdateTimer = setTimeout(() => {
    linkUpdating.value = false
    linkClicked.value = true
    linkUpdateTimer = undefined
  }, 680)
}
function runStateCatalogPreview() {
  if (stateUpdating.value || stateDone.value) return
  stateUpdating.value = true
  stateUpdateTimer = setTimeout(() => {
    stateUpdating.value = false
    stateDone.value = true
    stateUpdateTimer = undefined
  }, 680)
}
function runDomCatalogPreview() {
  if (domPreviewExpanding.value || domPreviewExpanded.value) return
  domPreviewExpanding.value = true
  domPreviewTimer = setTimeout(() => {
    domPreviewExpanding.value = false
    domPreviewExpanded.value = true
    domPreviewTimer = undefined
  }, 680)
}
function runApiCatalogPreview() {
  if (apiCatalogPhase.value !== 'idle') return
  apiCatalogPhase.value = 'processing'
  apiCatalogTimer = setTimeout(() => {
    apiCatalogPhase.value = 'success'
    apiCatalogTimer = undefined
  }, 680)
}
function runCoreCatalogPreview() {
  if (coreCatalogPhase.value !== 'idle') return
  coreCatalogPhase.value = 'processing'
  coreCatalogTimer = setTimeout(() => {
    coreCatalogPhase.value = 'success'
    coreCatalogTimer = undefined
  }, 680)
}
function runFlexCatalogPreview() {
  if (flexPreviewArranging.value || flexPreviewArranged.value) return
  flexPreviewArranging.value = true
  flexPreviewTimer = setTimeout(() => {
    flexPreviewArranging.value = false
    flexPreviewArranged.value = true
    flexPreviewTimer = undefined
  }, 680)
}
function runGridCatalogPreview() {
  if (gridPreviewArranging.value || gridPreviewArranged.value) return
  gridPreviewArranging.value = true
  gridPreviewTimer = setTimeout(() => {
    gridPreviewArranging.value = false
    gridPreviewArranged.value = true
    gridPreviewTimer = undefined
  }, 680)
}
function runResponsiveCatalogPreview() {
  if (responsivePreviewAdapting.value || responsivePreviewAdapted.value) return
  responsivePreviewAdapting.value = true
  responsivePreviewTimer = setTimeout(() => {
    responsivePreviewAdapting.value = false
    responsivePreviewAdapted.value = true
    responsivePreviewTimer = undefined
  }, 680)
}
function runBoxModelCatalogPreview() {
  if (boxModelPreviewExpanding.value || boxModelPreviewExpanded.value) return
  boxModelPreviewExpanding.value = true
  boxModelPreviewTimer = setTimeout(() => {
    boxModelPreviewExpanding.value = false
    boxModelPreviewExpanded.value = true
    boxModelPreviewTimer = undefined
  }, 680)
}
function runSidebarCatalogPreview() {
  if (sidebarPreviewArranging.value || sidebarPreviewVisible.value) return
  sidebarPreviewArranging.value = true
  sidebarPreviewTimer = setTimeout(() => {
    sidebarPreviewArranging.value = false
    sidebarPreviewVisible.value = true
    sidebarPreviewTimer = undefined
  }, 680)
}
function runCardGridCatalogPreview() {
  if (cardGridPreviewArranging.value || cardGridPreviewArranged.value) return
  cardGridPreviewArranging.value = true
  cardGridPreviewTimer = setTimeout(() => {
    cardGridPreviewArranging.value = false
    cardGridPreviewArranged.value = true
    cardGridPreviewTimer = undefined
  }, 680)
}
function runTableCatalogPreview() {
  if (tablePreviewArranging.value || tablePreviewExpanded.value) return
  tablePreviewArranging.value = true
  tablePreviewTimer = setTimeout(() => {
    tablePreviewArranging.value = false
    tablePreviewExpanded.value = true
    tablePreviewTimer = undefined
  }, 680)
}
function runListCatalogPreview() {
  if (listPreviewArranging.value || listPreviewArranged.value) return
  listPreviewAction.value = ''
  listPreviewArranging.value = true
  listPreviewTimer = setTimeout(() => {
    listPreviewArranging.value = false
    listPreviewArranged.value = true
    listPreviewTimer = undefined
  }, 680)
}
function selectListPreviewItem(item: { index: string; title: string; action: string }) {
  if (!listPreviewArranged.value) return
  listPreviewAction.value = item.index
}
function runCardCatalogPreview() {
  if (cardPreviewArranging.value || cardPreviewExpanded.value) return
  cardPreviewEntrySelected.value = false
  cardPreviewArranging.value = true
  cardPreviewTimer = setTimeout(() => {
    cardPreviewArranging.value = false
    cardPreviewExpanded.value = true
    cardPreviewTimer = undefined
  }, 680)
}
function selectCardPreviewEntry() {
  if (!cardPreviewExpanded.value) return
  cardPreviewEntrySelected.value = true
}
function runTagCatalogPreview() {
  if (tagPreviewApplying.value || tagPreviewApplied.value) return
  tagPreviewApplying.value = true
  tagPreviewTimer = setTimeout(() => {
    tagPreviewApplying.value = false
    tagPreviewApplied.value = true
    tagPreviewTimer = undefined
  }, 680)
}
function runBadgeCatalogPreview() {
  if (badgePreviewUpdating.value || badgePreviewDone.value) return
  badgePreviewUpdating.value = true
  badgePreviewTimer = setTimeout(() => {
    badgePreviewUpdating.value = false
    badgePreviewDone.value = true
    badgePreviewTimer = undefined
  }, 680)
}
function runAvatarCatalogPreview() {
  if (avatarPreviewLoading.value || avatarPreviewReady.value) return
  avatarPreviewLoading.value = true
  avatarPreviewTimer = setTimeout(() => {
    avatarPreviewLoading.value = false
    avatarPreviewReady.value = true
    avatarPreviewTimer = undefined
  }, 680)
}
function runDescriptionsCatalogPreview() {
  if (descriptionsPreviewArranging.value || descriptionsPreviewExpanded.value) return
  descriptionsPreviewArranging.value = true
  descriptionsPreviewTimer = setTimeout(() => {
    descriptionsPreviewArranging.value = false
    descriptionsPreviewExpanded.value = true
    descriptionsPreviewTimer = undefined
  }, 680)
}
function runStatisticCatalogPreview() {
  if (statisticPreviewSyncing.value || statisticPreviewUpdated.value) return
  statisticPreviewSyncing.value = true
  statisticPreviewTimer = setTimeout(() => {
    statisticPreviewSyncing.value = false
    statisticPreviewUpdated.value = true
    statisticPreviewTimer = undefined
  }, 680)
}
const tabsPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const tabs = Array.isArray(preview.tabs)
    ? preview.tabs
      .filter(item => item && typeof item === 'object')
      .map(item => item as Record<string, unknown>)
      .map(item => ({
        id: String(item.id || ''),
        label: String(item.label || ''),
        summary: String(item.summary || ''),
        items: Array.isArray(item.items) ? item.items.map(value => String(value)) : [],
      }))
      .filter(item => item.id && item.label && item.summary)
    : []
  return {
    title: String(preview.title || '课程详情'),
    tabs: tabs.length ? tabs : [
      { id: 'overview', label: '课程概览', summary: '课程摘要', items: ['学习目标', '预计 12 分钟'] },
      { id: 'materials', label: '学习资料', summary: '资料清单', items: ['课件 PDF', '练习：盒模型'] },
    ],
  }
})
const tabsPreviewActive = computed(() => tabsPreviewConfig.value.tabs.find(tab => tab.id === tabsPreviewValue.value) || tabsPreviewConfig.value.tabs[0]!)
function selectTabsPreview(id: string) {
  if (tabsPreviewConfig.value.tabs.some(tab => tab.id === id)) tabsPreviewValue.value = id
}
const catalogRendererRegistry: Record<string, 'catalog-flow' | 'catalog-data' | 'catalog-alert' | 'catalog-state' | 'catalog-overlay' | 'catalog-navigation' | 'catalog-layout' | 'catalog-motion' | 'catalog-token'> = {
  event: 'catalog-flow', javascript: 'catalog-flow', drag: 'catalog-flow',
  json: 'catalog-data',
  alert: 'catalog-alert', 'empty-state': 'catalog-state', 'error-state': 'catalog-state', loading: 'catalog-state', skeleton: 'catalog-state', notification: 'catalog-state', toast: 'catalog-state', 'form-validation': 'catalog-state', disabled: 'catalog-state',
  modal: 'catalog-overlay', drawer: 'catalog-overlay', dropdown: 'catalog-overlay', tooltip: 'catalog-overlay',
  menu: 'catalog-navigation', breadcrumb: 'catalog-navigation', pagination: 'catalog-navigation', router: 'catalog-navigation', search: 'catalog-navigation', steps: 'catalog-navigation',
  header: 'catalog-layout', navbar: 'catalog-layout', footer: 'catalog-layout', hero: 'catalog-layout', cta: 'catalog-layout',
  animation: 'catalog-motion', transition: 'catalog-motion', easing: 'catalog-motion', focus: 'catalog-motion', hover: 'catalog-motion',
  typography: 'catalog-token', 'dark-mode': 'catalog-token', 'design-token': 'catalog-token',
}
const catalogRenderer = computed(() => {
  if (props.slug === 'alert') return 'catalog-alert'
  return catalogRendererRegistry[String(props.catalogPreview?.templateKey || props.slug)] || null
})
const catalogContractReady = computed(() => {
  const contract = props.catalogPreview?.behaviorContract
  const preview = contract?.preview && typeof contract.preview === 'object' ? contract.preview as Record<string, unknown> : null
  const initial = contract?.initialValue && typeof contract.initialValue === 'object' ? contract.initialValue as Record<string, unknown> : null
  const result = contract?.resultValue && typeof contract.resultValue === 'object' ? contract.resultValue as Record<string, unknown> : null
  const items = Array.isArray(preview?.items) && preview.items.length > 0
  const alertReady = String(props.catalogPreview?.templateKey || props.slug) !== 'alert'
    || (Array.isArray(preview?.alertFields) && preview.alertFields.length > 0 && preview.alertTitle && preview.alertAdvice)
  return Boolean(catalogRenderer.value && preview?.title && preview?.action && preview?.successSummary && items && initial?.visible && result?.visible && alertReady)
})
const kind = computed(() => {
  if (props.slug === 'input' || props.slug === 'input-field') return 'input'
  if (props.slug === 'textarea') return 'textarea'
  if (props.slug === 'slider') return 'slider'
  if (props.slug === 'input-number') return 'input-number'
  if (props.slug === 'rate') return 'rate'
  if (props.slug === 'switch') return 'switch'
  if (props.slug === 'checkbox') return 'checkbox'
  if (props.slug === 'date-picker') return 'date-picker'
  if (props.slug === 'time-picker') return 'time-picker'
  if (props.slug === 'upload') return 'upload'
  if (props.slug === 'form') return 'form'
  if (props.slug === 'autocomplete') return 'autocomplete'
  if (props.slug === 'frontend') return 'frontend'
  if (props.slug === 'html') return 'html'
  if (props.slug === 'dom') return 'dom'
  if (props.slug === 'button') return 'button'
  if (props.slug === 'markdown') return 'markdown'
  if (props.slug === 'css') return 'css'
  if (props.slug === 'flex') return 'flex'
  if (props.slug === 'grid') return 'grid'
  if (props.slug === 'responsive') return 'responsive'
  if (props.slug === 'box-model') return 'box-model'
  if (props.slug === 'sidebar') return 'sidebar'
  if (props.slug === 'card-grid') return 'card-grid'
  if (props.slug === 'table') return 'table'
  if (props.slug === 'list') return 'list'
  if (props.slug === 'card') return 'card'
  if (props.slug === 'tag') return 'tag'
  if (props.slug === 'badge') return 'badge'
  if (props.slug === 'avatar') return 'avatar'
  if (props.slug === 'descriptions') return 'descriptions'
  if (props.slug === 'statistic') return 'statistic'
  if (props.slug === 'tabs') return 'tabs'
  if (props.slug === 'popover') return 'popover'
  if (props.slug === 'radio') return 'radio'
  if (props.slug === 'select') return 'select'
  if (props.slug === 'link') return 'link'
  if (props.slug === 'component') return 'component'
  if (props.slug === 'state') return 'state'
  if (props.slug === 'api') return 'api'
  if (catalogRenderer.value) return catalogContractReady.value ? catalogRenderer.value : 'catalog-missing'
  return 'generic'
})
const compactIllustrationKinds = new Set([
  'frontend', 'component', 'state', 'html', 'dom', 'markdown', 'css',
  'flex', 'grid', 'responsive', 'box-model', 'sidebar', 'card-grid',
  'table', 'list', 'card', 'tag', 'badge', 'avatar', 'descriptions',
  'statistic', 'tabs',
  'api', 'catalog-flow', 'catalog-data', 'catalog-alert', 'catalog-state', 'catalog-overlay', 'catalog-navigation', 'catalog-layout', 'catalog-motion', 'catalog-token', 'catalog-missing',
])
const isCompactIllustrationKind = computed(() => compactIllustrationKinds.has(kind.value))

const apiCatalogConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const sourceItems = Array.isArray(preview.items)
    ? preview.items.filter(item => item && typeof item === 'object').map(item => item as Record<string, unknown>)
    : []
  const itemValue = (index: number, fallback: string) => String(sourceItems[index]?.value || fallback)
  const initialValue = contract.initialValue && typeof contract.initialValue === 'object'
    ? String((contract.initialValue as Record<string, unknown>).visible || '')
    : ''
  const processingValue = contract.processingState && typeof contract.processingState === 'object'
    ? String((contract.processingState as Record<string, unknown>).visibleEvidence || '')
    : ''
  const resultValue = contract.resultValue && typeof contract.resultValue === 'object'
    ? String((contract.resultValue as Record<string, unknown>).visible || '')
    : ''
  return {
    method: 'API',
    endpoint: String(preview.title || ''),
    requestLabel: '前端请求',
    requestValue: itemValue(1, String(preview.action || '')),
    requestDetail: initialValue,
    responseLabel: '服务返回',
    responseValue: resultValue || itemValue(2, String(preview.successSummary || '')),
    initialResponse: '等待接口返回',
    processingResponse: '接口处理中',
    processingSummary: processingValue,
    successStatus: '已返回',
    action: String(preview.action || ''),
    processingAction: String(preview.processingAction || ''),
    successAction: String(preview.successAction || ''),
  }
})

const catalogContractConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object' ? contract.preview as Record<string, unknown> : {}
  const initial = contract.initialValue && typeof contract.initialValue === 'object' ? contract.initialValue as Record<string, unknown> : {}
  const processing = contract.processingState && typeof contract.processingState === 'object' ? contract.processingState as Record<string, unknown> : {}
  const result = contract.resultValue && typeof contract.resultValue === 'object' ? contract.resultValue as Record<string, unknown> : {}
  const subject = contract.visibleSubject && typeof contract.visibleSubject === 'object' ? contract.visibleSubject as Record<string, unknown> : {}
  const sourceItems = Array.isArray(preview.items)
    ? preview.items.filter(item => item && typeof item === 'object').map(item => item as Record<string, unknown>).slice(0, 3)
    : []
  const alertFields = Array.isArray(preview.alertFields)
    ? preview.alertFields
      .filter(item => item && typeof item === 'object')
      .map(item => item as Record<string, unknown>)
      .map(item => ({ label: String(item.label || ''), state: String(item.state || '') }))
      .filter(item => item.label)
    : []
  return {
    templateKey: String(props.catalogPreview?.templateKey || props.slug),
    title: String(preview.title || ''),
    subjectLabel: String(subject.label || preview.title || ''),
    action: String(preview.action || ''),
    processingAction: String(preview.processingAction || ''),
    successAction: String(preview.successAction || ''),
    initialValue: String(initial.visible || ''),
    processingValue: String(processing.visibleEvidence || ''),
    successValue: String(result.visible || preview.successSummary || ''),
    summary: String(preview.summary || contract.promise || ''),
    items: sourceItems.map((item, index) => ({ label: String(item.label || `字段 ${index + 1}`), value: String(item.value || '') })),
    alertSeverity: String(preview.alertSeverity || 'warning'),
    alertContext: String(preview.alertContext || sourceItems.find(item => String(item.label || '') === '上下文')?.value || '预订表单'),
    alertInitialTitle: String(preview.alertInitialTitle || initial.visible || '待检查'),
    alertInitialEvidence: String(preview.alertInitialEvidence || preview.description || ''),
    alertProcessingTitle: String(preview.alertProcessingTitle || processing.visibleEvidence || '检查中'),
    alertTitle: String(preview.alertTitle || preview.successSummary || ''),
    alertAdvice: String(preview.alertAdvice || ''),
    alertFields,
  }
})
const catalogContractStatus = computed(() => coreCatalogPhase.value === 'success' ? '已完成' : coreCatalogPhase.value === 'processing' ? '处理中' : '待操作')
const catalogContractCurrentValue = computed(() => coreCatalogPhase.value === 'success' ? catalogContractConfig.value.successValue : coreCatalogPhase.value === 'processing' ? catalogContractConfig.value.processingValue : catalogContractConfig.value.initialValue)
const coreCatalogCurrentEvidence = computed(() => coreCatalogPhase.value === 'processing' ? catalogContractConfig.value.processingValue : coreCatalogPhase.value === 'success' ? catalogContractConfig.value.alertAdvice : catalogContractConfig.value.alertInitialEvidence || catalogContractConfig.value.summary)
const catalogContractActionLabel = computed(() => coreCatalogPhase.value === 'success' ? catalogContractConfig.value.successAction : coreCatalogPhase.value === 'processing' ? catalogContractConfig.value.processingAction : catalogContractConfig.value.action)

const componentPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '个人资料卡'),
    idleStatus: String(preview.idleStatus || '待更新'),
    successStatus: String(preview.successStatus || '已更新'),
    action: String(preview.action || '更新资料'),
    successAction: String(preview.successAction || '资料卡已更新'),
  }
})

const statePreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '文章收藏'),
    idleStatus: String(preview.idleStatus || '未收藏'),
    successStatus: String(preview.successStatus || '已收藏'),
    idleValue: String(preview.idleValue || '这篇文章还没有收藏'),
    successValue: String(preview.successValue || '这篇文章已收藏'),
    action: String(preview.action || '收藏文章'),
    successAction: String(preview.successAction || '已收藏'),
  }
})

const domPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '旅行页面'),
    action: String(preview.action || '展开页面树'),
    processingAction: String(preview.processingAction || '建立节点中…'),
    successAction: String(preview.successAction || '节点已展开'),
  }
})

const buttonPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '商品详情'),
    idleStatus: String(preview.idleStatus || '购物车 0 件'),
    successStatus: String(preview.successStatus || '购物车 1 件'),
    idleValue: String(preview.idleValue || '价格 ¥49 · 购物车 0 件'),
    successValue: String(preview.successValue || '已加入购物车 · 1 件'),
    action: String(preview.action || '加入购物车'),
    successAction: String(preview.successAction || '已加入'),
  }
})

const linkPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '订单 #2048'),
    idleStatus: String(preview.idleStatus || '待发货'),
    processingStatus: String(preview.processingStatus || '处理中'),
    successStatus: String(preview.successStatus || '已打开'),
    idleValue: String(preview.idleValue || '订单列表 · 待发货'),
    processingValue: String(preview.processingValue || `正在打开${String(preview.destination || '订单详情页')}`),
    successValue: String(preview.successValue || '订单详情已打开'),
    destination: String(preview.destination || '订单详情页'),
    action: String(preview.action || '查看订单详情'),
    processingAction: String(preview.processingAction || '打开中…'),
    successAction: String(preview.successAction || '订单详情已打开'),
  }
})

const radioPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const control = contract.control && typeof contract.control === 'object'
    ? contract.control as Record<string, unknown>
    : {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || control.label || '配送方式'),
    optionDetail: String(preview.optionDetail || '预计明天送达'),
    idleStatus: String(preview.idleStatus || '尚未选择'),
    selectedStatus: String(preview.selectedStatus || '已选择'),
    idleResult: String(preview.idleResult || '点击后成为当前唯一答案'),
    selectedResult: String(preview.selectedResult || '当前选择：配送到家'),
  }
})

const popoverPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    triggerLabel: String(preview.triggerLabel || '查看订单说明'),
    panelTitle: String(preview.panelTitle || '配送说明'),
    panelText: String(preview.panelText || '今天 18:30 前送达'),
  }
})

const frontendPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '个人资料'),
    domain: String(preview.domain || 'profile.example.com'),
    inputLabel: String(preview.inputLabel || '昵称'),
    placeholder: String(preview.placeholder || '例如：阿宁'),
    action: String(preview.action || '保存昵称'),
    successAction: String(preview.successAction || '已保存昵称'),
    idleMessage: String(preview.idleMessage || '尚未保存，输入后点击按钮。'),
    successMessage: String(preview.successMessage || '页面已保存：'),
  }
})

const htmlPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawStructure = Array.isArray(preview.structure) ? preview.structure : []
  return {
    title: String(preview.title || props.title || '旅行主页'),
    summary: String(preview.summary || '页面结构'),
    description: String(preview.description || 'header 包住页头，main 承载内容，h1 说明主题，a 提供页面入口。'),
    action: String(preview.action || '查看页面结构'),
    successAction: String(preview.successAction || '收起页面结构'),
    structure: rawStructure
      .filter(item => item && typeof item === 'object')
      .map(item => item as Record<string, unknown>)
      .map(item => ({
        tag: String(item.tag || ''),
        description: String(item.description || ''),
      }))
      .filter(item => item.tag),
  }
})

const markdownPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawTree = Array.isArray(preview.tree) ? preview.tree : []
  return {
    title: String(preview.title || props.title || '项目 README'),
    summary: String(preview.summary || '文档结构'),
    description: String(preview.description || '# 标题、- 列表、[链接] 等标记会对应到可读页面。'),
    action: String(preview.action || '查看文档预览'),
    successAction: String(preview.successAction || '收起文档预览'),
    tree: rawTree.map(item => String(item)).filter(Boolean),
  }
})

const cssPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawRules = Array.isArray(preview.rules) ? preview.rules : []
  return {
    title: String(preview.title || '注册卡片'),
    summary: String(preview.summary || '按钮样式'),
    description: String(preview.description || '选择器命中按钮，声明决定它的颜色、间距和边框。'),
    action: String(preview.action || '查看样式规则'),
    successAction: String(preview.successAction || '收起样式规则'),
    rules: rawRules
      .filter(rule => rule && typeof rule === 'object')
      .map(rule => rule as Record<string, unknown>)
      .map(rule => ({ selector: String(rule.selector || ''), description: String(rule.description || '') }))
      .filter(rule => rule.selector),
  }
})

const flexPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawCards = Array.isArray(preview.cards) ? preview.cards : []
  const cards = rawCards
    .filter(card => card && typeof card === 'object')
    .map(card => card as Record<string, unknown>)
    .map(card => ({ label: String(card.label || ''), value: String(card.value || '') }))
    .filter(card => card.label && card.value)
  return {
    title: String(preview.title || '订单摘要'),
    summary: String(preview.summary || '两张卡片上下堆叠'),
    description: String(preview.description || 'Flex 容器可以沿一条轴安排同级信息。'),
    action: String(preview.action || '排列卡片'),
    processingAction: String(preview.processingAction || '分配空间中…'),
    successAction: String(preview.successAction || '卡片已排好'),
    successSummary: String(preview.successSummary || '两张卡片已沿一行排好'),
    cards: cards.length ? cards : [
      { label: '菜品', value: '牛肉饭' },
      { label: '配送', value: '今天 18:30' },
    ],
    grammar: normalizeLayoutGrammar(preview.visualGrammar, { model: 'flex', visibleItems: 2, axis: 'row' }),
  }
})

const gridPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawCards = Array.isArray(preview.cards) ? preview.cards : []
  const cards = rawCards
    .filter(card => card && typeof card === 'object')
    .map(card => card as Record<string, unknown>)
    .map(card => ({ label: String(card.label || ''), value: String(card.value || '') }))
    .filter(card => card.label && card.value)
  return {
    title: String(preview.title || '课程总览'),
    summary: String(preview.summary || '两张卡片单列堆叠'),
    description: String(preview.description || 'Grid 把课程信息放进行列轨道。'),
    action: String(preview.action || '铺开网格'),
    processingAction: String(preview.processingAction || '建立轨道中…'),
    successAction: String(preview.successAction || '网格已铺开'),
    successSummary: String(preview.successSummary || '两张卡片已进入两列网格'),
    cards: cards.length ? cards : [
      { label: '课程', value: '网页基础' },
      { label: '时长', value: '12 分钟' },
    ],
    grammar: normalizeLayoutGrammar(preview.visualGrammar, { model: 'grid', visibleItems: 2, columns: 2, rows: 2 }),
  }
})

const responsivePreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawCards = Array.isArray(preview.cards) ? preview.cards : []
  const cards = rawCards
    .filter(card => card && typeof card === 'object')
    .map(card => card as Record<string, unknown>)
    .map(card => ({ label: String(card.label || ''), value: String(card.value || '') }))
    .filter(card => card.label && card.value)
  return {
    title: String(preview.title || '周末活动'),
    summary: String(preview.summary || '桌面三列'),
    description: String(preview.description || '响应式布局会在宽度不足时改成可读的单列。'),
    action: String(preview.action || '切换手机排列'),
    processingAction: String(preview.processingAction || '重排中…'),
    successAction: String(preview.successAction || '手机排列已适配'),
    successSummary: String(preview.successSummary || '手机单列'),
    cards: cards.length ? cards : [
      { label: '活动', value: '城市慢跑' },
      { label: '时间', value: '周六 09:00' },
      { label: '地点', value: '中央公园' },
    ],
    grammar: normalizeLayoutGrammar(preview.visualGrammar, { model: 'responsive', visibleItems: 3, columns: 3, rows: 1 }),
  }
})

const boxModelPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawLayers = Array.isArray(preview.layers) ? preview.layers : []
  const layers = rawLayers
    .filter(layer => layer && typeof layer === 'object')
    .map(layer => layer as Record<string, unknown>)
    .map(layer => ({ label: String(layer.label || ''), value: String(layer.value || '') }))
    .filter(layer => layer.label && layer.value)
  return {
    title: String(preview.title || '快递标签'),
    summary: String(preview.summary || '四层空间挤在一起'),
    description: String(preview.description || '盒模型把元素看成内容、内边距、边框和外边距四层空间。'),
    action: String(preview.action || '展开盒模型'),
    processingAction: String(preview.processingAction || '拆开空间层中…'),
    successAction: String(preview.successAction || '四层空间已展开'),
    successSummary: String(preview.successSummary || '四层空间已分开'),
    content: String(preview.content || '收件人：阿宁'),
    detail: String(preview.detail || '顺丰 · 今日 18:30 前送达'),
    layers: layers.length ? layers : [
      { label: '内容区', value: '文字真正占据的区域' },
      { label: '内边距', value: '内容与边框之间的空间' },
      { label: '边框', value: '卡片的可见边界' },
      { label: '外边距', value: '卡片与邻居之间的空间' },
    ],
  }
})

const sidebarPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawItems = Array.isArray(preview.items) ? preview.items : []
  const items = rawItems
    .filter(item => item && typeof item === 'object')
    .map(item => item as Record<string, unknown>)
    .map(item => ({ label: String(item.label || ''), value: String(item.value || '') }))
    .filter(item => item.label && item.value)
  return {
    title: String(preview.title || '章节目录'),
    summary: String(preview.summary || '目录未显示'),
    description: String(preview.description || '侧边栏把当前章节和其他章节固定在正文旁边。'),
    action: String(preview.action || '显示目录'),
    processingAction: String(preview.processingAction || '安排侧栏中…'),
    successAction: String(preview.successAction || '目录已显示'),
    successSummary: String(preview.successSummary || '目录与正文已并排'),
    contentTitle: String(preview.contentTitle || '盒模型：从内容到外部间隔'),
    items: items.length ? items : [
      { label: '01', value: '盒模型是什么？' },
      { label: '02', value: '四层空间' },
      { label: '03', value: '尺寸计算' },
    ],
  }
})

const cardGridPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawCards = Array.isArray(preview.cards) ? preview.cards : []
  const cards = rawCards
    .filter(card => card && typeof card === 'object')
    .map(card => card as Record<string, unknown>)
    .map(card => ({ label: String(card.label || ''), value: String(card.value || '') }))
    .filter(card => card.label && card.value)
  return {
    title: String(preview.title || '周末活动'),
    summary: String(preview.summary || '卡片单列'),
    description: String(preview.description || '卡片网格让同类内容沿统一列宽和间距排列。'),
    action: String(preview.action || '铺开网格'),
    processingAction: String(preview.processingAction || '建立网格中…'),
    successAction: String(preview.successAction || '网格已铺开'),
    successSummary: String(preview.successSummary || '两列网格'),
    cards: cards.length ? cards : [
      { label: '城市慢跑', value: '周六 09:00' },
      { label: '周末市集', value: '周六 14:00' },
    ],
    grammar: normalizeLayoutGrammar(preview.visualGrammar, { model: 'card-grid', visibleItems: 2, columns: 2, rows: 1 }),
  }
})

function normalizeLayoutGrammar(raw: unknown, fallback: Record<string, unknown>) {
  const source = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
  const visibleItems = Math.max(1, Math.min(4, Math.round(Number(source.visibleItems) || Number(fallback.visibleItems) || 1)))
  return {
    ...fallback,
    ...source,
    visibleItems,
    model: String(source.model || fallback.model || 'layout'),
  }
}

const layoutPreviewConfig = computed(() => {
  if (kind.value === 'flex') return flexPreviewConfig.value
  if (kind.value === 'grid') return gridPreviewConfig.value
  if (kind.value === 'responsive') return responsivePreviewConfig.value
  return cardGridPreviewConfig.value
})

const layoutPreviewCards = computed(() => layoutPreviewConfig.value.cards.slice(0, layoutPreviewConfig.value.grammar.visibleItems))

const tablePreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const columns = Array.isArray(preview.columns) ? preview.columns.map(item => String(item)).filter(Boolean) : []
  const rows = Array.isArray(preview.rows)
    ? preview.rows.filter(row => Array.isArray(row)).map(row => row.map(cell => String(cell)))
    : []
  return {
    title: String(preview.title || '订单记录'),
    summary: String(preview.summary || '连续摘要'),
    description: String(preview.description || '表格把每条订单的同一字段排在同一列。'),
    action: String(preview.action || '展开表格'),
    processingAction: String(preview.processingAction || '对齐字段中…'),
    successAction: String(preview.successAction || '表格已展开'),
    successSummary: String(preview.successSummary || '字段已对齐'),
    columns: columns.length ? columns : ['订单', '状态', '金额', '更新'],
    rows: rows.length ? rows : [['#2048', '待发货', '¥49', '09:20'], ['#2047', '配送中', '¥32', '08:45'], ['#2046', '已完成', '¥86', '昨天']],
  }
})

const listPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawItems = Array.isArray(preview.items) ? preview.items : []
  const items = rawItems
    .filter(item => item && typeof item === 'object')
    .map(item => item as Record<string, unknown>)
    .map(item => ({
      index: String(item.index || ''),
      title: String(item.title || ''),
      detail: String(item.detail || ''),
      action: String(item.action || '查看'),
    }))
    .filter(item => item.index && item.title)
  return {
    title: String(preview.title || '本周任务'),
    summary: String(preview.summary || '连续摘要'),
    description: String(preview.description || '列表让同类项目按一个可读顺序逐项出现。'),
    action: String(preview.action || '整理列表'),
    processingAction: String(preview.processingAction || '整理中…'),
    successAction: String(preview.successAction || '列表已整理'),
    successSummary: String(preview.successSummary || '顺序已建立'),
    items: items.length ? items : [
      { index: '01', title: '确认发布说明', detail: '今天 10:00 前', action: '查看' },
      { index: '02', title: '回复设计反馈', detail: '今天 15:00 前', action: '处理' },
      { index: '03', title: '准备周会材料', detail: '明天 09:00 前', action: '查看' },
    ],
  }
})

const listPreviewActionFeedback = computed(() => {
  const item = listPreviewConfig.value.items.find(item => item.index === listPreviewAction.value)
  return item ? `当前项目：${item.title}，已定位到“${item.action}”入口。` : ''
})

const cardPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '周末轻量背包'),
    summary: String(preview.summary || '连续摘要'),
    description: String(preview.description || 'Card 把一个商品对象的重点信息和详情入口收在独立边界里。'),
    action: String(preview.action || '展开卡片'),
    processingAction: String(preview.processingAction || '整理卡片中…'),
    successAction: String(preview.successAction || '卡片已展开'),
    successSummary: String(preview.successSummary || '独立信息块'),
    media: String(preview.media || '轻量防水面料'),
    price: String(preview.price || '¥269'),
    meta: String(preview.meta || '18L · 城市通勤'),
    entry: String(preview.entry || '查看详情'),
  }
})

const cardPreviewEntryFeedback = computed(() => cardPreviewEntrySelected.value ? '当前商品详情入口已定位，动作仍然属于这张卡片。' : '')

type TagBadgeTone = 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
function normalizeTagTone(value: unknown): TagBadgeTone {
  const tone = String(value || '').toLowerCase()
  if (tone === 'violet' || tone === 'accent') return 'accent'
  if (tone === 'green' || tone === 'success') return 'success'
  if (tone === 'warning' || tone === 'yellow') return 'warning'
  if (tone === 'danger' || tone === 'red') return 'danger'
  if (tone === 'neutral' || tone === 'gray') return 'neutral'
  return 'primary'
}
const tagPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const tags = Array.isArray(preview.tags)
    ? preview.tags.filter(tag => tag && typeof tag === 'object').map(tag => tag as Record<string, unknown>).map(tag => ({ label: String(tag.label || ''), tone: normalizeTagTone(tag.tone) })).filter(tag => tag.label)
    : []
  return {
    title: String(preview.title || '响应式布局入门'),
    summary: String(preview.summary || '尚未分类'),
    description: String(preview.description || 'Tag 给同一内容补充可读分类线索，用户可以按主题筛选。'),
    action: String(preview.action || '贴上标签'),
    processingAction: String(preview.processingAction || '贴标签中…'),
    successAction: String(preview.successAction || '标签已贴好'),
    successSummary: String(preview.successSummary || '3 个主题标签'),
    tags: tags.length ? tags : [
      { label: '网页基础', tone: 'primary' },
      { label: '响应式', tone: 'accent' },
      { label: '入门', tone: 'success' },
    ],
  }
})

const badgePreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '消息通知'),
    idleStatus: String(preview.idleStatus || '2 条未读'),
    processingStatus: String(preview.processingStatus || '同步中'),
    successStatus: String(preview.successStatus || '已读'),
    idleValue: String(preview.idleValue || '有 2 条消息等待查看'),
    processingValue: String(preview.processingValue || '正在同步消息数量'),
    successValue: String(preview.successValue || '未读提醒已清零'),
    action: String(preview.action || '标记已读'),
    processingAction: String(preview.processingAction || '更新中…'),
    successAction: String(preview.successAction || '已读'),
  }
})

const avatarPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '团队评论'),
    idleStatus: String(preview.idleStatus || '未识别'),
    processingStatus: String(preview.processingStatus || '加载中'),
    successStatus: String(preview.successStatus || '身份已显示'),
    idleValue: String(preview.idleValue || '评论者头像暂未加载'),
    processingValue: String(preview.processingValue || '正在读取评论者身份'),
    action: String(preview.action || '显示头像'),
    processingAction: String(preview.processingAction || '加载中…'),
    successAction: String(preview.successAction || '已显示'),
    fallback: String(preview.fallback || 'LM'),
    alt: String(preview.alt || '林墨的头像'),
  }
})

const descriptionsPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  const rawItems = Array.isArray(preview.items) ? preview.items : []
  const items = rawItems
    .filter(item => item && typeof item === 'object')
    .map(item => item as Record<string, unknown>)
    .map(item => ({ label: String(item.label || ''), value: String(item.value || '') }))
    .filter(item => item.label && item.value)
  return {
    title: String(preview.title || '配送单详情'),
    idleStatus: String(preview.idleStatus || '连续摘要'),
    processingStatus: String(preview.processingStatus || '整理中'),
    successStatus: String(preview.successStatus || '详情已展开'),
    description: String(preview.description || 'Descriptions 让一个对象的标签和值成组出现，方便快速找字段。'),
    action: String(preview.action || '展开详情'),
    processingAction: String(preview.processingAction || '整理字段中…'),
    successAction: String(preview.successAction || '详情已展开'),
    items: items.length ? items : [
      { label: '收件人', value: '阿宁' },
      { label: '配送方式', value: '顺丰 · 标准件' },
      { label: '送达时间', value: '今天 18:30 前' },
      { label: '当前状态', value: '待收货' },
    ],
  }
})

const statisticPreviewConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const preview = contract.preview && typeof contract.preview === 'object'
    ? contract.preview as Record<string, unknown>
    : {}
  return {
    title: String(preview.title || '今日完成'),
    idleStatus: String(preview.idleStatus || '待刷新'),
    processingStatus: String(preview.processingStatus || '同步中'),
    successStatus: String(preview.successStatus || '指标已更新'),
    idleValue: String(preview.idleValue || '128'),
    processingValue: String(preview.processingValue || '…'),
    successValue: String(preview.successValue || '146'),
    unit: String(preview.unit || '项'),
    trend: String(preview.trend || '+12.8%'),
    trendLabel: String(preview.trendLabel || '较昨日'),
    description: String(preview.description || 'Statistic 让一个关键指标的数值、单位和趋势一起被快速读到。'),
    action: String(preview.action || '刷新指标'),
    processingAction: String(preview.processingAction || '同步中…'),
    successAction: String(preview.successAction || '指标已更新'),
  }
})

const catalogInputNumberConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const control = (contract.control && typeof contract.control === 'object' ? contract.control : {}) as Record<string, unknown>
  const range = (control.range && typeof control.range === 'object' ? control.range : {}) as Record<string, unknown>
  const semantic = (control.valueSemantic && typeof control.valueSemantic === 'object' ? control.valueSemantic : {}) as Record<string, unknown>
  const initial = (contract.initialValue && typeof contract.initialValue === 'object' ? contract.initialValue : {}) as Record<string, unknown>
  const numeric = (value: unknown, fallback: number) => Number.isFinite(Number(value)) ? Number(value) : fallback
  const min = Math.ceil(numeric(range.min, 1))
  const max = Math.max(min, Math.floor(numeric(range.max, 20)))
  const step = Math.max(1, Math.floor(numeric(range.step, 1)))
  return {
    label: String(control.label || '购买数量'),
    min,
    max,
    step,
    unit: String(semantic.unit || '件'),
    initial: Math.min(max, Math.max(min, Math.round(numeric(initial.value, min)))),
    ariaLabel: String((contract.accessibility && typeof contract.accessibility === 'object' && (contract.accessibility as Record<string, unknown>).name) || '购物车数量'),
  }
})

watch(catalogInputNumberConfig, config => {
  if (props.slug === 'input-number') inputNumberPreviewValue.value = config.initial
}, { immediate: true })

const catalogRateConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const control = (contract.control && typeof contract.control === 'object' ? contract.control : {}) as Record<string, unknown>
  const initial = (contract.initialValue && typeof contract.initialValue === 'object' ? contract.initialValue : {}) as Record<string, unknown>
  const max = Math.max(1, Math.min(10, Math.round(Number(control.max) || 5)))
  const value = Math.max(0, Math.min(max, Math.round(Number(initial.value) || 0)))
  return {
    label: String(control.label || '订单服务评分'),
    max,
    value,
  }
})

watch(catalogRateConfig, config => {
  if (props.slug === 'rate') ratePreviewValue.value = config.value
}, { immediate: true })

const sliderConfig = computed(() => {
  const contract = props.catalogPreview?.behaviorContract || {}
  const control = (contract.control && typeof contract.control === 'object' ? contract.control : {}) as Record<string, unknown>
  const range = (control.range && typeof control.range === 'object' ? control.range : {}) as Record<string, unknown>
  const semantic = (control.valueSemantic && typeof control.valueSemantic === 'object' ? control.valueSemantic : {}) as Record<string, unknown>
  const initial = (contract.initialValue && typeof contract.initialValue === 'object' ? contract.initialValue : {}) as Record<string, unknown>
  const numeric = (value: unknown, fallback: number) => Number.isFinite(Number(value)) ? Number(value) : fallback
  const min = numeric(range.min, 0)
  const max = Math.max(min, numeric(range.max, 100))
  const step = Math.max(0.0001, numeric(range.step, 1))
  const unit = String(semantic.unit || '')
  return {
    label: String(control.label || (semantic.kind === 'volume' ? '音量' : '当前值')),
    min,
    max,
    step,
    unit,
    scene: String(contract.scene || '当前场景'),
    ariaLabel: String((contract.accessibility && typeof contract.accessibility === 'object' && (contract.accessibility as Record<string, unknown>).name) || '调整数值'),
    initial: Math.min(max, Math.max(min, numeric(initial.value, min))),
  }
})

watch(sliderConfig, config => {
  if (props.slug === 'slider') sliderPreviewValue.value = config.initial
}, { immediate: true })

onBeforeUnmount(() => {
  if (domPreviewTimer) clearTimeout(domPreviewTimer)
  if (apiCatalogTimer) clearTimeout(apiCatalogTimer)
  if (coreCatalogTimer) clearTimeout(coreCatalogTimer)
  if (uploadPreviewTimer) clearTimeout(uploadPreviewTimer)
  if (buttonUpdateTimer) clearTimeout(buttonUpdateTimer)
  if (linkUpdateTimer) clearTimeout(linkUpdateTimer)
  if (componentUpdateTimer) clearTimeout(componentUpdateTimer)
  if (stateUpdateTimer) clearTimeout(stateUpdateTimer)
  if (flexPreviewTimer) clearTimeout(flexPreviewTimer)
  if (gridPreviewTimer) clearTimeout(gridPreviewTimer)
  if (responsivePreviewTimer) clearTimeout(responsivePreviewTimer)
  if (boxModelPreviewTimer) clearTimeout(boxModelPreviewTimer)
  if (sidebarPreviewTimer) clearTimeout(sidebarPreviewTimer)
  if (cardGridPreviewTimer) clearTimeout(cardGridPreviewTimer)
  if (tablePreviewTimer) clearTimeout(tablePreviewTimer)
  if (listPreviewTimer) clearTimeout(listPreviewTimer)
  if (cardPreviewTimer) clearTimeout(cardPreviewTimer)
  if (tagPreviewTimer) clearTimeout(tagPreviewTimer)
  if (badgePreviewTimer) clearTimeout(badgePreviewTimer)
  if (avatarPreviewTimer) clearTimeout(avatarPreviewTimer)
  if (descriptionsPreviewTimer) clearTimeout(descriptionsPreviewTimer)
  if (statisticPreviewTimer) clearTimeout(statisticPreviewTimer)
})
</script>

<style scoped>
.catalog-preview {
  display: grid;
  height: 162px;
  min-height: 162px;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--ui-border) 78%, transparent);
  border-radius: 12px;
  background: var(--ui-surface-muted);
  padding: 12px;
  overflow: visible;
}

.catalog-preview__button {
  min-width: 150px;
}

.catalog-preview__button-card { width: min(100%, 320px); display: grid; gap: 10px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card, 12px); background: var(--ui-surface); padding: 13px; box-shadow: 0 8px 20px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__button-card > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.catalog-preview__button-card > header strong { min-width: 0; color: var(--ui-text); font-size: 13px; font-weight: 800; overflow-wrap: anywhere; }
.catalog-preview__button-card > header small { flex: 0 0 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.catalog-preview__button-card > header small.is-processing { color: var(--ui-action); }
.catalog-preview__button-card > header small.is-success { color: var(--ui-success); }
.catalog-preview__button-summary { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px; }
.catalog-preview__button-summary strong { color: var(--ui-text); font-size: 12px; font-weight: 800; }
.catalog-preview__button-summary span { color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__field { display: grid; width: min(100%, 310px); gap: 8px; font-size: 13px; font-weight: 750; }
.catalog-preview__input-wrap { display: flex; min-height: 44px; align-items: center; gap: 8px; border: 1px solid var(--ui-border); border-radius: 10px; background: var(--ui-surface); padding: 0 12px; }
.catalog-preview__input-wrap:focus-within { border-color: var(--ui-action); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-action) 15%, transparent); }
.catalog-preview__input-wrap svg { width: 16px; color: var(--ui-text-muted); }
.catalog-preview__input-wrap input { min-width: 0; flex: 1; border: 0; outline: 0; background: transparent; color: var(--ui-text); font: inherit; font-weight: 600; }
.catalog-preview__field small { min-height: 18px; color: var(--ui-text-muted); font-size: 12px; font-weight: 600; }

.catalog-preview__slider { width: min(100%, 310px); display: grid; gap: 0; }
.catalog-preview__input-number,
.catalog-preview__rate,
.catalog-preview__switch { width: min(100%, 310px); display: grid; gap: 6px; }
.catalog-preview__rate-heading,
.catalog-preview__switch { display: flex; align-items: center; justify-content: space-between; }
.catalog-preview__rate-heading strong,
.catalog-preview__switch strong { color: var(--ui-text); font-size: 12px; font-weight: 800; }
.catalog-preview__rate-heading small,
.catalog-preview__switch small { margin-left: auto; }
.catalog-preview__rate :deep(.ui-rate) { justify-self: start; }
.catalog-preview__switch { min-height: 0; gap: 10px; border-radius: 0; background: transparent; padding: 0; }
.catalog-preview__switch > span { display: grid; min-width: 0; gap: 2px; }
.catalog-preview__switch > span small { color: var(--ui-text-muted); font-size: 10px; font-weight: 700; line-height: 1.3; }

.catalog-preview__checkbox { width: min(100%, 310px); display: grid; gap: 6px; border: 0; padding: 0; }
.catalog-preview__checkbox legend { display: flex; align-items: baseline; justify-content: space-between; width: 100%; padding: 0; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__checkbox legend small { color: var(--ui-text-muted); font-size: 10px; font-weight: 700; }
.catalog-preview__checkbox label { display: flex; min-height: 30px; align-items: center; gap: 7px; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface-muted); padding: 4px 8px; color: var(--ui-text); font-size: 10px; font-weight: 700; cursor: pointer; }
.catalog-preview__checkbox label:has(input:checked) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.catalog-preview__checkbox input { width: 16px; height: 16px; accent-color: var(--ui-action); }

.catalog-preview__checkbox,
.catalog-preview__date-picker,
.catalog-preview__time-picker,
.catalog-preview__upload { min-inline-size: 0; box-sizing: border-box; }

.catalog-preview__date-picker { width: min(100%, 320px); display: grid; gap: 6px; border: 0; padding: 0; }
.catalog-preview__date-picker legend { display: flex; align-items: baseline; justify-content: space-between; width: 100%; padding: 0; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__date-picker legend small { max-width: 50%; color: var(--ui-text-muted); font-size: 9px; font-weight: 700; line-height: 1.3; text-align: right; }
.catalog-preview__date-picker :deep(.ui-date-picker__trigger) { min-height: 30px; height: 30px; padding-inline: 8px; font-size: 10px; }
.catalog-preview__date-picker :deep(.ui-date-picker__trigger svg) { width: 13px; height: 13px; }

.catalog-preview__time-picker { width: min(100%, 320px); display: grid; grid-template-columns: minmax(0, 1fr) minmax(128px, 1.25fr); align-items: center; gap: 8px; border: 0; padding: 0; }
.catalog-preview__time-picker-heading { display: grid; align-content: center; gap: 2px; min-width: 0; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__time-picker-heading small { max-width: none; color: var(--ui-text-muted); font-size: 9px; font-weight: 700; line-height: 1.3; }
.catalog-preview__time-picker :deep(.ui-time-picker__trigger) { min-height: 30px; height: 30px; padding-inline: 8px; font-size: 10px; }
.catalog-preview__time-picker :deep(.ui-time-picker__trigger svg) { width: 13px; height: 13px; }

.catalog-preview__upload { width: min(100%, 320px); display: grid; gap: 6px; border: 0; padding: 0; }
.catalog-preview__upload legend { display: flex; align-items: baseline; justify-content: space-between; width: 100%; padding: 0; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__upload legend small { color: var(--ui-text-muted); font-size: 9px; font-weight: 700; line-height: 1.3; }
.catalog-preview__upload :deep(.ui-upload) { display: block; gap: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }
.catalog-preview__upload :deep(.ui-upload__row) { gap: 6px; }
.catalog-preview__upload :deep(.ui-upload__copy) { gap: 1px; }
.catalog-preview__upload :deep(.ui-upload__value) { font-size: 10px; }
.catalog-preview__upload :deep(.ui-upload__detail) { display: none; }

.catalog-preview__form { width: min(100%, 320px); display: grid; gap: 6px; }
.catalog-preview__form-heading { display: flex; align-items: baseline; justify-content: space-between; min-width: 0; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__form-heading small { color: var(--ui-text-muted); font-size: 9px; font-weight: 700; line-height: 1.3; }
.catalog-preview__form-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.catalog-preview__form label { display: grid; min-width: 0; gap: 3px; color: var(--ui-text); font-size: 9px; font-weight: 800; }
.catalog-preview__form :deep(.ui-input),
.catalog-preview__form :deep(.ui-select__trigger) { min-height: 30px; height: 30px; padding-inline: 8px; font-size: 10px; }

.catalog-preview__autocomplete { width: min(100%, 310px); display: grid; gap: 8px; font-size: 12px; font-weight: 800; }
.catalog-preview__autocomplete p, .catalog-preview__autocomplete small { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__textarea-field { display: grid; width: min(100%, 320px); gap: 8px; font-size: 13px; font-weight: 750; }
.catalog-preview__textarea-field small { min-height: 18px; color: var(--ui-text-muted); font-size: 11px; font-weight: 600; }

.catalog-preview__html,
.catalog-preview__markdown { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 14px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__html > header,
.catalog-preview__markdown > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__html > header span,
.catalog-preview__markdown > header span { display: inline-flex; min-width: 0; align-items: center; gap: 6px; }
.catalog-preview__html > header svg,
.catalog-preview__markdown > header svg { width: 15px; height: 15px; color: var(--ui-action); }
.catalog-preview__html > header small,
.catalog-preview__markdown > header small { flex: 0 0 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.catalog-preview__html-page,
.catalog-preview__markdown-page { display: grid; gap: 7px; border: 1px solid var(--ui-border); border-radius: 11px; background: var(--ui-surface-muted); padding: 11px; }
.catalog-preview__html-page strong,
.catalog-preview__markdown-page strong { color: var(--ui-text); font-size: 13px; }
.catalog-preview__html-page p,
.catalog-preview__markdown-page span { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.55; }
.catalog-preview__html-tag { color: var(--ui-action); font: 700 10px/1.2 ui-monospace, SFMono-Regular, Consolas, monospace; }
.catalog-preview__html-tree,
.catalog-preview__markdown-tree { display: grid; gap: 5px; border-left: 2px solid color-mix(in srgb, var(--ui-action) 28%, transparent); padding: 2px 0 2px 10px; color: var(--ui-text-muted); font: 600 10px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; }
.catalog-preview__html-tree span,
.catalog-preview__markdown-tree span { overflow-wrap: anywhere; }
.catalog-preview__html-tree b { display: inline-grid; width: 17px; height: 17px; place-items: center; margin-right: 4px; border-radius: 50%; background: var(--ui-action-soft); color: var(--ui-action); font: 800 9px/1 system-ui, sans-serif; }

.catalog-preview__css { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__css > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__css > header span { display: inline-flex; min-width: 0; align-items: center; gap: 6px; }
.catalog-preview__css > header svg { width: 15px; height: 15px; color: var(--ui-action); }
.catalog-preview__css > header small { flex: 0 0 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.catalog-preview__css-page { display: grid; gap: 7px; border: 1px solid var(--ui-border); border-radius: 10px; background: var(--ui-surface-muted); padding: 11px; }
.catalog-preview__css-page strong { color: var(--ui-text); font-size: 13px; }
.catalog-preview__css-page > span { color: var(--ui-text-muted); font-size: 11px; line-height: 1.55; }
.catalog-preview__css-tree { display: grid; gap: 5px; border-left: 2px solid color-mix(in srgb, var(--ui-action) 28%, transparent); padding: 2px 0 2px 10px; color: var(--ui-text-muted); font: 600 10px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; }
.catalog-preview__css-tree span { overflow-wrap: anywhere; }
.catalog-preview__css-tree b { color: var(--ui-action); font-weight: 800; }

.catalog-preview__flex { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__flex > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__flex > header span { min-width: 0; }
.catalog-preview__flex > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__flex-items { display: flex; gap: 8px; align-items: stretch; min-height: 102px; transition: gap .2s ease; }
.catalog-preview__flex-items.is-stacked { flex-direction: column; }
.catalog-preview__flex-items.is-processing, .catalog-preview__flex-items.is-arranged { flex-direction: row; flex-wrap: wrap; }
.catalog-preview__flex-item { flex: 1 1 88px; min-width: 0; display: grid; gap: 4px; align-content: center; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 9px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__flex-items.is-stacked .catalog-preview__flex-item { min-height: 30px; grid-template-columns: 1fr auto; align-items: center; }
.catalog-preview__flex-items.is-processing .catalog-preview__flex-item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__flex-items.is-arranged .catalog-preview__flex-item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__flex-item span { color: var(--ui-action); font-size: 10px; font-weight: 800; }
.catalog-preview__flex-item strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.catalog-preview__flex p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__grid { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__grid > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__grid > header span { min-width: 0; }
.catalog-preview__grid > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__grid-items { display: grid; grid-template-columns: 1fr; gap: 8px; min-height: 126px; transition: grid-template-columns .2s ease, gap .2s ease; }
.catalog-preview__grid-items.is-processing, .catalog-preview__grid-items.is-arranged { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.catalog-preview__grid-item { min-width: 0; display: grid; gap: 4px; align-content: center; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 9px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__grid-items.is-processing .catalog-preview__grid-item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__grid-items.is-arranged .catalog-preview__grid-item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__grid-item span { color: var(--ui-action); font-size: 10px; font-weight: 800; }
.catalog-preview__grid-item strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.catalog-preview__grid p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__responsive { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__responsive > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__responsive > header span { min-width: 0; }
.catalog-preview__responsive > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__responsive-items { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; min-height: 102px; transition: grid-template-columns .2s ease, gap .2s ease; }
.catalog-preview__responsive-items.is-processing { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.catalog-preview__responsive-items.is-adapted { grid-template-columns: 1fr; }
.catalog-preview__responsive-item { min-width: 0; display: grid; gap: 4px; align-content: center; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 9px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__responsive-items.is-processing .catalog-preview__responsive-item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__responsive-items.is-adapted .catalog-preview__responsive-item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__responsive-item span { color: var(--ui-action); font-size: 10px; font-weight: 800; }
.catalog-preview__responsive-item strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.catalog-preview__responsive p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__box-model { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__box-model > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__box-model > header span { min-width: 0; }
.catalog-preview__box-model > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__box-model-layers { display: grid; gap: 6px; min-height: 146px; border-radius: 10px; background: var(--ui-surface-muted); padding: 10px; transition: padding .2s ease, background .2s ease; }
.catalog-preview__box-model-layer { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 8px; min-width: 0; border-radius: 8px; background: color-mix(in srgb, var(--ui-action-soft) 54%, var(--ui-surface)); padding: 7px 8px; transition: border-color .18s ease, transform .18s ease; }
.catalog-preview__box-model-layer span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.catalog-preview__box-model-layer strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text-muted); font-size: 10px; font-weight: 650; }
.catalog-preview__box-model-content { display: grid; gap: 3px; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface); padding: 9px; }
.catalog-preview__box-model-content b { color: var(--ui-text); font-size: 12px; }
.catalog-preview__box-model-content small { color: var(--ui-text-muted); font-size: 10px; line-height: 1.4; }
.catalog-preview__box-model-layers.is-compact .catalog-preview__box-model-layer { grid-template-columns: minmax(0, 1fr); gap: 2px; padding-block: 5px; }
.catalog-preview__box-model-layers.is-compact .catalog-preview__box-model-layer strong { display: none; }
.catalog-preview__box-model-layers.is-processing { background: var(--ui-action-soft); }
.catalog-preview__box-model-layers.is-processing .catalog-preview__box-model-layer { border: 1px solid var(--ui-action); transform: translateX(2px); }
.catalog-preview__box-model-layers.is-expanded { padding: 14px; background: color-mix(in srgb, var(--ui-success-soft) 30%, var(--ui-surface-muted)); }
.catalog-preview__box-model-layers.is-expanded .catalog-preview__box-model-layer { border: 1px solid color-mix(in srgb, var(--ui-success) 45%, var(--ui-border)); }
.catalog-preview__box-model p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__sidebar { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__sidebar > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__sidebar > header span { min-width: 0; }
.catalog-preview__sidebar > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__sidebar-layout { display: grid; grid-template-columns: 1fr; gap: 8px; min-height: 138px; transition: grid-template-columns .2s ease, gap .2s ease; }
.catalog-preview__sidebar-layout.is-processing, .catalog-preview__sidebar-layout.is-visible { grid-template-columns: minmax(0, 148px) minmax(0, 1fr); }
.catalog-preview__sidebar-aside, .catalog-preview__sidebar-content { min-width: 0; border: 1px solid var(--ui-border); border-radius: 9px; padding: 9px; }
.catalog-preview__sidebar-aside { display: none; align-content: start; gap: 5px; background: var(--ui-surface-muted); }
.catalog-preview__sidebar-layout.is-processing .catalog-preview__sidebar-aside, .catalog-preview__sidebar-layout.is-visible .catalog-preview__sidebar-aside { display: grid; }
.catalog-preview__sidebar-aside > strong { color: var(--ui-text); font-size: 11px; }
.catalog-preview__sidebar-aside > span { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 5px; min-width: 0; border-radius: 6px; padding: 5px; color: var(--ui-text-muted); font-size: 9px; line-height: 1.35; }
.catalog-preview__sidebar-aside > span b { color: var(--ui-action); font: 800 9px/1 ui-monospace, SFMono-Regular, Consolas, monospace; }
.catalog-preview__sidebar-aside > span.is-active { background: var(--ui-action-soft); color: var(--ui-text); }
.catalog-preview__sidebar-content { display: grid; align-content: center; gap: 5px; background: var(--ui-surface); }
.catalog-preview__sidebar-content > span { color: var(--ui-action); font-size: 9px; font-weight: 800; }
.catalog-preview__sidebar-content > strong { color: var(--ui-text); font-size: 12px; line-height: 1.35; }
.catalog-preview__sidebar-content > p { margin: 0; color: var(--ui-text-muted); font-size: 9px; line-height: 1.45; }
.catalog-preview__sidebar > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__card-grid { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__card-grid > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__card-grid > header span { min-width: 0; }
.catalog-preview__card-grid > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__card-grid-layout { display: grid; grid-template-columns: 1fr; gap: 8px; min-height: 142px; transition: grid-template-columns .2s ease, gap .2s ease; }
.catalog-preview__card-grid-layout.is-processing, .catalog-preview__card-grid-layout.is-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.catalog-preview__card-grid-card { display: grid; gap: 4px; min-width: 0; align-content: start; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 9px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__card-grid-layout.is-processing .catalog-preview__card-grid-card { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__card-grid-layout.is-grid .catalog-preview__card-grid-card { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__card-grid-card > span { color: var(--ui-action); font-size: 10px; font-weight: 800; }
.catalog-preview__card-grid-card > strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.catalog-preview__card-grid-card > small { color: var(--ui-text-muted); font-size: 9px; line-height: 1.4; }
.catalog-preview__card-grid > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__table { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__table > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__table > header span { min-width: 0; }
.catalog-preview__table > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__table-layout { min-height: 142px; overflow-x: auto; border-radius: 9px; background: var(--ui-surface-muted); padding: 8px; }
.catalog-preview__table-grid { min-width: 290px; table-layout: fixed; }
.catalog-preview__table-head { color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__table-head th { padding: 0 6px 3px; text-align: left; }
.catalog-preview__table-row td { min-height: 32px; border: 1px solid var(--ui-border); border-right: 0; background: var(--ui-surface); padding: 6px; color: var(--ui-text-muted); font-size: 9px; overflow-wrap: anywhere; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__table-row td:first-child { border-radius: 7px 0 0 7px; }
.catalog-preview__table-row td:last-child { border-right: 1px solid var(--ui-border); border-radius: 0 7px 7px 0; }
.catalog-preview__table-layout.is-summary .catalog-preview__table-head { display: none; }
.catalog-preview__table-layout.is-summary .catalog-preview__table-row td:not(:first-child) { display: none; }
.catalog-preview__table-layout.is-processing .catalog-preview__table-row td { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateX(2px); }
.catalog-preview__table-layout.is-expanded .catalog-preview__table-row td { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__table > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__list { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__list > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__list > header span { min-width: 0; }
.catalog-preview__list > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__list-layout { display: grid; gap: 6px; min-height: 0; margin: 0; overflow: visible; border-radius: 9px; background: var(--ui-surface-muted); padding: 8px; list-style: none; transition: gap .2s ease, padding .2s ease; }
.catalog-preview__list-item { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface); padding: 7px 8px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__list-marker { display: grid; width: 21px; height: 21px; place-items: center; border-radius: 50%; background: var(--ui-action-soft); color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__list-content { display: grid; min-width: 0; gap: 2px; }
.catalog-preview__list-content strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 11px; }
.catalog-preview__list-content small { color: var(--ui-text-muted); font-size: 9px; line-height: 1.35; }
.catalog-preview__list-action { justify-self: end; min-width: max-content; }
.catalog-preview__list-layout.is-summary .catalog-preview__list-item { grid-template-columns: auto minmax(0, 1fr); }
.catalog-preview__list-layout.is-summary .catalog-preview__list-item:nth-child(n + 2) { opacity: .62; }
.catalog-preview__list-layout.is-summary .catalog-preview__list-content small, .catalog-preview__list-layout.is-summary .catalog-preview__list-action { display: none; }
.catalog-preview__list-layout.is-processing .catalog-preview__list-item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateX(2px); }
.catalog-preview__list-layout.is-list .catalog-preview__list-item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__list > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }
.catalog-preview__product-card { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__product-card > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__product-card > header span { min-width: 0; }
.catalog-preview__product-card > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__product-card-layout { display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; align-items: end; gap: 9px; border-radius: 9px; background: var(--ui-surface-muted); padding: 8px; transition: grid-template-columns .2s ease, padding .2s ease, background .2s ease; }
.catalog-preview__product-card-media { display: grid; align-content: end; aspect-ratio: 4 / 3; border-radius: 8px; background: linear-gradient(145deg, var(--ui-action-soft), color-mix(in srgb, var(--ui-action) 16%, var(--ui-surface))); padding: 9px; }
.catalog-preview__product-card-media span { color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__product-card-media strong { color: var(--ui-text); font-size: 27px; line-height: 1; }
.catalog-preview__product-card-media small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-preview__product-card-content { display: grid; min-width: 0; gap: 4px; }
.catalog-preview__product-card-content > span { color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__product-card-content > strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.catalog-preview__product-card-content > small { color: var(--ui-text-muted); font-size: 9px; line-height: 1.35; }
.catalog-preview__product-card-content > b { color: var(--ui-text); font-size: 12px; }
.catalog-preview__product-card-entry { justify-self: end; min-width: max-content; white-space: nowrap; }
.catalog-preview__product-card-layout.is-summary { grid-template-columns: 1fr; }
.catalog-preview__product-card-layout.is-summary .catalog-preview__product-card-media, .catalog-preview__product-card-layout.is-summary .catalog-preview__product-card-content, .catalog-preview__product-card-layout.is-summary .catalog-preview__product-card-entry { display: none; }
.catalog-preview__product-card-layout.is-processing { border: 1px solid var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__product-card-layout.is-card { border: 1px solid color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__product-card > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }
.catalog-preview__tag { width: min(100%, 348px); display: grid; gap: 6px; min-height: 0; padding: 9px; border: 1px solid var(--ui-border); border-radius: 10px; background: var(--ui-surface); box-shadow: none; }
.catalog-preview__tag > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__tag > header span { min-width: 0; }
.catalog-preview__tag > header small { flex: 0 1 auto; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__tag-layout { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 7px; min-height: 0; border-radius: 8px; background: var(--ui-surface-muted); padding: 7px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__tag-copy { display: grid; min-width: 0; align-content: center; gap: 2px; }
.catalog-preview__tag-copy > span { color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__tag-copy > strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 13px; }
.catalog-preview__tag-copy > small { color: var(--ui-text-muted); font-size: 9px; line-height: 1.4; }
.catalog-preview__tag-list { display: flex; max-width: 118px; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 4px; }
.catalog-preview__tag-layout.is-processing { border: 1px solid var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__tag-layout.is-tagged { border: 1px solid color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__tag > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }
.catalog-preview__badge { width: min(100%, 348px); display: grid; gap: 6px; padding: 9px; border: 1px solid var(--ui-border); border-radius: 10px; background: var(--ui-surface); box-shadow: none; }
.catalog-preview__badge > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__badge > header span { min-width: 0; }
.catalog-preview__badge > header small { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__badge-layout { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 7px; min-height: 0; border-radius: 8px; background: var(--ui-surface-muted); padding: 7px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__badge-copy { display: grid; min-width: 0; gap: 2px; }
.catalog-preview__badge-copy > span { color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__badge-copy > strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 13px; }
.catalog-preview__badge-copy > small { color: var(--ui-text-muted); font-size: 9px; line-height: 1.35; }
.catalog-preview__badge-target { display: flex; align-items: center; gap: 4px; color: var(--ui-action); }
.catalog-preview__badge-target svg { width: 18px; height: 18px; }
.catalog-preview__badge-layout.is-processing { border: 1px solid var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__badge-layout.is-shipped { border: 1px solid color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__badge > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }
.catalog-preview__avatar { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__avatar > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__avatar > header span { min-width: 0; }
.catalog-preview__avatar > header small { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__avatar-layout { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 12px; min-height: 112px; border-radius: 9px; background: var(--ui-surface-muted); padding: 12px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__avatar-copy { display: grid; min-width: 0; gap: 5px; }
.catalog-preview__avatar-copy > span { color: var(--ui-action); font-size: 9px; font-weight: 850; }
.catalog-preview__avatar-copy > strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 13px; }
.catalog-preview__avatar-copy > small { color: var(--ui-text-muted); font-size: 9px; line-height: 1.45; }
.catalog-preview__avatar-layout.is-processing { border: 1px solid var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__avatar-layout.is-identified { border: 1px solid color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__avatar > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }
.catalog-preview__descriptions { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__descriptions > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__descriptions > header span { min-width: 0; }
.catalog-preview__descriptions > header small { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__descriptions-layout { display: grid; min-height: 116px; align-items: center; border-radius: 9px; background: var(--ui-surface-muted); padding: 12px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__descriptions-layout.is-processing { border: 1px solid var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__descriptions-layout.is-described { border: 1px solid color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__descriptions > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }
.catalog-preview__statistic { width: min(100%, 348px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__statistic > header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 850; }
.catalog-preview__statistic > header span { min-width: 0; }
.catalog-preview__statistic > header small { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; text-align: right; }
.catalog-preview__statistic-layout { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 124px; border-radius: 9px; background: var(--ui-surface-muted); padding: 12px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.catalog-preview__statistic-copy { display: grid; min-width: 0; gap: 4px; }
.catalog-preview__statistic-copy > span, .catalog-preview__statistic-copy > em { color: var(--ui-action); font-size: 9px; font-style: normal; font-weight: 850; }
.catalog-preview__statistic-copy > strong { display: flex; align-items: baseline; gap: 4px; min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 34px; line-height: .95; letter-spacing: -.04em; }
.catalog-preview__statistic-copy > strong small { color: var(--ui-text-muted); font-size: 11px; letter-spacing: 0; }
.catalog-preview__statistic-copy > em { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.catalog-preview__statistic-trend { display: grid; justify-items: end; gap: 4px; min-width: 70px; }
.catalog-preview__statistic-trend b { color: var(--ui-success); font-size: 11px; white-space: nowrap; }
.catalog-preview__statistic-trend small { color: var(--ui-text-muted); font-size: 9px; }
.catalog-preview__statistic-layout.is-processing { border: 1px solid var(--ui-action); background: var(--ui-action-soft); transform: translateY(-1px); }
.catalog-preview__statistic-layout.is-updated { border: 1px solid color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.catalog-preview__statistic > p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__browser { width: min(100%, 340px); overflow: hidden; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); }
.catalog-preview__browser header { display: flex; align-items: center; gap: 5px; border-bottom: 1px solid var(--ui-border); padding: 8px 10px; color: var(--ui-text-muted); font-size: 10px; }
.catalog-preview__browser header i { width: 6px; height: 6px; border-radius: 50%; background: var(--ui-border-strong); }
.catalog-preview__browser header span { margin-left: auto; margin-right: auto; }
.catalog-preview__browser > div { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px; padding: 22px 16px; }
.catalog-preview__browser svg { width: 24px; color: var(--ui-action); }
.catalog-preview__browser strong { font-size: 12px; }
.catalog-preview__browser button { min-height: 34px; border: 0; border-radius: 8px; background: var(--ui-action); padding: 0 12px; color: white; font: inherit; font-size: 11px; font-weight: 750; cursor: pointer; }
.catalog-preview__frontend { width: min(100%, 348px); }
.catalog-preview__frontend-body { display: grid !important; grid-template-columns: 1fr !important; align-items: stretch !important; gap: 9px !important; padding: 14px !important; }
.catalog-preview__frontend-title { display: flex; align-items: center; gap: 7px; color: var(--ui-text); }
.catalog-preview__frontend-title svg { width: 18px; height: 18px; color: var(--ui-action); }
.catalog-preview__frontend-title strong { font-size: 13px; }
.catalog-preview__frontend label { display: grid; gap: 4px; color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.catalog-preview__frontend p { min-height: 18px; margin: 0; border-radius: 7px; background: var(--ui-surface-muted); padding: 7px 9px; color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }

.catalog-preview__link { width: min(100%, 340px); display: grid; gap: 8px; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
.catalog-preview__link header { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 11px; font-weight: 800; }
.catalog-preview__link header span { display: inline-flex; align-items: center; gap: 6px; }
.catalog-preview__link header svg { width: 15px; height: 15px; color: var(--ui-action); }
.catalog-preview__link header small { color: var(--ui-text-muted); font-size: 10px; font-weight: 700; }
.catalog-preview__link header small.is-processing { color: var(--ui-action); }
.catalog-preview__link header small.is-success { color: var(--ui-success); }
.catalog-preview__link-summary { display: grid; gap: 0; padding: 0; }
.catalog-preview__link-summary strong { color: var(--ui-text); font-size: 12px; font-weight: 800; }
.catalog-preview__link-trigger { min-height: 30px; height: 30px; justify-content: center; gap: 6px; border: 1px solid color-mix(in srgb, var(--ui-action) 30%, var(--ui-border)); border-radius: 8px; background: color-mix(in srgb, var(--ui-action-soft) 55%, var(--ui-surface)); padding: 0 10px; font-size: 10px; font-weight: 850; text-underline-offset: 3px; }
.catalog-preview__link-trigger :deep(svg) { width: 15px; height: 15px; }
.catalog-preview__link > small { color: var(--ui-text-muted); font-size: 11px; font-weight: 650; }

.catalog-preview__component { width: min(100%, 340px); display: grid; gap: 10px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 14px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__component > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 11px; font-weight: 800; }
.catalog-preview__component > header span { display: inline-flex; align-items: center; gap: 6px; }
.catalog-preview__component > header svg { width: 15px; height: 15px; color: var(--ui-action); }
.catalog-preview__component > header small { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.catalog-preview__component-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.catalog-preview__component-list > span { min-width: 0; display: flex; align-items: center; justify-content: space-between; gap: 7px; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 9px; }
.catalog-preview__component-list b { overflow: hidden; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-preview__component-list em { flex: 0 0 auto; border-radius: 6px; background: color-mix(in srgb, var(--ui-action) 12%, white); padding: 3px 6px; color: var(--ui-action); font-size: 9px; font-style: normal; font-weight: 800; }

.catalog-preview__state { width: min(100%, 340px); padding: 14px; border: 1px solid var(--ui-border); border-radius: 14px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__state > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--ui-text); font-size: 12px; font-weight: 800; }
.catalog-preview__state > header span { display: inline-flex; align-items: center; gap: 6px; }
.catalog-preview__state > header svg { width: 15px; height: 15px; color: var(--ui-action); }
.catalog-preview__state > header small { border-radius: 999px; padding: 4px 7px; font-size: 10px; font-weight: 800; }
.catalog-preview__state > header small.is-idle { color: var(--ui-text-muted); background: var(--ui-surface-muted); }
.catalog-preview__state > header small.is-processing { color: var(--ui-action); background: var(--ui-action-soft); }
.catalog-preview__state > header small.is-success { color: var(--ui-success); background: var(--ui-success-soft); }
.catalog-preview__state-card { margin-top: 12px; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 4px 10px; padding: 12px; border: 1px solid var(--ui-border); border-radius: 11px; background: var(--ui-surface-muted); }
.catalog-preview__state-card strong { font-size: 13px; }
.catalog-preview__state-card > span { color: var(--ui-text-muted); font-size: 11px; }
.catalog-preview__state-action { grid-row: 1 / 3; }

.catalog-preview__tabs { width: min(100%, 340px); display: grid; gap: 9px; padding: 13px; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-surface); box-shadow: 0 10px 24px color-mix(in srgb, var(--ui-action) 8%, transparent); }
.catalog-preview__tabs > header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.catalog-preview__tabs > header strong { min-width: 0; overflow: hidden; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-preview__tabs > header small { flex: 0 0 auto; color: var(--ui-text-muted); font-size: 10px; }
.catalog-preview__tabs-list { display: flex; gap: 4px; min-width: 0; overflow-x: auto; }
.catalog-preview__tabs-list button { flex: 0 0 auto; border: 0; border-bottom: 2px solid transparent; background: transparent; padding: 5px 7px; color: var(--ui-text-muted); font: inherit; font-size: 10px; cursor: pointer; }
.catalog-preview__tabs-list button.is-active { border-bottom-color: var(--ui-action); color: var(--ui-action); font-weight: 800; }
.catalog-preview__tabs-panel { display: grid; gap: 4px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface-muted); padding: 10px; }
.catalog-preview__tabs-panel strong { font-size: 11px; }
.catalog-preview__tabs-panel span { overflow: hidden; color: var(--ui-text-muted); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }

.catalog-preview__radio {
  display: grid;
  width: min(100%, 320px);
  min-width: 0;
  gap: 8px;
  margin: 0;
  padding: 13px;
  border: 1px solid var(--ui-border);
  border-radius: 12px;
  background: var(--ui-surface);
}
.catalog-preview__radio legend { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; width: 100%; padding: 0; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__radio legend small { color: var(--ui-text-muted); font-size: 10px; font-weight: 700; }
  .catalog-preview__radio label { display: grid; min-width: 0; grid-template-columns: 20px minmax(0, 1fr); align-items: center; gap: 8px; min-height: 40px; padding: 6px 8px; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface-muted); cursor: pointer; }
.catalog-preview__radio label:has(input:checked) { border-color: var(--ui-action); background: var(--ui-action-soft); }
.catalog-preview__radio label > span:last-child { display: grid; min-width: 0; gap: 2px; }
.catalog-preview__radio label strong { overflow-wrap: anywhere; color: var(--ui-text); font-size: 11px; }
.catalog-preview__radio label small { color: var(--ui-text-muted); font-size: 10px; }
.catalog-preview__radio p { margin: 2px 0 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__select {
  display: grid;
  width: min(100%, 320px);
  min-width: 0;
  gap: 8px;
  padding: 13px;
  border: 1px solid var(--ui-border);
  border-radius: 12px;
  background: var(--ui-surface);
}
.catalog-preview__select > label { color: var(--ui-text); font-size: 12px; font-weight: 850; }
.catalog-preview__select :deep(.ui-select__trigger) { min-height: 42px; border-radius: 9px; font-size: 12px; }
.catalog-preview__select :deep(.ui-select__menu) { border-radius: 10px; }
.catalog-preview__select p { min-height: 18px; margin: 0; color: var(--ui-text-muted); font-size: 10px; line-height: 1.45; }

.catalog-preview__popover { display: flex; align-items: center; justify-content: center; gap: 8px; min-width: 0; }
.catalog-preview__popover > small { color: var(--ui-text-muted); font-size: 10px; white-space: nowrap; }
.catalog-preview__popover-panel { display: grid; gap: 4px; min-width: min(190px, calc(100vw - 44px)); padding: 11px 12px; }
.catalog-preview__popover-panel strong { color: var(--ui-text); font-size: 11px; }
.catalog-preview__popover-panel span { color: var(--ui-text-muted); font-size: 10px; line-height: 1.4; }

.catalog-preview__missing { display: grid; place-items: center; gap: 10px; min-height: 100%; color: var(--ui-danger); font-size: 12px; font-weight: 750; text-align: center; }
.catalog-preview__missing svg { width: 28px; color: var(--ui-danger); }

/* The directory preview is a glanceable specimen, not a second article demo. */
.catalog-preview > [class^="catalog-preview__"] { max-height: none; min-width: 0; box-sizing: border-box; gap: 6px; overflow: visible; }
.catalog-preview > [class^="catalog-preview__"] > header,
.catalog-preview > [class^="catalog-preview__"] > legend { line-height: 1.2; }
.catalog-preview > [class^="catalog-preview__"] > header small,
.catalog-preview > [class^="catalog-preview__"] > legend small,
.catalog-preview > [class^="catalog-preview__"] > p,
.catalog-preview > [class^="catalog-preview__"] > small { font-size: 9px; line-height: 1.3; }
.catalog-preview [class*="-layout"],
.catalog-preview [class*="-items"],
.catalog-preview [class*="-layers"],
.catalog-preview [class*="-grid"] { min-height: 0 !important; }
.catalog-preview :deep(.ui-button) { min-height: 28px; height: 28px; padding-block: 0; font-size: 10px; }
.catalog-preview :deep(.ui-input),
.catalog-preview :deep(.ui-select__trigger),
.catalog-preview :deep(.ui-autocomplete__input),
.catalog-preview :deep(.ui-textarea) { min-height: 30px; font-size: 10px; }
.catalog-preview__button-card,
.catalog-preview__html,
.catalog-preview__markdown,
.catalog-preview__css,
.catalog-preview__flex,
.catalog-preview__grid,
.catalog-preview__responsive,
.catalog-preview__box-model,
.catalog-preview__sidebar,
.catalog-preview__card-grid,
.catalog-preview__table,
.catalog-preview__list,
.catalog-preview__product-card,
.catalog-preview__tag,
.catalog-preview__badge,
.catalog-preview__avatar,
.catalog-preview__descriptions,
.catalog-preview__statistic,
.catalog-preview__link,
.catalog-preview__component,
.catalog-preview__state,
.catalog-preview__tabs { padding: 9px; border-radius: 10px; box-shadow: none; }

/* Direct controls are the subject; their wrapper must not become another card. */
.catalog-preview__button-card,
.catalog-preview__switch,
.catalog-preview__checkbox,
.catalog-preview__date-picker,
.catalog-preview__time-picker,
.catalog-preview__upload,
.catalog-preview__form { padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
.catalog-preview__switch { min-height: 0; }

/* Compact concept illustrations: one complete visual subject per directory card. */
.catalog-preview__illustration { width: 100%; height: 100%; min-width: 0; box-sizing: border-box; display: grid; align-content: center; gap: 8px; overflow: hidden; border: 0; border-radius: 0; background: transparent; padding: 0; color: var(--ui-text); }
.catalog-mini { font-size: 10px; line-height: 1.3; }
.catalog-mini strong, .catalog-mini b { font-weight: 800; }
.catalog-mini small { color: var(--ui-text-muted); font-size: 9px; }
.catalog-mini__browserbar { display: flex; align-items: center; gap: 4px; min-width: 0; color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini__browserbar i { width: 5px; height: 5px; border-radius: 50%; background: var(--ui-border-strong); }
.catalog-mini__browserbar span { min-width: 0; margin-inline: auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__browserbar small { color: var(--ui-success); font-size: 8px; }
.catalog-mini__frontend-board { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(60px, .8fr); gap: 8px; min-width: 0; }
.catalog-mini__frontend-page, .catalog-mini__frontend-panel { display: grid; gap: 4px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 8px; }
.catalog-mini__frontend-page small, .catalog-mini__frontend-panel span { color: var(--ui-action); font-size: 8px; font-weight: 800; }
.catalog-mini__frontend-page strong, .catalog-mini__frontend-panel b { overflow: hidden; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__frontend-page > span, .catalog-mini__frontend-panel em { color: var(--ui-text-muted); font-size: 8px; font-style: normal; }
.catalog-mini__frontend-panel { align-content: center; background: color-mix(in srgb, var(--ui-action-soft) 35%, var(--ui-surface-muted)); }
.catalog-mini__frontend-panel em.is-saved { color: var(--ui-success); font-weight: 800; }
.catalog-mini__line { height: 3px; border-radius: 999px; background: var(--ui-border-strong); opacity: .55; }
.catalog-mini__line.is-short { width: 62%; }
.catalog-mini__footer { display: flex; align-items: center; gap: 5px; min-width: 0; }
.catalog-mini__footer > span, .catalog-mini__footer :deep(.ui-button) { min-width: 0; overflow: hidden; border: 1px solid var(--ui-border); border-radius: 6px; background: var(--ui-surface-muted); padding: 4px 6px; color: var(--ui-text-muted); font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__footer :deep(.ui-button) { color: var(--ui-action); }
.catalog-mini__flow { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.2fr) auto minmax(0, 1fr); align-items: center; gap: 5px; min-width: 0; }
.catalog-mini__flow > b, .catalog-mini__transform { color: var(--ui-action); font-size: 14px; text-align: center; }
.catalog-mini__flow-node { display: grid; min-width: 0; gap: 3px; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 8px 6px; text-align: center; }
.catalog-mini__flow-node.is-source { border-color: color-mix(in srgb, var(--ui-action) 38%, var(--ui-border)); background: var(--ui-action-soft); }
.catalog-mini__flow-node small { color: var(--ui-action); font-size: 8px; }
.catalog-mini__flow-node strong, .catalog-mini__flow-node code { min-width: 0; overflow: hidden; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__caption { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__state-card { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface-muted); padding: 10px; }
.catalog-mini__state-card span { color: var(--ui-text-muted); font-size: 9px; }
.catalog-mini__state-card strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__state-track { display: flex; align-items: center; gap: 4px; min-width: 0; }
.catalog-mini__state-track > span, .catalog-mini__state-track :deep(.ui-button) { min-width: 0; overflow: hidden; border-radius: 5px; background: var(--ui-surface-muted); padding: 4px 5px; color: var(--ui-text-muted); font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__state-track :deep(.ui-button) { color: var(--ui-success); background: var(--ui-success-soft); }
.catalog-mini__code-tree, .catalog-mini__page, .catalog-mini__markdown-source, .catalog-mini__markdown-rendered, .catalog-mini__css-rule, .catalog-mini__css-result { display: grid; min-width: 0; gap: 4px; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 8px; }
.catalog-mini__code-tree { color: var(--ui-action); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 8px; }
.catalog-mini__code-tree strong { color: var(--ui-text); font-family: inherit; font-size: 9px; }
.catalog-mini__page { background: var(--ui-surface); }
.catalog-mini__page small, .catalog-mini__markdown-source small, .catalog-mini__markdown-rendered small, .catalog-mini__css-rule > span { color: var(--ui-action); font-size: 8px; font-weight: 800; }
.catalog-mini__page strong, .catalog-mini__markdown-rendered strong, .catalog-mini__css-result strong { overflow: hidden; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__page span, .catalog-mini__markdown-rendered span, .catalog-mini__css-rule b { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini__page :deep(.ui-link) { font-size: 8px; }
.catalog-mini--dom { grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); align-items: center; }
.catalog-mini__dom-source, .catalog-mini__dom-tree { display: grid; min-width: 0; gap: 4px; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 7px; }
.catalog-mini__dom-source small { color: var(--ui-action); font-size: 8px; font-weight: 800; }
.catalog-mini__dom-source strong, .catalog-mini__dom-source span, .catalog-mini__dom-tree span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__dom-source strong { font-size: 10px; }
.catalog-mini__dom-source span { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini__dom-tree { align-content: center; background: var(--ui-surface); color: var(--ui-action); font: 700 8px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; }
.catalog-mini__dom-tree.is-expanded { border-color: color-mix(in srgb, var(--ui-success) 48%, var(--ui-border)); }
.catalog-mini--dom > :deep(.ui-button) { grid-column: 1 / -1; justify-self: start; }
.catalog-mini--api { align-content: stretch; gap: 6px; }
.catalog-mini__api-route { display: flex; align-items: center; gap: 5px; min-width: 0; }
.catalog-mini__api-route > span { flex: 0 0 auto; border-radius: 5px; background: var(--ui-action-soft); padding: 4px 5px; color: var(--ui-action); font: 800 8px/1 ui-monospace, SFMono-Regular, Consolas, monospace; }
.catalog-mini__api-route code { min-width: 0; overflow: hidden; color: var(--ui-text); font: 700 8px/1.2 ui-monospace, SFMono-Regular, Consolas, monospace; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__api-route :deep(.ui-badge) { margin-left: auto; flex: 0 0 auto; }
.catalog-mini__api-flow { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch; gap: 5px; min-width: 0; }
.catalog-mini__api-request, .catalog-mini__api-response { display: grid; align-content: center; gap: 3px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 7px; }
.catalog-mini__api-response { background: var(--ui-surface); }
.catalog-mini__api-request small, .catalog-mini__api-response small { color: var(--ui-action); font-size: 8px; font-weight: 800; }
.catalog-mini__api-request strong, .catalog-mini__api-response strong { min-width: 0; overflow: hidden; color: var(--ui-text); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__api-request code, .catalog-mini__api-response span { min-width: 0; overflow: hidden; color: var(--ui-text-muted); font: 8px/1.3 ui-monospace, SFMono-Regular, Consolas, monospace; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__api-response span { font-family: inherit; }
.catalog-mini__api-response.is-success { border-color: color-mix(in srgb, var(--ui-success) 48%, var(--ui-border)); }
.catalog-mini__api-arrow { align-self: center; width: 14px; color: var(--ui-action); }
.catalog-mini__api-footer { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; }
.catalog-mini__api-footer > small { min-width: 0; overflow: hidden; color: var(--ui-text-muted); font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__api-footer :deep(.ui-button) { flex: 0 0 auto; }
.catalog-mini--core { align-content: stretch; gap: 6px; }
.catalog-mini__core-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 6px; min-width: 0; align-items: center; }
.catalog-mini__core-head > span { grid-column: 1 / -1; color: var(--ui-action); font-size: 8px; font-weight: 800; }
.catalog-mini__core-head > strong { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; }
.catalog-mini__core-head :deep(.ui-badge) { grid-column: 2; grid-row: 2; }
.catalog-mini__core-body { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: 6px; min-width: 0; }
.catalog-mini__core-subject, .catalog-mini__core-items { display: grid; align-content: center; gap: 3px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 7px; }
.catalog-mini__core-subject small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini__core-subject strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; }
.catalog-mini__core-subject span { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini__core-items { background: var(--ui-surface); }
.catalog-mini__core-items span { display: grid; grid-template-columns: minmax(0, .7fr) minmax(0, 1fr); gap: 4px; min-width: 0; }
.catalog-mini__core-items b, .catalog-mini__core-items small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__core-items b { color: var(--ui-action); font-size: 8px; }
.catalog-mini__core-items small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini__core-items.is-success { border-color: color-mix(in srgb, var(--ui-success) 48%, var(--ui-border)); }
.catalog-mini--core > :deep(.ui-button) { justify-self: start; }
.catalog-mini--contract { align-content: stretch; gap: 6px; min-width: 0; }
.catalog-contract__eyebrow { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; color: var(--ui-action); font-size: 8px; font-weight: 800; }
.catalog-contract__eyebrow > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini--contract > :deep(.ui-button) { justify-self: start; }
.catalog-mini--alert { align-content: stretch; gap: 6px; }
.catalog-alert__form-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; }
.catalog-alert__form-head > span { display: grid; gap: 2px; min-width: 0; }
.catalog-alert__form-head small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-alert__form-head strong { overflow: hidden; color: var(--ui-text); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-alert__fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; min-width: 0; }
.catalog-alert__fields > span { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 5px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface); padding: 6px; }
.catalog-alert__fields small { grid-column: 1 / -1; color: var(--ui-text-muted); font-size: 8px; }
.catalog-alert__fields b { min-width: 0; overflow: hidden; color: var(--ui-text); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-alert__fields i { align-self: center; width: 7px; height: 7px; border-radius: 50%; background: var(--ui-success); }
.catalog-alert__fields i.is-missing { background: var(--ui-warning); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-warning) 15%, transparent); }
.catalog-alert__notice { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 6px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface-muted); padding: 7px 8px; }
.catalog-mini--alert .catalog-alert__notice { border-color: color-mix(in srgb, var(--ui-warning) 35%, var(--ui-border)); background: color-mix(in srgb, var(--ui-warning) 7%, var(--ui-surface)); }
.catalog-alert__notice svg { width: 14px; color: var(--ui-text-muted); }
.catalog-mini--alert .catalog-alert__notice svg { color: var(--ui-warning); }
.catalog-alert__notice span { display: grid; gap: 2px; min-width: 0; }
.catalog-alert__notice strong, .catalog-alert__notice small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-alert__notice strong { color: var(--ui-text); font-size: 9px; }
.catalog-alert__notice small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini--alert.is-processing .catalog-alert__notice { border-color: color-mix(in srgb, var(--ui-action) 42%, var(--ui-border)); background: var(--ui-action-soft); }
.catalog-mini--alert.is-processing .catalog-alert__notice svg { color: var(--ui-action); }
.catalog-mini--alert.is-success .catalog-alert__notice { border-color: color-mix(in srgb, var(--ui-warning) 55%, var(--ui-border)); background: color-mix(in srgb, var(--ui-warning) 10%, var(--ui-surface)); }
.catalog-mini--alert.is-success .catalog-alert__notice svg { color: var(--ui-warning); }
.catalog-mini--alert.is-success .catalog-alert__notice small { color: var(--ui-text); }
.catalog-flow__rail { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.2fr) auto minmax(0, 1fr); align-items: stretch; gap: 4px; min-width: 0; }
.catalog-flow__rail > b { align-self: center; color: var(--ui-action); font-size: 13px; }
.catalog-flow__node { display: grid; align-content: center; gap: 3px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 6px; }
.catalog-flow__node.is-state { border-color: color-mix(in srgb, var(--ui-action) 45%, var(--ui-border)); background: var(--ui-action-soft); }
.catalog-flow__node.is-result { border-color: color-mix(in srgb, var(--ui-success) 42%, var(--ui-border)); }
.catalog-flow__node small, .catalog-flow__node strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-flow__node small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-flow__node strong { font-size: 9px; }
.catalog-data__canvas { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 4px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 7px; color: var(--ui-action); }
.catalog-data__canvas > div { display: grid; gap: 2px; min-width: 0; }
.catalog-data__canvas span { display: grid; grid-template-columns: minmax(0, .7fr) auto minmax(0, 1fr); gap: 3px; min-width: 0; }
.catalog-data__canvas b, .catalog-data__canvas small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-data__canvas b, .catalog-data__canvas em { color: var(--ui-action); font-size: 8px; font-style: normal; }
.catalog-data__canvas small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-data__result { display: flex; align-items: center; justify-content: space-between; gap: 5px; min-width: 0; }
.catalog-data__result strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9px; }
.catalog-state__track { display: grid; grid-template-columns: minmax(0, 1fr) 22px minmax(0, 1fr); align-items: center; gap: 5px; min-width: 0; }
.catalog-state__track > span { display: grid; gap: 3px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 6px; }
.catalog-state__track > span.is-after { border-color: color-mix(in srgb, var(--ui-success) 42%, var(--ui-border)); }
.catalog-state__track small, .catalog-state__track strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-state__track small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-state__track strong { font-size: 9px; }
.catalog-state__track > i { position: relative; display: block; height: 2px; background: var(--ui-border-strong); }
.catalog-state__track > i::after { position: absolute; inset-block-start: 50%; inset-inline-start: 0; width: 7px; height: 7px; transform: translateY(-50%); border-radius: 50%; background: var(--ui-action); content: ''; }
.catalog-state__track > i.is-processing::after { inset-inline-start: 50%; }
.catalog-state__track > i.is-success { background: var(--ui-success); }
.catalog-state__track > i.is-success::after { inset-inline-start: auto; inset-inline-end: 0; background: var(--ui-success); }
.catalog-mini--state-contract p, .catalog-mini--motion p, .catalog-mini--token p { overflow: hidden; margin: 0; color: var(--ui-text-muted); font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini--overlay { position: relative; isolation: isolate; min-height: 0; }
.catalog-overlay__backdrop { position: absolute; inset: 0 0 23px; border-radius: 8px; background: color-mix(in srgb, var(--ui-action-soft) 62%, var(--ui-surface-muted)); }
.catalog-overlay__anchor { position: absolute; inset-block-start: 10px; inset-inline-start: 10px; display: grid; gap: 2px; border: 1px solid var(--ui-border); border-radius: 6px; background: var(--ui-surface); padding: 5px 7px; }
.catalog-overlay__anchor span, .catalog-overlay__anchor small { overflow: hidden; max-width: 92px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-overlay__anchor small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-overlay__panel { position: absolute; inset-block-start: 20px; inset-inline-end: 10px; display: grid; gap: 4px; width: min(62%, 145px); border: 1px solid color-mix(in srgb, var(--ui-action) 35%, var(--ui-border)); border-radius: 8px; background: var(--ui-surface); padding: 7px; box-shadow: var(--ui-shadow-sm); }
.catalog-overlay__panel header { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.catalog-overlay__panel strong, .catalog-overlay__panel p, .catalog-overlay__panel small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-overlay__panel p { margin: 0; color: var(--ui-text-muted); font-size: 8px; }
.catalog-overlay__panel > small { color: var(--ui-success); font-size: 8px; }
.catalog-mini--overlay > :deep(.ui-button) { position: absolute; inset-block-end: 0; inset-inline-start: 0; z-index: 3; }
.catalog-navigation__path { display: flex; align-items: center; gap: 4px; min-width: 0; overflow: hidden; }
.catalog-navigation__path span { display: inline-flex; align-items: center; gap: 3px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 6px; background: var(--ui-surface-muted); padding: 5px 6px; color: var(--ui-text-muted); font-size: 8px; }
.catalog-navigation__path span.is-active { border-color: color-mix(in srgb, var(--ui-success) 44%, var(--ui-border)); color: var(--ui-success); }
.catalog-navigation__path b { color: var(--ui-action); }
.catalog-navigation__path span:not(:last-child)::after { color: var(--ui-action); content: '›'; }
.catalog-navigation__detail { display: grid; gap: 2px; min-width: 0; border-inline-start: 2px solid var(--ui-action); padding-inline-start: 7px; }
.catalog-navigation__detail strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; }
.catalog-navigation__detail small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-layout__chrome { display: grid; grid-template-columns: auto auto auto minmax(0, 1fr); align-items: center; gap: 4px; min-width: 0; border-bottom: 1px solid var(--ui-border); padding-block-end: 5px; }
.catalog-layout__chrome > span { width: 5px; height: 5px; border-radius: 50%; background: var(--ui-border-strong); }
.catalog-layout__chrome strong { overflow: hidden; color: var(--ui-action); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-layout__zones { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; min-width: 0; }
.catalog-layout__zones span { display: grid; gap: 3px; min-width: 0; min-height: 34px; border: 1px solid var(--ui-border); border-radius: 6px; background: var(--ui-surface-muted); padding: 5px; }
.catalog-layout__zones b, .catalog-layout__zones small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-layout__zones b { font-size: 8px; }
.catalog-layout__zones small { color: var(--ui-text-muted); font-size: 7px; }
.catalog-layout__result { display: flex; align-items: center; justify-content: space-between; gap: 5px; min-width: 0; }
.catalog-layout__result strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9px; }
.catalog-layout__result small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-footer-preview { display: grid; align-content: end; min-height: 118px; overflow: hidden; border-radius: 10px; background: var(--ui-surface-muted); }
.catalog-footer-preview__body { display: grid; gap: 6px; padding: 14px 16px 10px; }
.catalog-footer-preview__body i { width: 72%; height: 5px; border-radius: 999px; background: var(--ui-border); }
.catalog-footer-preview__body i:last-child { width: 45%; }
.catalog-footer-preview footer { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; border-top: 1px solid var(--ui-border); background: var(--ui-surface); padding: 12px 14px; }
.catalog-footer-preview footer strong { color: var(--ui-text); font-size: 10px; }
.catalog-footer-preview footer nav { display: flex; justify-content: center; gap: 8px; color: var(--ui-text-muted); font-size: 8px; }
.catalog-footer-preview footer small { color: var(--ui-action); font-size: 8px; white-space: nowrap; }
.catalog-motion__stage { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; min-width: 0; }
.catalog-motion__stage span { position: relative; display: grid; justify-items: center; gap: 3px; min-width: 0; padding-block-end: 5px; }
.catalog-motion__stage span::after { position: absolute; inset-block-end: 0; inset-inline: 0; height: 2px; background: var(--ui-border); content: ''; }
.catalog-motion__stage span.is-active::after { background: var(--ui-action); }
.catalog-motion__stage i { width: 14px; height: 14px; transform: scale(.72); border: 2px solid var(--ui-border-strong); border-radius: 50%; background: var(--ui-surface); }
.catalog-motion__stage span.is-active i { transform: scale(1); border-color: var(--ui-action); background: var(--ui-action-soft); }
.catalog-motion__stage small, .catalog-motion__stage b { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-motion__stage small { color: var(--ui-text-muted); font-size: 8px; }
.catalog-motion__stage b { font-size: 8px; }
.catalog-token__sample { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 6px; min-width: 0; }
.catalog-token__swatch { width: 28px; height: 28px; border-radius: 8px; background: linear-gradient(135deg, var(--ui-action), var(--ui-success)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ui-surface) 50%, transparent); }
.catalog-token__sample strong, .catalog-token__sample small { grid-column: 2; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-token__sample strong { grid-row: 1; font-size: 10px; }
.catalog-token__sample small { grid-row: 2; color: var(--ui-text-muted); font-size: 8px; }
.catalog-token__values { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; min-width: 0; }
.catalog-token__values span { display: grid; gap: 2px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 6px; padding: 4px; }
.catalog-token__values b, .catalog-token__values small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-token__values b { color: var(--ui-action); font-size: 8px; }
.catalog-token__values small { color: var(--ui-text-muted); font-size: 7px; }
.catalog-mini--missing { place-items: center; align-content: center; gap: 5px; border: 1px dashed color-mix(in srgb, var(--ui-danger) 45%, var(--ui-border)); border-radius: 8px; padding: 10px; text-align: center; }
.catalog-mini--missing svg { width: 20px; color: var(--ui-danger); }
.catalog-mini--missing strong { color: var(--ui-danger); font-size: 10px; }
.catalog-mini--missing small { max-width: 90%; font-size: 8px; }
.catalog-mini--html, .catalog-mini--markdown, .catalog-mini--css { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; }
.catalog-mini--html .catalog-mini__code-tree, .catalog-mini--markdown .catalog-mini__markdown-source, .catalog-mini--css .catalog-mini__css-rule { grid-column: 1; }
.catalog-mini--html .catalog-mini__page, .catalog-mini--markdown .catalog-mini__markdown-rendered, .catalog-mini--css .catalog-mini__css-result { grid-column: 3; }
.catalog-mini--html .catalog-mini__hidden-action, .catalog-mini--markdown .catalog-mini__hidden-action, .catalog-mini--css .catalog-mini__hidden-action { grid-column: 1 / -1; justify-self: center; }
.catalog-mini__markdown-source span, .catalog-mini__markdown-source code { color: var(--ui-text-muted); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 8px; }
.catalog-mini__markdown-source span, .catalog-mini__markdown-source code, .catalog-mini__markdown-rendered span, .catalog-mini__markdown-rendered code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__markdown-rendered code { border-radius: 4px; background: var(--ui-surface-muted); padding: 3px 4px; color: var(--ui-text-muted); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 8px; }
.catalog-mini__css-result span { width: 88%; height: 3px; border-radius: 999px; background: color-mix(in srgb, var(--ui-action) 60%, var(--ui-border)); }
.catalog-mini__css-result span.is-short { width: 55%; }
.catalog-mini--layout { align-content: stretch; overflow: visible; }
.catalog-mini__layout-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.catalog-mini__layout-head strong { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__layout-items { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; min-width: 0; min-height: 0; align-items: stretch; }
.catalog-mini--layout.is-flex .catalog-mini__layout-items { display: flex; flex-direction: column; }
.catalog-mini--layout.is-flex .catalog-mini__layout-items.is-arranged { flex-direction: row; }
.catalog-mini--layout.is-flex .catalog-mini__layout-items span { flex: 1 1 0; }
.catalog-mini--layout.is-grid .catalog-mini__layout-items { grid-template-columns: 1fr; grid-template-rows: repeat(2, minmax(0, 1fr)); }
.catalog-mini--layout.is-grid .catalog-mini__layout-items.is-arranged { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); }
.catalog-mini--layout.is-grid .catalog-mini__layout-items.is-arranged span:first-child { grid-column: 1; grid-row: 1; }
.catalog-mini--layout.is-grid .catalog-mini__layout-items.is-arranged span:nth-child(2) { grid-column: 2; grid-row: 2; }
.catalog-mini--layout.is-responsive .catalog-mini__layout-items.is-desktop { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.catalog-mini--layout.is-responsive .catalog-mini__layout-items.is-adapted { grid-template-columns: 1fr; }
.catalog-mini--layout.is-card-grid .catalog-mini__layout-items { grid-template-columns: 1fr; grid-template-rows: repeat(2, minmax(0, 1fr)); }
.catalog-mini--layout.is-card-grid .catalog-mini__layout-items.is-arranged { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 1fr; }
.catalog-mini--responsive .catalog-mini__layout-items { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.catalog-mini__layout-items span { display: grid; min-width: 0; min-height: 0; align-content: center; gap: 3px; border: 1px solid var(--ui-border); border-radius: 6px; background: var(--ui-surface-muted); padding: 7px 8px; }
.catalog-mini__layout-items b, .catalog-mini__layout-items small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__layout-items b { color: var(--ui-action); font-size: 10px; line-height: 1.15; }
.catalog-mini__layout-items small { color: var(--ui-text); font-size: 10px; line-height: 1.15; }
.catalog-mini__layout-items.is-processing span { border-color: var(--ui-action); background: var(--ui-action-soft); }
.catalog-mini--box-model { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
.catalog-mini--box-model.is-processing .catalog-mini__box-layer { border-color: var(--ui-action); }
.catalog-mini--box-model.is-expanded .catalog-mini__box-layer { padding: 9px; }
.catalog-mini__box-layer { display: grid; place-items: center; border: 1px solid color-mix(in srgb, var(--ui-action) 32%, var(--ui-border)); border-radius: 7px; background: color-mix(in srgb, var(--ui-action-soft) 65%, var(--ui-surface)); padding: 7px; color: var(--ui-action); font-size: 8px; }
.catalog-mini__box-layer.is-border { border-color: color-mix(in srgb, var(--ui-warning) 55%, var(--ui-border)); background: color-mix(in srgb, var(--ui-warning-soft) 45%, var(--ui-surface)); padding: 6px; color: var(--ui-warning); }
.catalog-mini__box-layer.is-padding { border-color: color-mix(in srgb, var(--ui-success) 50%, var(--ui-border)); background: color-mix(in srgb, var(--ui-success-soft) 45%, var(--ui-surface)); padding: 6px; color: var(--ui-success); }
.catalog-mini__box-content { display: grid; place-items: center; min-height: 28px; border-radius: 5px; background: var(--ui-surface); padding: 4px 8px; color: var(--ui-text); font-size: 8px; }
.catalog-mini--sidebar { grid-template-columns: 86px minmax(0, 1fr); align-items: stretch; }
.catalog-mini--sidebar.is-hidden { grid-template-columns: 1fr; }
.catalog-mini--sidebar aside, .catalog-mini--sidebar article { display: grid; min-width: 0; gap: 4px; border: 1px solid var(--ui-border); border-radius: 7px; background: var(--ui-surface-muted); padding: 8px; }
.catalog-mini--sidebar aside strong, .catalog-mini--sidebar article small { color: var(--ui-action); font-size: 8px; }
.catalog-mini--sidebar aside span, .catalog-mini--sidebar article span { overflow: hidden; color: var(--ui-text-muted); font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini--sidebar aside span.is-active { border-radius: 4px; background: var(--ui-action-soft); color: var(--ui-action); font-weight: 800; }
.catalog-mini--sidebar article strong { overflow: hidden; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini--sidebar > :deep(.ui-button) { grid-column: 1 / -1; justify-self: start; }
.catalog-mini--data { align-content: center; gap: 4px; }
.catalog-mini__data-head, .catalog-mini__data-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; min-width: 0; }
.catalog-mini__data-head span, .catalog-mini__data-row span { min-width: 0; overflow: hidden; border-bottom: 1px solid var(--ui-border); padding: 3px 4px; color: var(--ui-text-muted); font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__data-head span { color: var(--ui-action); font-weight: 800; }
.catalog-mini__data-row span { color: var(--ui-text); }
.catalog-mini__list-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 6px; min-width: 0; border-bottom: 1px solid var(--ui-border); padding: 4px 2px; }
.catalog-mini__list-row b { color: var(--ui-action); font-size: 8px; }
.catalog-mini__list-row span { min-width: 0; overflow: hidden; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__list-row small { overflow: hidden; font-size: 8px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini--product-card { grid-template-columns: minmax(0, 1fr); grid-template-rows: 52px auto; align-content: center; gap: 7px; }
.catalog-mini__product-media { display: grid; min-height: 0; height: 52px; place-items: center; border-radius: 7px; background: linear-gradient(145deg, var(--ui-action-soft), var(--ui-surface-muted)); color: var(--ui-action); }
.catalog-mini__product-media span { font-size: 9px; }
.catalog-mini__product-copy { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; min-width: 0; gap: 2px 8px; }
.catalog-mini__product-copy > strong { min-width: 0; overflow: hidden; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__product-copy small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__product-copy b { grid-column: 2; grid-row: 1 / span 2; align-self: center; color: var(--ui-action); font-size: 11px; }
.catalog-mini__product-copy :deep(.ui-button) { grid-column: 1 / -1; justify-self: start; }
.catalog-mini--tag { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
.catalog-mini__tag-copy { display: grid; min-width: 0; gap: 4px; }
.catalog-mini__tag-copy small { color: var(--ui-action); }
.catalog-mini__tag-copy strong, .catalog-mini__tag-copy span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__tag-list { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px; max-width: 120px; }
.catalog-mini--tag > :deep(.ui-button) { grid-column: 1 / -1; justify-self: start; }
.catalog-mini--identity { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; }
.catalog-mini--identity.is-badge { gap: 8px; }
.catalog-mini__badge-anchor { position: relative; display: grid; width: 24px; height: 24px; place-items: center; color: var(--ui-action); }
.catalog-mini__badge-anchor :deep(.ui-badge) { position: absolute; top: -5px; right: -8px; justify-self: auto; min-width: 16px; min-height: 16px; padding: 0 4px; border-radius: 999px; font-size: 8px; line-height: 16px; }
.catalog-mini--identity.is-badge > :deep(.ui-button) { justify-self: end; }
.catalog-mini__identity-copy { display: grid; min-width: 0; gap: 3px; }
.catalog-mini__identity-copy strong, .catalog-mini__identity-copy span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__identity-copy small { color: var(--ui-action); }
.catalog-mini--statistic { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; align-items: center; gap: 6px; }
.catalog-mini__statistic-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
.catalog-mini__statistic-head small { color: var(--ui-text-muted); }
.catalog-mini__statistic-head span { color: var(--ui-success); font-size: 9px; font-weight: 800; white-space: nowrap; }
.catalog-mini__statistic-value { display: flex; align-items: baseline; gap: 4px; color: var(--ui-text); font-size: 27px; letter-spacing: -.04em; line-height: 1; }
.catalog-mini__statistic-value em { color: var(--ui-text-muted); font-size: 9px; font-style: normal; letter-spacing: 0; }
.catalog-mini--statistic > :deep(.ui-button) { justify-self: start; }
.catalog-mini--tabs { align-content: center; }
.catalog-mini__tabs-list { display: flex; gap: 4px; min-width: 0; overflow-x: auto; border-bottom: 1px solid var(--ui-border); }
.catalog-mini__tabs-list :deep(.ui-button) { border-bottom: 2px solid transparent; border-radius: 0; color: var(--ui-text-muted); }
.catalog-mini__tabs-list :deep(.ui-button.is-active) { border-bottom-color: var(--ui-action); color: var(--ui-action); font-weight: 800; }
.catalog-mini__tabs-panel { display: grid; gap: 4px; min-width: 0; border-radius: 7px; background: var(--ui-surface-muted); padding: 8px; }
.catalog-mini__tabs-panel strong, .catalog-mini__tabs-panel span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.catalog-mini__tabs-panel strong { font-size: 10px; }
.catalog-mini__tabs-panel span { color: var(--ui-text-muted); font-size: 8px; }
.catalog-mini--tabs > :deep(.ui-button:last-child) { justify-self: start; }
.catalog-mini :deep(.ui-button) { min-height: 24px; height: 24px; padding: 0 7px; font-size: 9px; }

/* Keep the three narrow concept scenes readable at the reference width. */
.catalog-mini--frontend { gap: 6px; }
.catalog-mini--frontend .catalog-mini__frontend-board { gap: 6px; }
.catalog-mini--frontend .catalog-mini__frontend-page, .catalog-mini--frontend .catalog-mini__frontend-panel { gap: 3px; padding: 6px; }
.catalog-mini--frontend .catalog-mini__footer { gap: 3px; }
.catalog-mini--html, .catalog-mini--markdown { gap: 3px; }
.catalog-mini--html .catalog-mini__code-tree, .catalog-mini--html .catalog-mini__page, .catalog-mini--markdown .catalog-mini__markdown-source, .catalog-mini--markdown .catalog-mini__markdown-rendered { gap: 3px; padding: 5px; }
.catalog-mini--html .catalog-mini__hidden-action, .catalog-mini--markdown .catalog-mini__hidden-action { min-height: 20px; height: 20px; padding-inline: 5px; }

@media (max-width: 420px) {
  .catalog-preview { height: 162px; min-height: 162px; padding: 10px; }
  .catalog-preview__upload { width: 100%; max-width: 100%; overflow: hidden; }
  .catalog-preview__browser > div { grid-template-columns: auto 1fr; }
  .catalog-preview__browser :deep(.ui-button) { grid-column: 1 / -1; width: 100%; }
  .catalog-preview__component-list { grid-template-columns: 1fr; }
  .catalog-preview__state-card { grid-template-columns: minmax(0, 1fr); }
  .catalog-preview__state-action { grid-row: auto; width: 100%; }
  .catalog-preview__flex > header { flex-direction: column; }
  .catalog-preview__flex > header small { text-align: left; }
  .catalog-preview__flex-items.is-arranged .catalog-preview__flex-item { flex-basis: 105px; }
  .catalog-preview__grid > header { flex-direction: column; }
  .catalog-preview__grid > header small { text-align: left; }
  .catalog-preview__responsive > header { flex-direction: column; }
  .catalog-preview__responsive > header small { text-align: left; }
  .catalog-preview__box-model > header { flex-direction: column; }
  .catalog-preview__box-model > header small { text-align: left; }
  .catalog-preview__sidebar > header { flex-direction: column; }
  .catalog-preview__sidebar > header small { text-align: left; }
  .catalog-preview__card-grid > header { flex-direction: column; }
  .catalog-preview__card-grid > header small { text-align: left; }
  .catalog-preview__table > header { flex-direction: column; }
  .catalog-preview__table > header small { text-align: left; }
  .catalog-preview__list > header { flex-direction: column; }
  .catalog-preview__list > header small { text-align: left; }
  .catalog-preview__product-card > header { flex-direction: column; }
  .catalog-preview__product-card > header small { text-align: left; }
  .catalog-preview__tag > header { flex-direction: row; }
  .catalog-preview__tag > header small { text-align: right; }
  .catalog-preview__badge > header { flex-direction: column; }
  .catalog-preview__badge > header small { text-align: left; }
  .catalog-preview__avatar > header { flex-direction: column; }
  .catalog-preview__avatar > header small { text-align: left; }
  .catalog-preview__descriptions > header { flex-direction: column; }
  .catalog-preview__descriptions > header small { text-align: left; }
  .catalog-preview__statistic > header { flex-direction: column; }
  .catalog-preview__statistic > header small { text-align: left; }
}
@media (max-width: 360px) { .catalog-preview__grid-items.is-processing, .catalog-preview__grid-items.is-arranged { grid-template-columns: 1fr; } .catalog-preview__responsive-items, .catalog-preview__responsive-items.is-processing, .catalog-preview__responsive-items.is-adapted { grid-template-columns: 1fr; } .catalog-preview__sidebar-layout.is-processing, .catalog-preview__sidebar-layout.is-visible, .catalog-preview__card-grid-layout.is-processing, .catalog-preview__card-grid-layout.is-grid { grid-template-columns: 1fr; } .catalog-preview__list-item { grid-template-columns: auto minmax(0, 1fr); } .catalog-preview__list-action { grid-column: 2; justify-self: start; } .catalog-preview__product-card-layout, .catalog-preview__product-card-layout.is-card { grid-template-columns: 1fr; } .catalog-preview__product-card-entry { justify-self: start; } .catalog-preview__tag-layout, .catalog-preview__tag-layout.is-tagged, .catalog-preview__badge-layout, .catalog-preview__avatar-layout, .catalog-preview__statistic-layout { grid-template-columns: 1fr; } .catalog-preview__tag-list { max-width: none; justify-content: flex-start; } }
@media (prefers-reduced-motion: reduce) { .catalog-preview__flex-items, .catalog-preview__flex-item, .catalog-preview__grid-items, .catalog-preview__grid-item, .catalog-preview__responsive-items, .catalog-preview__responsive-item, .catalog-preview__box-model-layers, .catalog-preview__box-model-layer, .catalog-preview__sidebar-layout, .catalog-preview__card-grid-layout, .catalog-preview__card-grid-card, .catalog-preview__table-layout, .catalog-preview__table-row, .catalog-preview__list-layout, .catalog-preview__list-item, .catalog-preview__product-card-layout, .catalog-preview__tag-layout, .catalog-preview__badge-layout, .catalog-preview__avatar-layout, .catalog-preview__descriptions-layout, .catalog-preview__statistic-layout { transition: none; } }
</style>
