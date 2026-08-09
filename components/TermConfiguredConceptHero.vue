<template>
  <div ref="rootRef" class="concept-hero" :class="`is-${sceneType}`" :data-phase="phase">
    <template v-if="isSupportedScene">
      <section v-if="sceneType === 'alert-banner'" class="hero-scene hero-alert" aria-label="表单提交前警告示意">
        <header class="hero-scene__header">
          <div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div>
          <UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge>
        </header>
        <form class="hero-alert__form" @submit.prevent="advance()">
          <div class="hero-alert__fields">
            <UiInput model-value="阿宁" label="联系人" readonly aria-label="联系人" />
            <UiInput model-value="" label="联系电话" placeholder="尚未填写" readonly invalid aria-label="联系电话" />
          </div>
          <UiAlert
            tone="warning"
            :title="phase === 'processing' ? '正在检查必填项' : phase === 'success' ? '还缺少 1 项信息' : '请先补齐必填项'"
            :message="phase === 'processing' ? '保留表单内容，检查结果尚未确定。' : phase === 'success' ? '联系电话为空，填写后才能提交预订。' : '联系电话是提交预订前必须填写的字段。'"
          >
            <template #icon><span>{{ phase === 'processing' ? '…' : '!' }}</span></template>
            <template #action><UiButton type="submit" size="sm" variant="text" :loading="phase === 'processing'" :disabled="phase !== 'idle'">{{ actionLabel }}</UiButton></template>
          </UiAlert>
        </form>
        <p class="hero-scene__result">{{ resultText }}</p>
      </section>
      <section v-else-if="sceneType === 'state-card'" class="hero-scene hero-state" aria-label="状态变化示意">
        <header class="hero-scene__header">
          <div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div>
          <UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge>
        </header>
        <article class="hero-state__article">
          <div class="hero-state__article-head"><span>阅读页</span><strong>一篇值得收藏的文章</strong></div>
          <p>{{ config.description }}</p>
          <div class="hero-state__action-row">
            <UiBadge :tone="phase === 'success' ? 'success' : 'neutral'" variant="soft">{{ statusValue }}</UiBadge>
            <UiButton size="sm" :loading="phase === 'processing'" :disabled="phase === 'processing'" :variant="phase === 'success' ? 'success' : 'primary'" @click="advance()">
              <template #icon v-if="phase !== 'processing'"><component :is="configuredDemoIcon(phase === 'success' ? 'check' : 'bookmark')" :size="15" aria-hidden="true" /></template>
              {{ actionLabel }}
            </UiButton>
          </div>
        </article>
        <div class="hero-state__memory"><span>页面记住的事实</span><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
      </section>

      <section v-else-if="sceneType === 'tabs-panels'" class="hero-scene hero-tabs" aria-label="课程详情标签页示意">
        <header class="hero-scene__header">
          <div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div>
          <UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge>
        </header>
        <div class="hero-tabs__board" :class="`is-${phase}`">
          <UiTabs
            :items="heroTabs"
            :model-value="heroTabsValue"
            aria-label="课程详情标签页"
            :disabled="phase !== 'idle'"
            @update:model-value="selectHeroTab"
          />
          <div class="hero-tabs__status">
            <strong>{{ statusValue }}</strong>
            <small>{{ resultText }}</small>
          </div>
        </div>
      </section>

      <section v-else-if="sceneType === 'footer-layout'" class="hero-scene hero-footer" aria-label="长页面滚动到页脚示意">
        <div class="hero-footer__viewport" :class="`is-${phase}`">
          <div class="hero-footer__page">
            <main class="hero-footer__content" aria-hidden="true">
              <span>城市漫游指南</span>
              <strong>把周末留给一条慢慢走的路线</strong>
              <i></i><i></i><i></i>
            </main>
            <footer class="hero-footer__band">
              <div class="hero-footer__brand"><strong>城市漫游</strong><small>发现值得停留的街区与路线</small></div>
              <nav class="hero-footer__links" aria-label="页脚补充导航"><UiLink href="#footer-about">关于我们</UiLink><UiLink href="#footer-help">使用帮助</UiLink><UiLink href="#footer-privacy">隐私说明</UiLink></nav>
              <div class="hero-footer__legal"><small>公开、免费地分享城市灵感</small><UiLink href="#footer-top">返回顶部 ↑</UiLink></div>
            </footer>
          </div>
        </div>
      </section>

      <section v-else-if="sceneType === 'html-structure'" class="hero-scene hero-html" aria-label="HTML 结构到页面示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-html__grid">
          <div class="hero-code-panel">
            <div v-for="line in htmlLines" :key="line.tag" class="hero-code-line" :class="{ 'is-active': phase !== 'idle' }"><code>{{ line.tag }}</code><span>{{ line.label }}</span></div>
          </div>
          <article class="hero-html__page">
            <span>旅行主页</span><h3>周末去哪里？</h3><p>标题、段落和链接各有自己的语义。</p>
            <UiLink href="#html-hero-destination" variant="inline">查看旅行计划<template #trailing><component :is="configuredDemoIcon('arrow-right')" :size="15" aria-hidden="true" /></template></UiLink>
          </article>
        </div>
        <p class="hero-scene__result">{{ resultText }}</p>
      </section>

      <section v-else-if="sceneType === 'dom-structure'" class="hero-scene hero-dom" aria-label="DOM 页面对象树示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-dom__board">
          <div class="hero-dom__source" :class="`is-${phase}`"><span>页面内容</span><strong>周末旅行</strong><small>行程卡片 · 展开详情</small></div>
          <div class="hero-dom__tree" :class="`is-${phase}`" aria-label="页面 DOM 父子节点关系">
            <div data-dom-node="root" class="hero-dom__node is-root"><code>&lt;main&gt;</code><span>页面主体</span>
              <div v-if="phase !== 'idle'" data-dom-node="article" class="hero-dom__node is-child"><code>&lt;article&gt;</code><span>行程卡片</span>
                <div data-dom-node="title" class="hero-dom__node is-leaf"><code>&lt;h2&gt;</code><span>周末旅行</span></div>
                <div data-dom-node="action" class="hero-dom__node is-leaf"><code>&lt;button&gt;</code><span>展开详情</span></div>
              </div>
            </div>
          </div>
          <div class="hero-dom__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
          <UiButton class="hero-dom__action" size="sm" :loading="phase === 'processing'" :disabled="phase === 'processing'" @click="advance()">{{ actionLabel }}</UiButton>
        </div>
      </section>

      <section v-else-if="sceneType === 'markdown-preview'" class="hero-scene hero-markdown" aria-label="Markdown 渲染示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-markdown__grid">
          <pre class="hero-markdown__source"><code># 周末旅行

- 选择目的地
- 查看行程

[打开详情](#markdown-hero-destination)</code></pre>
          <article class="hero-markdown__paper"><span>README 预览</span><h3>周末旅行</h3><ul><li>选择目的地</li><li>查看行程</li></ul><UiLink href="#markdown-hero-destination" variant="inline">打开详情<template #trailing><component :is="configuredDemoIcon('arrow-right')" :size="15" aria-hidden="true" /></template></UiLink></article>
        </div>
        <p class="hero-scene__result">{{ resultText }}</p>
      </section>

      <section v-else-if="sceneType === 'css-rule'" class="hero-scene hero-css" aria-label="CSS 规则示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-css__grid">
          <div class="hero-css__rule"><code>.signup-button</code><span>{ padding: 12px 20px; }</span><span>{ border-radius: 9px; }</span><span>{ background: action; }</span></div>
          <article class="hero-css__result"><span>命中的元素</span><h3>注册卡片</h3><UiButton variant="primary" @click="advance()">注册账号</UiButton><small>{{ phase === 'success' ? '声明已经应用到按钮。' : '规则匹配后，元素外观发生变化。' }}</small></article>
        </div>
        <p class="hero-scene__result">{{ resultText }}</p>
      </section>

      <section v-else-if="sceneType === 'flex-layout'" class="hero-scene hero-flex" aria-label="Flex 订单摘要布局示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-flex__board">
          <div class="hero-flex__rules" aria-label="当前布局规则">
            <span>容器</span><b>方向：{{ phase === 'success' ? '横向' : '纵向' }}</b><b>间距：12px</b><b>对齐：顶部</b>
          </div>
          <div class="hero-flex__items" :class="`is-${phase}`">
            <article v-for="item in flexItems" :key="item.key" class="hero-flex__item">
              <span>{{ item.label }}</span><strong>{{ item.value }}</strong><small>{{ item.detail }}</small>
            </article>
          </div>
          <div class="hero-flex__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'grid-layout'" class="hero-scene hero-grid" aria-label="Grid 课程总览布局示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-grid__board">
          <div class="hero-grid__rules" aria-label="当前网格规则">
            <span>容器</span><b>列：{{ phase === 'success' ? '2' : '1' }}</b><b>行：自动</b><b>间距：12px</b>
          </div>
          <div class="hero-grid__items" :class="`is-${phase}`">
            <article v-for="item in gridItems" :key="item.key" class="hero-grid__item">
              <span>{{ item.label }}</span><strong>{{ item.value }}</strong><small>{{ item.detail }}</small>
            </article>
          </div>
          <div class="hero-grid__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'responsive-layout'" class="hero-scene hero-responsive" aria-label="响应式活动列表布局示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-responsive__board">
          <div class="hero-responsive__rules" aria-label="当前响应式规则">
            <span>容器</span><b>桌面：3 列</b><b>窄屏：1 列</b><b>内容顺序：不变</b>
          </div>
          <div class="hero-responsive__items" :class="`is-${phase}`">
            <article v-for="item in responsiveItems" :key="item.key" class="hero-responsive__item">
              <span>{{ item.label }}</span><strong>{{ item.title }}</strong><small>{{ item.detail }}</small>
              <span class="hero-responsive__action">查看活动</span>
            </article>
          </div>
          <div class="hero-responsive__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'box-model-layout'" class="hero-scene hero-box-model" aria-label="盒模型空间层示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-box-model__board">
          <div class="hero-box-model__rules" aria-label="当前盒模型规则">
            <span>从内到外</span><b>content</b><b>padding</b><b>border</b><b>margin</b>
          </div>
          <div class="hero-box-model__diagram" :class="`is-${phase}`">
            <div class="hero-box-model__margin">
              <span class="hero-box-model__layer-label">margin · 外边距</span>
              <div class="hero-box-model__border">
                <span class="hero-box-model__layer-label">border · 边框</span>
                <div class="hero-box-model__padding">
                  <span class="hero-box-model__layer-label">padding · 内边距</span>
                  <article class="hero-box-model__content">
                    <span>content · 内容区</span><strong>收件人：阿宁</strong><small>顺丰 · 今日 18:30 前送达</small>
                  </article>
                </div>
              </div>
            </div>
          </div>
          <div class="hero-box-model__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'sidebar-layout'" class="hero-scene hero-sidebar" aria-label="侧边栏阅读页示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-sidebar__board">
          <div class="hero-sidebar__rules" aria-label="当前页面骨架规则">
            <span>阅读页</span><b>辅助区域：目录</b><b>主内容：连续阅读</b><b>窄屏：收起入口</b>
          </div>
          <div class="hero-sidebar__layout" :class="`is-${phase}`">
            <aside class="hero-sidebar__aside">
              <div class="hero-sidebar__aside-head"><span>本章目录</span><small>3 节</small></div>
              <div v-for="(item, index) in sidebarItems" :key="item.key" class="hero-sidebar__item" :class="{ 'is-active': phase !== 'idle' && index === 1 }"><b>{{ item.index }}</b><span>{{ item.title }}</span></div>
            </aside>
            <article class="hero-sidebar__content"><span>教程正文</span><h3>盒模型：从内容到外部间隔</h3><p>当前章节说明元素的内容区、内边距、边框和外边距。</p><div class="hero-sidebar__content-line"></div><small>主内容保持连续阅读宽度</small></article>
          </div>
          <div class="hero-sidebar__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'card-grid-layout'" class="hero-scene hero-card-grid" aria-label="活动卡片网格示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-card-grid__board">
          <div class="hero-card-grid__rules" aria-label="当前卡片网格规则">
            <span>重复内容</span><b>列：{{ phase === 'success' ? '2' : '1' }}</b><b>行：自动</b><b>间距：16px</b>
          </div>
          <div class="hero-card-grid__items" :class="`is-${phase}`">
            <article v-for="item in cardGridItems" :key="item.key" class="hero-card-grid__item">
              <span>{{ item.label }}</span><strong>{{ item.title }}</strong><small>{{ item.detail }}</small><b class="hero-card-grid__action">查看详情</b>
            </article>
          </div>
          <div class="hero-card-grid__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'table-layout'" class="hero-scene hero-table" aria-label="订单表格示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-table__board">
          <div class="hero-table__rules" aria-label="当前表格规则"><span>数据关系</span><b>列：字段</b><b>行：记录</b><b>单元格：值</b></div>
          <div class="hero-table__items" :class="`is-${phase}`">
            <UiTable caption="订单记录" table-class="hero-table__table" :table-attrs="{ 'aria-label': '订单记录' }">
              <thead v-if="phase !== 'idle'" class="hero-table__head">
                <tr><th scope="col">订单</th><th scope="col">状态</th><th scope="col">金额</th><th scope="col">更新</th></tr>
              </thead>
              <tbody>
                <tr v-for="item in tableItems" :key="item.key" class="hero-table__row">
                  <td v-if="phase === 'idle'" colspan="4" class="hero-table__summary">{{ item.order }} · {{ item.status }} · {{ item.amount }} · {{ item.updated }}</td>
                  <template v-else><td>{{ item.order }}</td><td>{{ item.status }}</td><td>{{ item.amount }}</td><td>{{ item.updated }}</td></template>
                </tr>
              </tbody>
            </UiTable>
          </div>
          <div class="hero-table__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'descriptions-layout'" class="hero-scene hero-descriptions" aria-label="配送单描述列表示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-descriptions__board">
          <article class="hero-descriptions__card" :class="`is-${phase}`">
            <div class="hero-descriptions__summary" v-if="phase === 'idle'">收件人：阿宁 · 顺丰 · 今天 18:30 前 · 待收货</div>
            <UiDescriptions v-else :items="descriptionsItems" layout="horizontal" aria-label="配送单字段详情" />
          </article>
          <div class="hero-descriptions__status"><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'statistic-metric'" class="hero-scene hero-statistic" aria-label="学习概览统计数据示意">
        <div class="hero-statistic__board">
          <article class="hero-statistic__card" :class="`is-${phase}`">
            <UiStatistic
              :label="config.statisticLabel || '今日完成'"
              :value="phase === 'success' ? config.successValue : config.idleValue"
              :unit="config.statisticUnit || '项'"
              :trend="phase === 'success' ? config.statisticTrend || '+12.8%' : config.statisticIdleTrend || '+8.4%'"
              :trend-label="config.statisticTrendLabel || '较昨日'"
              :helper="phase === 'success' ? config.statisticSuccessHelper || '主数值和趋势已更新。' : phase === 'processing' ? config.processingValue || config.statisticProcessingHelper || '原值保留，正在同步。' : config.statisticIdleHelper || '先读主数值，再看趋势。'"
              variant="featured"
              :aria-label="config.subjectLabel || '学习进度指标'"
              aria-live="polite"
            />
          </article>
        </div>
      </section>

      <section v-else-if="sceneType === 'list-layout'" class="hero-scene hero-list" aria-label="本周任务列表示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-list__board">
          <div class="hero-list__rules" aria-label="当前列表规则"><span>阅读关系</span><b>顺序：从上到下</b><b>项目：一条任务</b><b>动作：局部处理</b></div>
          <ol class="hero-list__items" :class="`is-${phase}`">
            <li v-for="item in listItems" :key="item.key" class="hero-list__item">
              <span class="hero-list__marker">{{ item.index }}</span>
              <span class="hero-list__content"><strong>{{ phase === 'idle' ? item.summary : item.title }}</strong><small>{{ phase === 'idle' ? '顺序还没有建立' : item.detail }}</small></span>
              <b class="hero-list__action">{{ phase === 'idle' ? '…' : item.action }}</b>
            </li>
          </ol>
          <div class="hero-list__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'card-layout'" class="hero-scene hero-product-card" aria-label="商品信息卡片示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-product-card__board">
          <div class="hero-product-card__rules" aria-label="当前卡片规则"><span>对象关系</span><b>一个对象：一张卡</b><b>媒体：固定比例</b><b>入口：当前对象</b></div>
          <article class="hero-product-card__card" :class="`is-${phase}`">
            <div v-if="phase === 'idle'" class="hero-product-card__summary">
              <span>商品摘要</span>
              <strong>{{ productCardItem.title }} · {{ productCardItem.detail }} · {{ productCardItem.price }}</strong>
              <small>媒体、信息和详情入口还没有共同边界。</small>
            </div>
            <template v-else>
              <div class="hero-product-card__media"><span>轻量</span><strong>18L</strong><small>防水面料</small></div>
              <div class="hero-product-card__content"><span>城市通勤</span><h3>{{ productCardItem.title }}</h3><p>{{ productCardItem.detail }}</p><strong>{{ productCardItem.price }}</strong></div>
              <UiButton tag="span" variant="primary" size="sm" class="hero-product-card__action" aria-hidden="true">{{ productCardItem.action }}</UiButton>
            </template>
          </article>
          <div class="hero-product-card__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'tagging'" class="hero-scene hero-tag" aria-label="文章筛选标签示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-tag__board">
          <div class="hero-tag__rules" aria-label="当前标签规则"><span>分类关系</span><b>内容：一篇文章</b><b>标签：可组合主题</b><b>动作：筛选或移除</b></div>
          <article class="hero-tag__article" :class="`is-${phase}`">
            <div class="hero-tag__copy"><span>文章内容</span><h3>{{ config.subjectLabel }}</h3><p>用一句话说明响应式布局如何随宽度变化。</p></div>
            <div v-if="phase !== 'idle'" class="hero-tag__tags" :class="`is-${phase}`" aria-label="文章主题标签">
              <UiBadge v-for="tag in tagItems" :key="tag.label" :tone="tag.tone" variant="soft" size="sm">{{ tag.label }}</UiBadge>
            </div>
          </article>
          <div class="hero-tag__status"><strong>{{ statusValue }}</strong><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'badge-status'" class="hero-scene hero-badge" aria-label="订单状态徽章示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-badge__board">
          <article class="hero-badge__order" :class="`is-${phase}`">
            <div class="hero-badge__order-copy"><span>订单对象</span><h3>{{ config.subjectLabel }}</h3><p>配送方式：普通快递 · 预计明天送达</p></div>
            <div class="hero-badge__status" data-badge-status="true"><span>当前状态</span><UiBadge :tone="phase === 'success' ? 'success' : phase === 'processing' ? 'info' : 'neutral'" variant="soft">{{ statusValue }}</UiBadge></div>
          </article>
          <div class="hero-badge__result"><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'avatar-identity'" class="hero-scene hero-avatar" aria-label="团队评论者头像示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-avatar__board">
          <article class="hero-avatar__comment" :class="`is-${phase}`">
            <UiAvatar :fallback="phase === 'success' ? 'LM' : '?'" :alt="phase === 'success' ? '林墨的头像' : '评论者头像占位'" :status="phase === 'success' ? 'online' : ''" size="lg" />
            <div class="hero-avatar__copy"><span>评论者</span><h3>{{ phase === 'success' ? '林墨' : '评论者' }}</h3><p>{{ phase === 'success' ? '产品设计 · 正在编辑' : '身份线索等待读取' }}</p></div>
            <UiBadge v-if="phase === 'success'" tone="success" variant="soft" size="sm">在线</UiBadge>
          </article>
          <div class="hero-avatar__result"><small>{{ resultText }}</small></div>
        </div>
      </section>

      <section v-else-if="sceneType === 'frontend-chain'" class="hero-scene hero-frontend" aria-label="Frontend 请求链示意">
        <header class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div v-if="config.kind === 'frontend'" class="hero-frontend__workspace">
          <article class="hero-frontend__profile" :class="`is-${phase}`" aria-label="个人资料页面">
            <div class="hero-frontend__page-head">
              <div><span>账户设置</span><h3>个人资料</h3></div>
              <UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phase === 'success' ? '资料已同步' : '浏览器页面' }}</UiBadge>
            </div>
            <div class="hero-frontend__identity">
              <UiAvatar fallback="LM" alt="林墨的头像" size="lg" />
              <div><strong>林墨</strong><small>产品设计师 · 邮箱已填写</small></div>
            </div>
            <label class="hero-frontend__field">
              <span>昵称</span>
              <UiInput :model-value="phase === 'success' ? '林墨' : '林墨的新昵称'" readonly aria-label="昵称" />
              <small>{{ phase === 'processing' ? '内容保留，正在等待保存结果。' : phase === 'success' ? '最新昵称已经显示在页面中。' : '用户在这里输入，也在这里看到结果。' }}</small>
            </label>
            <div class="hero-frontend__save-row">
              <div class="hero-frontend__local-status" aria-live="polite">
                <component :is="configuredDemoIcon(phase === 'success' ? 'check' : phase === 'processing' ? 'loader' : 'monitor')" :size="17" aria-hidden="true" />
                <span>{{ statusValue }}</span>
              </div>
              <UiButton :loading="phase === 'processing'" :disabled="phase === 'processing'" :variant="phase === 'success' ? 'success' : 'primary'" @click="advance()">{{ actionLabel }}</UiButton>
            </div>
          </article>
          <aside class="hero-frontend__receipt" aria-label="页面之外的保存过程">
            <div class="hero-frontend__receipt-head"><span>页面之外</span><strong>保存请求回执</strong><small>前端发出请求，并把返回结果重新呈现在左侧页面。</small></div>
            <div class="hero-frontend__handoffs">
              <div v-for="(region, index) in frontendRegions.slice(1)" :key="region.key" class="hero-frontend__handoff" :class="{ 'is-active': frontendIndex === index + 1, 'is-done': frontendIndex > index + 1 }">
                <span class="hero-frontend__handoff-icon"><component :is="configuredDemoIcon(region.key === 'api' ? 'braces' : region.key === 'backend' ? 'server' : 'database')" :size="17" aria-hidden="true" /></span>
                <div><small>{{ region.label }}</small><strong>{{ region.title }}</strong></div>
                <component :is="configuredDemoIcon(frontendIndex > index + 1 || phase === 'success' ? 'check' : 'arrow-right')" :size="16" aria-hidden="true" />
              </div>
            </div>
            <div class="hero-frontend__receipt-result" :class="`is-${phase}`"><span>{{ phase === 'success' ? '返回页面' : phase === 'processing' ? '请求处理中' : '等待保存' }}</span><strong>{{ resultText }}</strong></div>
          </aside>
        </div>
        <div v-else class="hero-frontend__chain">
          <template v-for="(region, index) in frontendRegions" :key="region.key">
            <article class="hero-frontend__region" :class="{ 'is-active': frontendIndex === index, 'is-done': frontendIndex > index }"><span>{{ region.label }}</span><strong>{{ region.title }}</strong><small>{{ region.detail }}</small></article>
            <span v-if="index < frontendRegions.length - 1" class="hero-frontend__arrow" aria-hidden="true">→</span>
          </template>
        </div>
        <UiButton v-if="config.kind !== 'frontend'" class="hero-frontend__action" size="sm" :loading="phase === 'processing'" :disabled="phase === 'processing'" @click="advance()">{{ actionLabel }}</UiButton>
        <p v-if="config.kind !== 'frontend'" class="hero-scene__result">{{ resultText }}</p>
      </section>

      <section v-else-if="sceneType === 'link-destination'" class="hero-scene hero-link" aria-label="链接到达订单详情示意">
        <div class="hero-link__source">
          <span><small>订单 #2048</small><strong>待发货</strong></span>
          <UiLink :href="config.href || '#hero-link-destination'" :variant="phase === 'success' ? 'current' : 'inline'" :disabled="phase === 'success'" @click.prevent="advance">
            {{ actionLabel }}
            <template #trailing><component :is="configuredDemoIcon(phase === 'success' ? 'check' : 'arrow-right')" :size="16" aria-hidden="true" /></template>
          </UiLink>
        </div>
        <div v-if="phase !== 'idle'" id="hero-link-destination" class="hero-link__destination" :class="`is-${phase}`" role="status" aria-live="polite">
          <component :is="configuredDemoIcon(phase === 'success' ? 'check' : 'loader')" :size="18" :class="{ 'is-spinning': phase === 'processing' }" aria-hidden="true" />
          <span><small>{{ phase === 'success' ? '当前位置' : '正在前往' }}</small><strong>{{ phase === 'success' ? (config.destinationLabel || '订单详情页') : '订单详情' }}</strong></span>
        </div>
      </section>

      <section v-else class="hero-scene hero-control" :class="`is-${sceneType}`" aria-label="组件状态示意">
        <header v-if="sceneType !== 'button-action' || config.kind !== 'button'" class="hero-scene__header"><div><span>{{ config.sceneLabel }}</span><strong>{{ config.subjectLabel }}</strong></div><UiBadge :tone="phaseTone" variant="soft" size="sm">{{ phaseLabel }}</UiBadge></header>
        <div class="hero-control__surface">
          <div v-if="sceneType !== 'button-action' || config.kind !== 'button'" class="hero-control__context"><strong>{{ config.controlLabel || config.subjectLabel }}</strong><p>{{ config.description }}</p></div>
          <template v-if="sceneType === 'select-field'">
            <UiSelect v-model="selectValue" :options="selectOptions" :placeholder="config.placeholder || '请选择'" :disabled="phase === 'processing'" aria-label="选择候选值" />
            <small class="hero-control__hint">可打开列表，从固定候选中选择一个值。</small>
          </template>
          <template v-else-if="sceneType === 'date-field'">
            <div class="hero-date-field">
              <UiDatePicker
                v-model="dateValue"
                label="服务日期"
                placeholder="选择服务日期"
                min-date="2026-08-08"
                max-date="2026-09-30"
                :disabled-dates="['2026-08-19', '2026-08-26']"
                :disabled="phase === 'processing'"
                :readonly="phase === 'success'"
                aria-label="选择服务日期"
              />
              <UiButton
                size="sm"
                :loading="phase === 'processing'"
                :disabled="phase !== 'idle' || !dateValue"
                @click="advance()"
              >
                {{ actionLabel }}
              </UiButton>
            </div>
            <small class="hero-control__hint">打开日历选择合法日期；过期和停用日期不能选。</small>
          </template>
          <template v-else-if="sceneType === 'toggle-field'">
            <div class="hero-toggle-row"><span><strong>{{ config.controlLabel || '开关' }}</strong><small>{{ switchValue ? '已开启' : '已关闭' }}</small></span><UiSwitch v-model="switchValue" :disabled="phase === 'processing'" :aria-label="config.controlLabel || '开关'" /></div>
          </template>
          <template v-else-if="sceneType === 'textarea-field'">
            <UiTextarea v-model="inputValue" :rows="3" :placeholder="config.placeholder || '请输入内容'" :disabled="phase === 'processing'" :aria-label="config.controlLabel || config.subjectLabel || '文本域输入'" />
          </template>
          <template v-else-if="sceneType === 'slider-control'">
            <UiSlider
              :model-value="Number(inputValue || config.initialValue || 0)"
              :min="config.min ?? 0"
              :max="config.max ?? 100"
              :step="config.step ?? 1"
              :label="config.controlLabel || '当前值'"
              :value-suffix="config.unit || ''"
              :readonly="phase === 'success'"
              :disabled="phase === 'processing'"
              :aria-label="`调整${config.controlLabel || '数值'}`"
              @update:model-value="(value: number) => inputValue = String(value)"
            />
          </template>
          <template v-else-if="sceneType === 'rate-control'">
            <UiRate
              :model-value="rateValue"
              :max="5"
              :readonly="phase === 'success'"
              :disabled="phase === 'processing'"
              :label="config.controlLabel || '选择评分'"
              @update:model-value="(value: number) => rateValue = value"
            />
            <small class="hero-control__hint">评分结果：{{ rateValue }} / 5</small>
          </template>
          <template v-else-if="sceneType === 'upload-card'">
            <div class="hero-upload-row"><component :is="configuredDemoIcon('upload')" :size="20" aria-hidden="true" /><span><strong>{{ inputValue || config.placeholder || 'sunset.jpg' }}</strong><small>{{ phase === 'success' ? '上传完成' : 'JPG/PNG · 最大 5MB' }}</small></span></div>
          </template>
          <template v-else-if="sceneType === 'form-summary'">
            <div class="hero-form-fields"><UiInput model-value="阿宁" readonly aria-label="姓名" /><UiSelect model-value="birthday" :options="[{ value: 'birthday', label: '生日蛋糕' }, { value: 'anniversary', label: '纪念日蛋糕' }]" aria-label="订单类型" /></div>
          </template>
          <template v-else-if="sceneType === 'component-card'">
            <div class="hero-component-card"><span class="hero-avatar">阿</span><div><strong>个人资料</strong><small>{{ statusValue }}</small></div><UiButton size="sm" :loading="phase === 'processing'" :disabled="phase === 'processing'" @click="advance()">{{ actionLabel }}</UiButton></div>
          </template>
          <template v-else-if="sceneType === 'popover-overlay'">
            <div class="hero-popover-row">
              <div class="hero-popover-row__copy"><strong>{{ statusValue }}</strong><small>{{ phase === 'success' ? '配送说明贴着入口展开，订单页主体仍然保留。' : '局部补充信息不应该把用户带离当前页面。' }}</small></div>
              <UiPopover v-model:show="popoverHeroOpen" placement="bottom-end" role="dialog" aria-label="配送说明">
                <template #trigger>
                  <UiButton type="button" size="sm" :disabled="phase === 'processing'" :variant="phase === 'success' ? 'success' : 'primary'" @click="phase === 'idle' && advance()">
                    {{ actionLabel }}
                  </UiButton>
                </template>
                <div class="hero-popover-panel"><strong>配送说明</strong><span>今天 18:30 前送达 · 满额免配送费</span></div>
              </UiPopover>
            </div>
          </template>
          <template v-else-if="sceneType === 'button-action'">
            <template v-if="config.kind === 'button'">
              <article class="hero-button-product">
                <div class="hero-button-product__copy"><span>商品</span><strong>{{ config.subjectLabel }}</strong><small>轻便 · 可折叠</small></div>
                <strong class="hero-button-product__price">¥49</strong>
                <div class="hero-button-product__action">
                  <small>购物车 {{ phase === 'success' ? 1 : 0 }} 件</small>
                  <UiButton :loading="phase === 'processing'" :disabled="phase === 'processing'" :variant="phase === 'success' ? 'success' : 'primary'" @click="advance">{{ actionLabel }}</UiButton>
                </div>
              </article>
              <p class="hero-button-feedback" aria-live="polite">
                <component :is="configuredDemoIcon(phase === 'success' ? 'check' : phase === 'processing' ? 'loader' : 'shopping-bag')" :size="16" :class="{ 'is-spinning': phase === 'processing' }" aria-hidden="true" />
                <span>{{ resultText }}</span>
              </p>
            </template>
            <div v-else class="hero-business-row"><div><strong>{{ statusValue }}</strong><small>{{ phase === 'success' ? '操作结果已经更新' : '主动动作的结果要留在按钮附近。' }}</small></div><UiButton :loading="phase === 'processing'" :disabled="phase === 'processing'" :variant="phase === 'success' ? 'success' : 'primary'" @click="advance">{{ actionLabel }}</UiButton></div>
          </template>
          <template v-else>
            <label class="hero-control__label">{{ config.controlLabel || config.subjectLabel }}</label>
            <UiInput v-model="inputValue" :type="config.inputType || 'text'" :placeholder="config.placeholder || '请输入内容'" :disabled="phase === 'processing'" :aria-label="config.controlLabel || config.subjectLabel || '输入内容'" />
            <UiButton size="sm" :loading="phase === 'processing'" :disabled="phase === 'processing'" @click="advance">{{ actionLabel }}</UiButton>
          </template>
        </div>
        <div v-if="sceneType !== 'button-action' || config.kind !== 'button'" class="hero-control__result"><strong>{{ statusValue }}</strong><span>{{ resultText }}</span></div>
      </section>
    </template>
    <p v-else class="hero-config-error" role="alert">当前 Hero 没有可用的语义场景配置。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { ConfiguredDemoConceptHeroConfig, ConfiguredDemoConceptHeroScene } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = defineProps<{ config: ConfiguredDemoConceptHeroConfig }>()
const rootRef = ref<HTMLElement | null>(null)
const phase = ref<'idle' | 'processing' | 'success'>('idle')
const inputValue = ref(String(props.config.initialValue || ''))
const selectValue = ref(String(props.config.initialValue || ''))
const dateValue = ref(String(props.config.initialValue || ''))
const switchValue = ref(false)
const rateValue = ref(0)
const heroTabsValue = ref('overview')
const popoverHeroOpen = ref(false)
let processingTimer: ReturnType<typeof setTimeout> | null = null
let autoplayTimer: ReturnType<typeof setTimeout> | null = null
let observer: IntersectionObserver | null = null
let hasPlayed = false

const sceneByKind: Record<string, ConfiguredDemoConceptHeroScene> = {
  button: 'button-action', input: 'field-entry', component: 'component-card', state: 'state-card', link: 'link-destination', popover: 'popover-overlay', html: 'html-structure', dom: 'dom-structure', javascript: 'frontend-chain', event: 'button-action', focus: 'button-action', hover: 'button-action', disabled: 'button-action', modal: 'popover-overlay', toast: 'state-card', loading: 'frontend-chain', menu: 'tabs-panels', 'empty-state': 'state-card', 'error-state': 'state-card', drawer: 'popover-overlay', tooltip: 'popover-overlay', dropdown: 'select-field', breadcrumb: 'link-destination', pagination: 'tabs-panels', search: 'field-entry', steps: 'tabs-panels', skeleton: 'state-card', alert: 'alert-banner', notification: 'state-card', 'form-validation': 'form-summary', api: 'frontend-chain', json: 'frontend-chain', router: 'link-destination', header: 'html-structure', navbar: 'html-structure', footer: 'footer-layout', hero: 'component-card', cta: 'button-action', typography: 'html-structure', 'dark-mode': 'css-rule', 'design-token': 'css-rule', transition: 'button-action', animation: 'button-action', easing: 'button-action', drag: 'button-action', markdown: 'markdown-preview', textarea: 'textarea-field', select: 'select-field', autocomplete: 'autocomplete-field', 'date-picker': 'date-field', form: 'form-summary', 'input-number': 'number-field', number: 'number-field', rate: 'rate-control', slider: 'slider-control', switch: 'toggle-field', 'time-picker': 'time-field', upload: 'upload-card', css: 'css-rule', flex: 'flex-layout', grid: 'grid-layout', responsive: 'responsive-layout', 'box-model': 'box-model-layout', sidebar: 'sidebar-layout', 'card-grid': 'card-grid-layout', table: 'table-layout', descriptions: 'descriptions-layout', statistic: 'statistic-metric', list: 'list-layout', card: 'card-layout', tag: 'tagging', badge: 'badge-status', avatar: 'avatar-identity', tabs: 'tabs-panels', frontend: 'frontend-chain', status: 'component-card',
}
const sceneType = computed<ConfiguredDemoConceptHeroScene | ''>(() => props.config.sceneType || sceneByKind[props.config.kind] || '')
const supportedScenes = new Set(Object.values(sceneByKind))
const isSupportedScene = computed(() => sceneType.value !== '' && supportedScenes.has(sceneType.value))
const phaseLabel = computed(() => phase.value === 'processing' ? '处理中' : phase.value === 'success' ? '已完成' : '等待操作')
const phaseTone = computed<'neutral' | 'info' | 'success'>(() => phase.value === 'processing' ? 'info' : phase.value === 'success' ? 'success' : 'neutral')
const actionLabel = computed(() => phase.value === 'processing' ? props.config.processingAction || '处理中…' : phase.value === 'success' ? props.config.successAction || '已完成' : props.config.action || '执行操作')
const statusValue = computed(() => phase.value === 'success' ? props.config.successValue : phase.value === 'processing' ? props.config.processingValue : props.config.idleValue)
const resultText = computed(() => phase.value === 'success' ? props.config.resultSuccess : phase.value === 'processing' ? props.config.resultProcessing : props.config.resultIdle)
const selectOptions = computed(() => (props.config.options || []).map(option => ({ value: option.value, label: option.label })))
const heroTabs = computed(() => props.config.tabs?.length ? props.config.tabs : [
  { id: 'overview', label: '课程概览', summary: '课程摘要', items: ['学习目标', '预计 12 分钟'] },
  { id: 'materials', label: '学习资料', summary: '资料清单', items: ['课件 PDF', '练习：盒模型'] },
  { id: 'discussion', label: '讨论', summary: '学习讨论', items: ['3 条新回复', '向同学提问'] },
])
const frontendRegions = [
  { key: 'browser', label: '前端 · 浏览器', title: '页面接收输入', detail: '展示和反馈' },
  { key: 'api', label: 'API · 约定', title: '/api/profile', detail: '接收请求' },
  { key: 'backend', label: '后端', title: '处理更新', detail: '执行业务规则' },
  { key: 'database', label: '数据库', title: 'profiles', detail: '保存最新值' },
]
const frontendIndex = computed(() => phase.value === 'idle' ? 0 : phase.value === 'processing' ? 2 : 3)
const htmlLines = [{ tag: '<header>', label: '页面头部' }, { tag: '<main>', label: '主要内容' }, { tag: '<h1>', label: '语义标题' }, { tag: '<p>', label: '说明段落' }, { tag: '<a>', label: '链接入口' }]
const flexItems = [
  { key: 'dish', label: '菜品', value: '牛肉饭', detail: '一份' },
  { key: 'delivery', label: '配送', value: '今天 18:30', detail: '准时送达' },
  { key: 'amount', label: '金额', value: '¥32', detail: '已含配送费' },
]
const gridItems = [
  { key: 'course', label: '课程', value: '网页基础', detail: '当前学习' },
  { key: 'duration', label: '时长', value: '12 分钟', detail: '预计完成' },
  { key: 'progress', label: '进度', value: '68%', detail: '已完成' },
  { key: 'review', label: '待复习', value: '3 项', detail: '今日提醒' },
]
const responsiveItems = [
  { key: 'run', label: '活动', title: '城市慢跑', detail: '公园东门 · 周六 09:00' },
  { key: 'market', label: '活动', title: '周末市集', detail: '河畔广场 · 周六 14:00' },
  { key: 'photo', label: '活动', title: '街区摄影', detail: '旧厂房 · 周日 10:30' },
]
const sidebarItems = [
  { key: 'intro', index: '01', title: '盒模型是什么？' },
  { key: 'layers', index: '02', title: '四层空间' },
  { key: 'sizing', index: '03', title: '尺寸计算' },
]
const cardGridItems = [
  { key: 'run', label: '活动', title: '城市慢跑', detail: '周六 09:00 · 公园东门' },
  { key: 'market', label: '活动', title: '周末市集', detail: '周六 14:00 · 河畔广场' },
  { key: 'photo', label: '活动', title: '街区摄影', detail: '周日 10:30 · 旧厂房' },
  { key: 'movie', label: '活动', title: '露天电影', detail: '周日 19:00 · 草坪剧场' },
]
const tableItems = [
  { key: '2048', order: '#2048', status: '待发货', amount: '¥49', updated: '09:20' },
  { key: '2047', order: '#2047', status: '配送中', amount: '¥32', updated: '08:45' },
  { key: '2046', order: '#2046', status: '已完成', amount: '¥86', updated: '昨天' },
]
const descriptionsItems = [
  { key: 'recipient', label: '收件人', value: '阿宁' },
  { key: 'delivery', label: '配送方式', value: '顺丰 · 标准件' },
  { key: 'time', label: '送达时间', value: '今天 18:30 前' },
  { key: 'status', label: '当前状态', value: '待收货' },
]
const listItems = [
  { key: 'brief', index: '01', summary: '确认发布说明 · 今天 10:00 前', title: '确认发布说明', detail: '今天 10:00 前', action: '查看' },
  { key: 'feedback', index: '02', summary: '回复设计反馈 · 今天 15:00 前', title: '回复设计反馈', detail: '今天 15:00 前', action: '处理' },
  { key: 'weekly', index: '03', summary: '准备周会材料 · 明天 09:00 前', title: '准备周会材料', detail: '明天 09:00 前', action: '查看' },
]
const productCardItem = { title: '周末轻量背包', detail: '18L · 城市通勤 · 防水面料', price: '¥269', action: '查看详情' }
const tagItems = [
  { label: '网页基础', tone: 'primary' },
  { label: '响应式', tone: 'accent' },
  { label: '入门', tone: 'success' },
]

function clearTimers() {
  if (processingTimer) clearTimeout(processingTimer)
  if (autoplayTimer) clearTimeout(autoplayTimer)
  processingTimer = null
  autoplayTimer = null
}

function applySuccessValues() {
  if (sceneType.value === 'select-field' && selectOptions.value[0]) selectValue.value = selectOptions.value[0].value
  if (sceneType.value === 'date-field' && !dateValue.value) dateValue.value = '2026-08-16'
  if (sceneType.value === 'toggle-field') switchValue.value = true
  if (sceneType.value === 'rate-control' && !rateValue.value) rateValue.value = 5
  if (sceneType.value === 'slider-control' && props.config.successControlValue !== undefined) inputValue.value = String(props.config.successControlValue)
  if (sceneType.value === 'tabs-panels') heroTabsValue.value = 'materials'
  if (sceneType.value === 'popover-overlay') popoverHeroOpen.value = true
}

function selectHeroTab(value: string) {
  if (phase.value !== 'idle') return
  heroTabsValue.value = value
  if (value === 'materials') advance()
}

function advance(force = false) {
  if (phase.value !== 'idle') return
  const autoplay = force === true
  if (!autoplay && sceneType.value === 'select-field' && !selectValue.value) return
  if (!autoplay && sceneType.value === 'date-field' && !dateValue.value) return
  if (sceneType.value === 'tabs-panels') heroTabsValue.value = 'materials'
  phase.value = 'processing'
  processingTimer = setTimeout(() => {
    phase.value = 'success'
    applySuccessValues()
    processingTimer = null
  }, 760)
}

function play() {
  clearTimers()
  phase.value = 'idle'
  inputValue.value = String(props.config.initialValue || '')
  selectValue.value = String(props.config.initialValue || '')
  dateValue.value = String(props.config.initialValue || '')
  switchValue.value = false
  rateValue.value = 0
  heroTabsValue.value = 'overview'
  popoverHeroOpen.value = false
  const reducedMotion = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) {
    phase.value = 'success'
    applySuccessValues()
    return
  }
  autoplayTimer = setTimeout(() => advance(true), 980)
}

function startIfVisible() {
  if (hasPlayed || !rootRef.value || typeof window === 'undefined') return
  const rect = rootRef.value.getBoundingClientRect()
  const visible = rect.bottom > 0 && rect.top < window.innerHeight && rect.width > 0 && rect.height > 0
  if (!visible) return
  hasPlayed = true
  observer?.disconnect()
  play()
}

onMounted(() => {
  if (!rootRef.value || typeof IntersectionObserver === 'undefined') {
    play()
    return
  }
  observer = new IntersectionObserver(entries => {
    if (hasPlayed || !entries.some(entry => entry.isIntersecting)) return
    hasPlayed = true
    observer?.disconnect()
    play()
  }, { threshold: 0.24 })
  observer.observe(rootRef.value)
  requestAnimationFrame(startIfVisible)
  window.addEventListener('scroll', startIfVisible, { passive: true })
  window.addEventListener('resize', startIfVisible)
})

onBeforeUnmount(() => {
  clearTimers()
  observer?.disconnect()
  window.removeEventListener('scroll', startIfVisible)
  window.removeEventListener('resize', startIfVisible)
})
</script>

<style scoped>
.concept-hero { width: 100%; }
.hero-scene { display: grid; gap: 18px; width: min(100%, 980px); margin: 0 auto; padding: clamp(18px, 3vw, 30px); border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); box-shadow: var(--ui-shadow-sm); }
.hero-scene__header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.hero-scene__header > div { display: grid; gap: 4px; }
.hero-scene__header span { color: var(--ui-action); font-size: 12px; font-weight: 700; }
.hero-scene__header strong { color: var(--ui-text); font-size: clamp(19px, 2.2vw, 27px); font-weight: 800; }
.hero-scene__result { margin: 0; color: var(--ui-text-muted); font-size: 13px; line-height: 1.6; }
.hero-footer { max-width: 980px; border: 0; background: transparent; padding: 0; box-shadow: none; }
.hero-footer__viewport { min-width: 0; overflow: hidden; border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); }
.hero-footer__page { display: grid; min-height: 340px; }
.hero-footer__content { display: grid; align-content: end; gap: 12px; min-height: 220px; padding: clamp(24px, 5vw, 54px); color: var(--ui-text); transform: translateY(0); transition: transform .7s cubic-bezier(.22, 1, .36, 1); }
.hero-footer__viewport.is-processing .hero-footer__content { transform: translateY(-18px); }
.hero-footer__viewport.is-success .hero-footer__content { transform: translateY(-36px); }
.hero-footer__content span { color: var(--ui-action); font-size: 12px; font-weight: 800; }
.hero-footer__content strong { max-width: 520px; font-size: clamp(21px, 3vw, 32px); line-height: 1.25; }
.hero-footer__content i { display: block; width: min(100%, 620px); height: 8px; border-radius: 999px; background: var(--ui-border); }
.hero-footer__content i:nth-of-type(2) { width: min(74%, 460px); }
.hero-footer__content i:nth-of-type(3) { width: min(48%, 300px); }
.hero-footer__band { display: grid; grid-template-columns: minmax(180px, 1.2fr) minmax(220px, 1fr); gap: 24px 40px; border-top: 1px solid var(--ui-border); background: var(--ui-surface); padding: clamp(22px, 4vw, 38px) clamp(24px, 5vw, 54px); transform: translateY(78px); transition: transform .7s cubic-bezier(.22, 1, .36, 1); }
.hero-footer__viewport.is-processing .hero-footer__band { transform: translateY(34px); }
.hero-footer__viewport.is-success .hero-footer__band { transform: translateY(0); }
.hero-footer__brand { display: grid; gap: 6px; }
.hero-footer__brand strong { color: var(--ui-text); font-size: 18px; }
.hero-footer__brand small, .hero-footer__legal small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-footer__links { display: flex; flex-wrap: wrap; align-items: start; justify-content: flex-end; gap: 12px 20px; }
.hero-footer__legal { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 16px; border-top: 1px solid var(--ui-border); padding-top: 16px; }
@media (max-width: 620px) { .hero-footer__page { min-height: 390px; } .hero-footer__band { grid-template-columns: 1fr; } .hero-footer__links { justify-content: flex-start; } .hero-footer__legal { grid-column: auto; align-items: flex-start; flex-direction: column; } }
@media (prefers-reduced-motion: reduce) { .hero-footer__content, .hero-footer__band { transition: none; } }
.hero-descriptions { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-descriptions__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-descriptions__card { display: grid; min-width: 0; gap: 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; }
.hero-descriptions__summary { min-height: 76px; display: grid; align-content: center; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 14px; color: var(--ui-text); font-size: 14px; font-weight: var(--font-weight-bold); }
.hero-descriptions__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-action-soft); padding: 11px 13px; }
.hero-descriptions__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-state { max-width: 760px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-alert { max-width: 780px; }
.hero-alert__form { display: grid; gap: 14px; padding: clamp(16px, 3vw, 24px); border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); }
.hero-alert__fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.hero-alert :deep(.ui-alert) { align-items: flex-start; }
.hero-alert :deep(.ui-alert__action .ui-button) { padding-inline: 0; }
@media (max-width: 520px) { .hero-alert__fields { grid-template-columns: 1fr; } }
.hero-state__article { display: grid; gap: 14px; padding: clamp(18px, 4vw, 34px); border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); }
.hero-state__article-head, .hero-state__action-row, .hero-toggle-row, .hero-business-row, .hero-link-row, .hero-popover-row, .hero-upload-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.hero-state__article-head { border-bottom: 1px solid var(--ui-border); padding-bottom: 12px; }
.hero-state__article-head span, .hero-state__memory span, .hero-upload-row small, .hero-component-card small, .hero-link-row small, .hero-business-row small { color: var(--ui-text-muted); font-size: 12px; }
.hero-state__article-head strong, .hero-state__memory strong, .hero-component-card strong, .hero-link-row strong, .hero-business-row strong { color: var(--ui-text); font-size: 16px; }
.hero-state__article p { margin: 0; color: var(--ui-text-muted); line-height: 1.6; }
.hero-state__memory { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 12px 14px; }
.hero-state__memory small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-tabs { max-width: 920px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-tabs__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); transition: border-color .18s ease, background .18s ease; }
.hero-tabs__board.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); }
.hero-tabs__board.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-tabs__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-tabs__status strong { color: var(--ui-text); font-size: 14px; }
.hero-tabs__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-html__grid, .hero-markdown__grid, .hero-css__grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 16px; align-items: stretch; }
.hero-code-panel, .hero-markdown__source, .hero-css__rule { display: grid; align-content: center; gap: 7px; margin: 0; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 16px; }
.hero-code-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 9px 11px; transition: border-color .18s ease, background .18s ease; }
.hero-code-line.is-active { border-color: var(--ui-action); background: var(--ui-action-soft); }
.hero-code-line code, .hero-markdown__source code, .hero-css__rule code { color: var(--ui-action); font: 600 12px/1.5 ui-monospace, SFMono-Regular, Consolas, monospace; }
.hero-code-line span, .hero-css__rule span { color: var(--ui-text-muted); font-size: 12px; }
.hero-html__page, .hero-markdown__paper, .hero-css__result { display: grid; align-content: center; gap: 12px; min-height: 230px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(18px, 4vw, 30px); }
.hero-html__page > span, .hero-markdown__paper > span, .hero-css__result > span { color: var(--ui-action); font-size: 12px; font-weight: 700; }
.hero-html__page h3, .hero-markdown__paper h3, .hero-css__result h3 { margin: 0; color: var(--ui-text); font-size: 22px; font-weight: 800; }
.hero-html__page p, .hero-markdown__paper li, .hero-css__result small { margin: 0; color: var(--ui-text-muted); line-height: 1.6; }
.hero-markdown__source { white-space: pre-wrap; }
.hero-markdown__paper ul { display: grid; gap: 6px; margin: 0; padding-left: 20px; color: var(--ui-text); }
.hero-dom { max-width: 920px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-dom__board { display: grid; grid-template-columns: minmax(170px, .7fr) minmax(0, 1.3fr); gap: 14px; align-items: stretch; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-dom__source, .hero-dom__tree { display: grid; align-content: center; gap: 8px; min-width: 0; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; }
.hero-dom__source { min-height: 210px; }
.hero-dom__source span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-dom__source strong { color: var(--ui-text); font-size: 20px; }
.hero-dom__source small, .hero-dom__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-dom__source.is-processing, .hero-dom__tree.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); }
.hero-dom__source.is-success, .hero-dom__tree.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-dom__tree { min-height: 210px; }
.hero-dom__node { display: grid; gap: 5px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 8px; background: var(--ui-surface); padding: 9px; }
.hero-dom__node.is-root { border-color: color-mix(in srgb, var(--ui-action) 48%, var(--ui-border)); }
.hero-dom__node.is-child { margin: 8px 0 0 14px; background: var(--ui-surface-muted); }
.hero-dom__node.is-leaf { margin: 6px 0 0 14px; width: min(100%, 210px); }
.hero-dom__node code { color: var(--ui-action); font: 700 11px/1.3 ui-monospace, SFMono-Regular, Consolas, monospace; }
.hero-dom__node span { color: var(--ui-text-muted); font-size: 11px; }
.hero-dom__status { grid-column: 1 / -1; display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-dom__status strong { color: var(--ui-text); font-size: 14px; }
.hero-dom__action { grid-column: 1 / -1; justify-self: start; }
.hero-css__rule { align-content: center; }
.hero-css__rule span { display: block; }
.hero-flex { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-flex__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-flex__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-flex__rules span { color: var(--ui-action); font-weight: 850; }
.hero-flex__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-flex__items { display: flex; flex-direction: column; gap: 12px; align-items: stretch; min-height: 156px; transition: flex-direction .28s ease, gap .28s ease; }
.hero-flex__items.is-processing, .hero-flex__items.is-success { flex-direction: row; flex-wrap: wrap; align-items: flex-start; }
.hero-flex__item { flex: 1 1 150px; min-width: 0; display: grid; gap: 5px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 13px; transition: border-color .2s ease, background .2s ease, transform .2s ease; }
.hero-flex__items.is-idle .hero-flex__item { flex-basis: auto; }
.hero-flex__items.is-processing .hero-flex__item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-flex__items.is-success .hero-flex__item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-flex__item span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-flex__item strong { color: var(--ui-text); font-size: 16px; }
.hero-flex__item small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.hero-flex__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-flex__status strong { color: var(--ui-text); font-size: 14px; }
.hero-flex__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-grid { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-grid__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-grid__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-grid__rules span { color: var(--ui-action); font-weight: 850; }
.hero-grid__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-grid__items { display: grid; grid-template-columns: 1fr; gap: 12px; min-height: 180px; transition: grid-template-columns .28s ease, gap .28s ease; }
.hero-grid__items.is-processing, .hero-grid__items.is-success { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.hero-grid__item { display: grid; gap: 5px; min-width: 0; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 13px; transition: border-color .2s ease, background .2s ease, transform .2s ease; }
.hero-grid__items.is-processing .hero-grid__item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-grid__items.is-success .hero-grid__item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-grid__item span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-grid__item strong { color: var(--ui-text); font-size: 16px; }
.hero-grid__item small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.hero-grid__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-grid__status strong { color: var(--ui-text); font-size: 14px; }
.hero-grid__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-responsive { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-responsive__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-responsive__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-responsive__rules span { color: var(--ui-action); font-weight: 850; }
.hero-responsive__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-responsive__items { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; min-height: 180px; transition: grid-template-columns .28s ease, gap .28s ease; }
.hero-responsive__items.is-processing { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.hero-responsive__items.is-success { grid-template-columns: 1fr; }
.hero-responsive__item { display: grid; gap: 6px; min-width: 0; align-content: start; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 13px; transition: border-color .2s ease, background .2s ease, transform .2s ease; }
.hero-responsive__items.is-processing .hero-responsive__item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-responsive__items.is-success .hero-responsive__item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-responsive__item span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-responsive__item strong { color: var(--ui-text); font-size: 16px; }
.hero-responsive__item small { min-height: 32px; color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.hero-responsive__action { justify-self: start; border: 1px solid color-mix(in srgb, var(--ui-action) 24%, var(--ui-border)); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 6px 9px; color: var(--ui-action); font-size: 10px; font-weight: 800; }
.hero-responsive__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-responsive__status strong { color: var(--ui-text); font-size: 14px; }
.hero-responsive__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-box-model { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-box-model__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-box-model__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-box-model__rules span { color: var(--ui-action); font-weight: 850; }
.hero-box-model__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font: 700 10px/1.2 ui-monospace, SFMono-Regular, Consolas, monospace; }
.hero-box-model__diagram { display: grid; min-width: 0; place-items: center; min-height: 250px; overflow: hidden; border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: clamp(16px, 4vw, 30px); transition: padding .28s ease; }
.hero-box-model__margin { display: grid; width: min(100%, 560px); min-width: 0; gap: 8px; border: 2px dashed color-mix(in srgb, var(--ui-action) 42%, var(--ui-border)); border-radius: var(--ui-radius-card); background: color-mix(in srgb, var(--ui-action-soft) 52%, var(--ui-surface)); padding: 20px; transition: padding .28s ease, transform .28s ease; }
.hero-box-model__border { display: grid; min-width: 0; gap: 8px; border: 8px solid color-mix(in srgb, var(--ui-action) 62%, var(--ui-border)); border-radius: 14px; background: var(--ui-surface); padding: 14px; transition: padding .28s ease, border-width .28s ease; }
.hero-box-model__padding { display: grid; min-width: 0; gap: 8px; border-radius: 10px; background: color-mix(in srgb, var(--ui-success-soft) 58%, var(--ui-surface)); padding: 20px; transition: padding .28s ease; }
.hero-box-model__layer-label { color: var(--ui-action); font: 700 10px/1.3 ui-monospace, SFMono-Regular, Consolas, monospace; }
.hero-box-model__content { display: grid; min-width: 0; gap: 5px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 14px; transition: transform .28s ease; }
.hero-box-model__content span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-box-model__content strong { color: var(--ui-text); font-size: 17px; }
.hero-box-model__content small { color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.hero-box-model__diagram.is-processing .hero-box-model__margin { transform: scale(1.015); }
.hero-box-model__diagram.is-processing .hero-box-model__border { border-color: var(--ui-action); }
.hero-box-model__diagram.is-processing .hero-box-model__padding { background: var(--ui-action-soft); }
.hero-box-model__diagram.is-success .hero-box-model__margin { padding: 26px; }
.hero-box-model__diagram.is-success .hero-box-model__border { border-width: 10px; padding: 18px; border-color: color-mix(in srgb, var(--ui-success) 62%, var(--ui-border)); }
.hero-box-model__diagram.is-success .hero-box-model__padding { padding: 24px; }
.hero-box-model__diagram.is-success .hero-box-model__content { transform: translateZ(0); }
.hero-box-model__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-box-model__status strong { color: var(--ui-text); font-size: 14px; }
.hero-box-model__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-sidebar { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-sidebar__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-sidebar__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-sidebar__rules span { color: var(--ui-action); font-weight: 850; }
.hero-sidebar__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-sidebar__layout { display: grid; grid-template-columns: 1fr; gap: 12px; min-height: 220px; transition: grid-template-columns .28s ease, gap .28s ease; }
.hero-sidebar__layout.is-processing, .hero-sidebar__layout.is-success { grid-template-columns: minmax(0, 196px) minmax(0, 1fr); }
.hero-sidebar__aside, .hero-sidebar__content { min-width: 0; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; }
.hero-sidebar__aside { display: grid; align-content: start; gap: 8px; overflow: hidden; transition: border-color .2s ease, background .2s ease, transform .2s ease; }
.hero-sidebar__aside-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--ui-text); font-size: 12px; font-weight: 850; }
.hero-sidebar__aside-head small { color: var(--ui-text-muted); font-size: 10px; font-weight: 700; }
.hero-sidebar__item { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 8px; min-width: 0; border-radius: 8px; padding: 8px; color: var(--ui-text-muted); font-size: 11px; transition: background .18s ease, color .18s ease, transform .18s ease; }
.hero-sidebar__item b { color: var(--ui-action); font: 800 10px/1 ui-monospace, SFMono-Regular, Consolas, monospace; }
.hero-sidebar__item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hero-sidebar__item.is-active { background: var(--ui-action-soft); color: var(--ui-text); transform: translateX(2px); }
.hero-sidebar__content { display: grid; align-content: center; gap: 10px; background: var(--ui-surface); }
.hero-sidebar__content > span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-sidebar__content h3 { margin: 0; color: var(--ui-text); font-size: clamp(18px, 2.1vw, 25px); font-weight: 800; }
.hero-sidebar__content p, .hero-sidebar__content small { margin: 0; color: var(--ui-text-muted); line-height: 1.55; }
.hero-sidebar__content-line { width: 72%; height: 8px; border-radius: 999px; background: var(--ui-border); }
.hero-sidebar__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-sidebar__status strong { color: var(--ui-text); font-size: 14px; }
.hero-sidebar__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-card-grid { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-card-grid__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-card-grid__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-card-grid__rules span { color: var(--ui-action); font-weight: 850; }
.hero-card-grid__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-card-grid__items { display: grid; grid-template-columns: 1fr; gap: 12px; min-height: 220px; transition: grid-template-columns .28s ease, gap .28s ease; }
.hero-card-grid__items.is-processing, .hero-card-grid__items.is-success { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.hero-card-grid__item { display: grid; gap: 6px; min-width: 0; align-content: start; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; transition: border-color .2s ease, background .2s ease, transform .2s ease; }
.hero-card-grid__items.is-processing .hero-card-grid__item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-card-grid__items.is-success .hero-card-grid__item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-card-grid__item > span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-card-grid__item > strong { color: var(--ui-text); font-size: 17px; }
.hero-card-grid__item > small { min-height: 34px; color: var(--ui-text-muted); font-size: 11px; line-height: 1.45; }
.hero-card-grid__action { justify-self: start; border: 1px solid color-mix(in srgb, var(--ui-action) 24%, var(--ui-border)); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 6px 9px; color: var(--ui-action); font-size: 10px; font-weight: 800; }
.hero-card-grid__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-card-grid__status strong { color: var(--ui-text); font-size: 14px; }
.hero-card-grid__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-table { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-table__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-table__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-table__rules span { color: var(--ui-action); font-weight: 850; }
.hero-table__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-table__items { min-height: 196px; overflow-x: auto; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 10px; }
.hero-table__table { min-width: 560px; table-layout: fixed; }
.hero-table__head { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-table__head th { padding: 0 8px 7px; text-align: left; }
.hero-table__row td { min-height: 42px; border: 1px solid var(--ui-border); border-right: 0; background: var(--ui-surface); padding: 8px; color: var(--ui-text-muted); font-size: 11px; overflow-wrap: anywhere; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-table__row td:first-child { border-radius: 8px 0 0 8px; }
.hero-table__row td:last-child { border-right: 1px solid var(--ui-border); border-radius: 0 8px 8px 0; }
.hero-table__summary { color: var(--ui-text); font-weight: 700; }
.hero-table__items.is-idle .hero-table__table { min-width: 0; }
.hero-table__items.is-processing .hero-table__row td { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateX(2px); }
.hero-table__items.is-success .hero-table__row td { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-table__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-table__status strong { color: var(--ui-text); font-size: 14px; }
.hero-table__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-statistic { max-width: 860px; border-color: transparent; background: transparent; box-shadow: none; padding: 0; }
.hero-statistic__board { display: grid; min-width: 0; }
.hero-statistic__card { min-width: 0; }
.hero-list { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-list__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-list__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-list__rules span { color: var(--ui-action); font-weight: 850; }
.hero-list__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-list__items { display: grid; gap: 7px; min-height: 0; margin: 0; overflow: visible; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 10px; list-style: none; transition: gap .2s ease, padding .2s ease; }
.hero-list__item { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 10px; min-width: 0; border: 1px solid var(--ui-border); border-radius: 9px; background: var(--ui-surface); padding: 9px 10px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-list__marker { display: grid; width: 26px; height: 26px; place-items: center; border-radius: 50%; background: var(--ui-action-soft); color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-list__content { display: grid; min-width: 0; gap: 3px; }
.hero-list__content strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 12px; }
.hero-list__content small { color: var(--ui-text-muted); font-size: 10px; line-height: 1.4; }
.hero-list__action { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-list__items.is-idle .hero-list__item { grid-template-columns: auto minmax(0, 1fr); }
.hero-list__items.is-idle .hero-list__content small, .hero-list__items.is-idle .hero-list__action { display: none; }
.hero-list__items.is-processing .hero-list__item { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateX(2px); }
.hero-list__items.is-success .hero-list__item { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-list__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-list__status strong { color: var(--ui-text); font-size: 14px; }
.hero-list__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-product-card { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-product-card__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-product-card__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-product-card__rules span { color: var(--ui-action); font-weight: 850; }
.hero-product-card__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-product-card__card { display: grid; grid-template-columns: minmax(110px, .8fr) minmax(0, 1.4fr) auto; align-items: stretch; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 12px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-product-card__summary { display: grid; align-content: center; gap: 6px; min-width: 0; }
.hero-product-card__summary span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-product-card__summary strong { min-width: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 16px; line-height: 1.3; }
.hero-product-card__summary small { color: var(--ui-text-muted); font-size: 10px; line-height: 1.5; }
.hero-product-card__media { display: grid; align-content: end; min-height: 0; aspect-ratio: 4 / 3; border-radius: 11px; background: linear-gradient(145deg, var(--ui-action-soft), color-mix(in srgb, var(--ui-action) 16%, var(--ui-surface))); padding: 13px; }
.hero-product-card__media span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-product-card__media strong { color: var(--ui-text); font-size: 34px; line-height: 1; }
.hero-product-card__media small { color: var(--ui-text-muted); font-size: 10px; }
.hero-product-card__content { display: grid; align-content: center; min-width: 0; gap: 6px; }
.hero-product-card__content > span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-product-card__content h3 { margin: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 21px; line-height: 1.15; }
.hero-product-card__content p { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.hero-product-card__content > strong { color: var(--ui-text); font-size: 18px; }
.hero-product-card__action { align-self: end; justify-self: end; white-space: nowrap; }
.hero-product-card__card.is-idle { grid-template-columns: 1fr; }
.hero-product-card__card.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-product-card__card.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-product-card__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-product-card__status strong { color: var(--ui-text); font-size: 14px; }
.hero-product-card__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-tag { max-width: 980px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-tag__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-tag__rules { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 11px; }
.hero-tag__rules span { color: var(--ui-action); font-weight: 850; }
.hero-tag__rules b { border-radius: 999px; background: var(--ui-surface-muted); padding: 5px 8px; font-size: 10px; font-weight: 750; }
.hero-tag__article { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 16px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-tag__copy { display: grid; align-content: center; min-width: 0; gap: 7px; }
.hero-tag__copy > span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-tag__copy h3 { margin: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 21px; line-height: 1.2; }
.hero-tag__copy p { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.hero-tag__tags { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 7px; max-width: 250px; }
.hero-tag__article.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-tag__article.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-tag__tags.is-processing :deep(.ui-badge) { opacity: .72; transform: translateY(-1px); }
.hero-tag__status { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-tag__status strong { color: var(--ui-text); font-size: 14px; }
.hero-tag__status small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-badge { max-width: 920px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-badge__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-badge__order { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 16px; min-height: 150px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 18px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-badge__order-copy { display: grid; min-width: 0; gap: 6px; }
.hero-badge__order-copy > span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-badge__order-copy h3 { margin: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 22px; line-height: 1.2; }
.hero-badge__order-copy p { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.hero-badge__status { display: grid; justify-items: end; gap: 7px; min-width: 100px; }
.hero-badge__status > span { color: var(--ui-text-muted); font-size: 10px; font-weight: 750; }
.hero-badge__order.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-badge__order.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-badge__result { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-badge__result strong { color: var(--ui-text); font-size: 14px; }
.hero-badge__result small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-avatar { max-width: 920px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-avatar__board { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(16px, 3vw, 24px); }
.hero-avatar__comment { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 14px; min-height: 138px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 18px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-avatar__copy { display: grid; min-width: 0; gap: 6px; }
.hero-avatar__copy > span { color: var(--ui-action); font-size: 10px; font-weight: 850; }
.hero-avatar__copy h3 { margin: 0; overflow-wrap: anywhere; color: var(--ui-text); font-size: 22px; line-height: 1.2; }
.hero-avatar__copy p { margin: 0; color: var(--ui-text-muted); font-size: 11px; line-height: 1.5; }
.hero-avatar__comment.is-processing { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-avatar__comment.is-success { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-avatar__result { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 11px 13px; }
.hero-avatar__result small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-frontend { max-width: 1120px; }
.hero-frontend__workspace { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(270px, .8fr); gap: clamp(16px, 2.4vw, 26px); align-items: stretch; }
.hero-frontend__profile { display: grid; gap: 20px; min-width: 0; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(20px, 3vw, 30px); box-shadow: 0 20px 48px rgba(49, 62, 109, .12); transition: border-color .2s ease, box-shadow .2s ease, transform .2s ease; }
.hero-frontend__profile.is-processing { border-color: color-mix(in srgb, var(--ui-action) 58%, var(--ui-border)); box-shadow: 0 22px 52px color-mix(in srgb, var(--ui-action) 14%, transparent); transform: translateY(-2px); }
.hero-frontend__profile.is-success { border-color: color-mix(in srgb, var(--ui-success) 54%, var(--ui-border)); }
.hero-frontend__page-head, .hero-frontend__save-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.hero-frontend__page-head > div { display: grid; gap: 4px; }
.hero-frontend__page-head span, .hero-frontend__field > span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-frontend__page-head h3 { margin: 0; color: var(--ui-text); font-size: clamp(22px, 2.5vw, 30px); line-height: 1.2; }
.hero-frontend__identity { display: flex; align-items: center; gap: 13px; border-block: 1px solid var(--ui-border); padding-block: 16px; }
.hero-frontend__identity > div { display: grid; min-width: 0; gap: 3px; }
.hero-frontend__identity strong { color: var(--ui-text); font-size: 16px; }
.hero-frontend__identity small, .hero-frontend__field small { color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.hero-frontend__field { display: grid; gap: 8px; }
.hero-frontend__save-row { align-items: flex-end; }
.hero-frontend__local-status { display: flex; min-width: 0; align-items: center; gap: 8px; color: var(--ui-text-muted); font-size: 12px; font-weight: 700; }
.hero-frontend__local-status svg { flex: 0 0 auto; color: var(--ui-action); }
.hero-frontend__receipt { display: grid; align-content: start; gap: 16px; min-width: 0; border: 1px solid color-mix(in srgb, var(--ui-action) 18%, var(--ui-border)); border-radius: var(--ui-radius-card); background: color-mix(in srgb, var(--ui-action-soft) 52%, var(--ui-surface)); padding: clamp(18px, 2.5vw, 24px); }
.hero-frontend__receipt-head { display: grid; gap: 5px; }
.hero-frontend__receipt-head > span { color: var(--ui-action); font-size: 11px; font-weight: 850; letter-spacing: .06em; }
.hero-frontend__receipt-head > strong { color: var(--ui-text); font-size: 18px; }
.hero-frontend__receipt-head > small { color: var(--ui-text-muted); font-size: 12px; line-height: 1.55; }
.hero-frontend__handoffs { display: grid; gap: 9px; }
.hero-frontend__handoff { display: grid; grid-template-columns: 34px minmax(0, 1fr) 18px; align-items: center; gap: 10px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 10px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-frontend__handoff.is-active { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateX(3px); }
.hero-frontend__handoff.is-done { border-color: color-mix(in srgb, var(--ui-success) 52%, var(--ui-border)); }
.hero-frontend__handoff-icon { display: grid; width: 34px; height: 34px; place-items: center; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); color: var(--ui-action); }
.hero-frontend__handoff > div { display: grid; min-width: 0; gap: 2px; }
.hero-frontend__handoff small { color: var(--ui-text-muted); font-size: 10px; }
.hero-frontend__handoff strong { overflow-wrap: anywhere; color: var(--ui-text); font-size: 13px; }
.hero-frontend__handoff > svg { color: var(--ui-text-muted); }
.hero-frontend__receipt-result { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface); padding: 11px 12px; }
.hero-frontend__receipt-result span { color: var(--ui-action); font-size: 10px; font-weight: 800; }
.hero-frontend__receipt-result strong { color: var(--ui-text); font-size: 12px; line-height: 1.5; }
.hero-frontend__receipt-result.is-success { background: color-mix(in srgb, var(--ui-success) 10%, var(--ui-surface)); }
.hero-frontend__chain { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: center; gap: 8px; }
.hero-frontend__region { display: grid; gap: 6px; min-height: 125px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; transition: border-color .18s ease, background .18s ease, transform .18s ease; }
.hero-frontend__region.is-active { border-color: var(--ui-action); background: var(--ui-action-soft); transform: translateY(-2px); }
.hero-frontend__region.is-done { border-color: var(--ui-success); }
.hero-frontend__region span { color: var(--ui-action); font-size: 11px; font-weight: 700; }
.hero-frontend__region strong { color: var(--ui-text); font-size: 15px; }
.hero-frontend__region small { color: var(--ui-text-muted); line-height: 1.5; }
.hero-frontend__arrow { color: var(--ui-action); font-size: 22px; text-align: center; }
.hero-frontend__action { justify-self: center; }
.hero-control { max-width: 720px; background: linear-gradient(135deg, var(--ui-surface), var(--ui-surface-muted)); }
.hero-control.is-button-action { max-width: 860px; border: 0; background: transparent; padding: 0; box-shadow: none; }
.hero-control__surface { display: grid; gap: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(18px, 4vw, 30px); }
.hero-control.is-button-action .hero-control__surface { width: min(100%, 760px); margin: 0 auto; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: clamp(18px, 3vw, 26px); box-shadow: var(--ui-shadow-sm); }
.hero-control__context { display: grid; gap: 5px; }
.hero-control__context strong { color: var(--ui-text); font-size: 19px; font-weight: 800; }
.hero-control__context p { margin: 0; color: var(--ui-text-muted); line-height: 1.6; }
.hero-button-product { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: clamp(16px, 3vw, 28px); }
.hero-button-product__copy { display: grid; gap: 4px; min-width: 0; }
.hero-button-product__copy span { color: var(--ui-action); font-size: 11px; font-weight: 800; }
.hero-button-product__copy strong { color: var(--ui-text); font-size: clamp(20px, 2.4vw, 27px); }
.hero-button-product__copy small, .hero-button-product__action small { color: var(--ui-text-muted); font-size: 12px; }
.hero-button-product__price { color: var(--ui-text); font-size: 18px; white-space: nowrap; }
.hero-button-product__action { display: grid; justify-items: end; gap: 8px; }
.hero-button-feedback { display: flex; align-items: center; gap: 8px; min-height: 24px; margin: 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
.hero-button-feedback svg { flex: 0 0 auto; color: var(--ui-action); }
.hero-control__hint, .hero-range-value { color: var(--ui-text-muted); font-size: 12px; }
.hero-control__label { color: var(--ui-text); font-size: 12px; font-weight: 700; }
.hero-date-field { display: grid; gap: 10px; }
.hero-date-field :deep(.ui-button) { justify-self: start; }
.hero-toggle-row { border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 13px 14px; }
.hero-toggle-row span { display: grid; gap: 3px; }
.hero-toggle-row strong { color: var(--ui-text); font-size: 14px; }
.hero-toggle-row small { color: var(--ui-text-muted); font-size: 12px; }
.hero-upload-row { justify-content: flex-start; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; }
.hero-upload-row > span { display: grid; gap: 3px; }
.hero-form-fields { display: grid; gap: 10px; }
.hero-component-card { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-control); padding: 14px; }
.hero-component-card > div, .hero-link-row > span, .hero-business-row > div { display: grid; gap: 4px; }
.hero-avatar { display: grid; width: 38px; height: 38px; place-items: center; border-radius: 50%; background: var(--ui-action-soft); color: var(--ui-action); font-weight: 800; }
.hero-link-row, .hero-business-row, .hero-popover-row { border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 14px; }
.hero-popover-row__copy { display: grid; gap: 4px; min-width: 0; }
.hero-popover-panel { display: grid; gap: 5px; min-width: min(240px, calc(100vw - 32px)); padding: 14px; }
.hero-popover-panel strong { color: var(--ui-text); font-size: 14px; }
.hero-popover-panel span { color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
.hero-control__result { display: grid; gap: 4px; border-radius: var(--ui-radius-control); background: var(--ui-surface-muted); padding: 12px 14px; }
.hero-control__result strong { color: var(--ui-text); font-size: 14px; }
.hero-control__result span { color: var(--ui-text-muted); font-size: 12px; line-height: 1.5; }
.hero-link { display: grid; gap: 12px; max-width: 720px; padding: clamp(18px, 4vw, 28px); }
.hero-link__source { display: flex; align-items: center; justify-content: space-between; gap: 18px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius-card); background: var(--ui-surface); padding: 18px 20px; box-shadow: var(--ui-shadow-panel); }
.hero-link__source > span, .hero-link__destination > span { display: grid; gap: 3px; min-width: 0; }
.hero-link__source small, .hero-link__destination small { color: var(--ui-text-muted); font-size: 11px; font-weight: 700; }
.hero-link__source strong, .hero-link__destination strong { color: var(--ui-text); font-size: 17px; }
.hero-link__source :deep(.ui-link) { font-size: 16px; }
.hero-link__destination { display: flex; align-items: center; gap: 10px; border: 1px solid color-mix(in srgb, var(--ui-action) 28%, var(--ui-border)); border-radius: var(--ui-radius-control); background: var(--ui-action-soft); padding: 12px 14px; color: var(--ui-action); }
.hero-link__destination.is-success { border-color: color-mix(in srgb, var(--ui-success) 42%, var(--ui-border)); background: color-mix(in srgb, var(--ui-success) 10%, var(--ui-surface)); color: var(--ui-success); }
.hero-config-error { margin: 0 auto; max-width: 720px; border: 1px solid var(--ui-danger); border-radius: var(--ui-radius-card); background: var(--ui-surface-muted); padding: 18px; color: var(--ui-danger); }
@media (max-width: 720px) { .hero-html__grid, .hero-markdown__grid, .hero-css__grid, .hero-dom__board, .hero-frontend__workspace { grid-template-columns: 1fr; } .hero-frontend__chain { grid-template-columns: 1fr; } .hero-frontend__arrow { transform: rotate(90deg); } .hero-flex__items.is-success { flex-direction: row; } .hero-grid__items.is-processing, .hero-grid__items.is-success { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 420px) { .hero-frontend__page-head, .hero-frontend__save-row { align-items: flex-start; flex-direction: column; } .hero-frontend__save-row :deep(.ui-button) { width: 100%; } .hero-frontend__identity { align-items: flex-start; } }
@media (max-width: 480px) { .hero-scene { padding: 16px; } .hero-scene__header, .hero-state__action-row, .hero-link-row, .hero-business-row, .hero-popover-row, .hero-link__source { align-items: flex-start; flex-direction: column; } .hero-link-row :deep(.ui-link), .hero-business-row :deep(.ui-button), .hero-popover-row :deep(.ui-button), .hero-link__source :deep(.ui-link) { align-self: flex-start; } .hero-component-card { grid-template-columns: auto minmax(0, 1fr); } .hero-component-card :deep(.ui-button) { grid-column: 1 / -1; justify-self: start; } .hero-button-product { grid-template-columns: minmax(0, 1fr) auto; } .hero-button-product__price { grid-row: 2; } .hero-button-product__action { grid-column: 2; grid-row: 1 / span 2; } }
@media (max-width: 360px) { .hero-grid__items.is-processing, .hero-grid__items.is-success { grid-template-columns: 1fr; } }
@media (max-width: 720px) { .hero-responsive__items { grid-template-columns: repeat(2, minmax(0, 1fr)); } .hero-responsive__items.is-success { grid-template-columns: 1fr; } .hero-sidebar__layout.is-processing, .hero-sidebar__layout.is-success { grid-template-columns: 1fr; } }
@media (max-width: 420px) { .hero-responsive__items, .hero-responsive__items.is-processing, .hero-responsive__items.is-success { grid-template-columns: 1fr; } }
@media (max-width: 420px) { .hero-card-grid__items, .hero-card-grid__items.is-processing, .hero-card-grid__items.is-success { grid-template-columns: 1fr; } }
@media (max-width: 420px) { .hero-list__item { grid-template-columns: auto minmax(0, 1fr); } .hero-list__action { grid-column: 2; justify-self: start; } .hero-list__items.is-idle .hero-list__item { grid-template-columns: auto minmax(0, 1fr); } }
@media (max-width: 720px) { .hero-product-card__card { grid-template-columns: minmax(94px, .7fr) minmax(0, 1.3fr); } .hero-product-card__action { grid-column: 2; justify-self: start; } .hero-tag__article { grid-template-columns: 1fr; } .hero-tag__tags { justify-content: flex-start; max-width: none; } .hero-badge__order { grid-template-columns: 1fr; align-items: start; } .hero-badge__status { justify-items: start; } .hero-avatar__comment { grid-template-columns: auto minmax(0, 1fr); } .hero-avatar__comment :deep(.ui-badge) { grid-column: 2; justify-self: start; } }
@media (max-width: 420px) { .hero-tag__article { padding: 12px; } .hero-tag__copy h3 { font-size: 18px; } .hero-tag__tags { gap: 5px; } }
@media (max-width: 420px) { .hero-badge__board { padding: 12px; } .hero-badge__order { padding: 13px; } .hero-badge__order-copy h3 { font-size: 19px; } }
@media (max-width: 420px) { .hero-avatar__board { padding: 12px; } .hero-avatar__comment { gap: 10px; padding: 13px; } .hero-avatar__copy h3 { font-size: 19px; } }
@media (max-width: 420px) { .hero-statistic__board { padding: 12px; } }
@media (max-width: 420px) { .hero-product-card__card, .hero-product-card__card.is-idle { grid-template-columns: 1fr; } .hero-product-card__action { grid-column: auto; justify-self: start; } }
@media (max-width: 480px) { .hero-box-model__diagram { padding: 12px; } .hero-box-model__margin { padding: 12px; } .hero-box-model__border { border-width: 6px; padding: 10px; } .hero-box-model__padding { padding: 12px; } .hero-box-model__content { padding: 11px; } }
@media (max-width: 360px) { .hero-box-model__diagram.is-success .hero-box-model__margin { padding: 16px; } .hero-box-model__diagram.is-success .hero-box-model__padding { padding: 16px; } }
@media (max-width: 480px) { .hero-sidebar__layout.is-processing, .hero-sidebar__layout.is-success { gap: 8px; } .hero-sidebar__aside { padding: 11px; } .hero-sidebar__item { padding: 7px; } }
@media (prefers-reduced-motion: reduce) { .hero-code-line, .hero-frontend__region, .hero-flex__items, .hero-flex__item, .hero-grid__items, .hero-grid__item, .hero-responsive__items, .hero-responsive__item, .hero-box-model__diagram, .hero-box-model__margin, .hero-box-model__border, .hero-box-model__padding, .hero-box-model__content, .hero-sidebar__layout, .hero-sidebar__aside, .hero-sidebar__item, .hero-card-grid__items, .hero-card-grid__item, .hero-table__items, .hero-table__row, .hero-statistic__card, .hero-list__items, .hero-list__item, .hero-product-card__card, .hero-tag__article, .hero-tag__tags, .hero-badge__order, .hero-avatar__comment { transition: none; } }
</style>
