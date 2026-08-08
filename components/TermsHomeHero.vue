<template>
  <section class="terms-flat-hero" data-home-reveal>
    <div class="terms-flat-hero__copy">
      <div class="terms-flat-hero__kicker">
        VIBE CODING · EXPRESSION GUIDE
      </div>
      <h1>
        <span>把模糊想法</span>
        <span><em>变成准确需求</em></span>
      </h1>
      <p>
        看懂界面和编程里的常用概念，再补齐动作、状态、边界和验收结果。
        最后得到一段可以直接发给 Agent 的准确需求。
      </p>
      <div class="terms-flat-hero__actions">
        <UiButton to="/catalog" size="lg">选择我想做的内容</UiButton>
        <UiButton to="/input" size="lg" variant="secondary">看一个完整示例</UiButton>
      </div>
      <div class="terms-flat-hero__facts">
        <span><strong>听懂</strong> AI 刚提到的词</span>
        <span><strong>改写</strong> 说不清的需求</span>
        <span><strong>带走</strong> 可以直接使用的表达</span>
      </div>
    </div>

    <figure class="terms-flat-hero__visual">
      <img
        :src="heroAsset"
        alt="零散想法经过整理，变成 AI 可以执行的清晰要求"
        decoding="async"
        fetchpriority="high"
      />
    </figure>
  </section>
</template>

<script setup lang="ts">
import heroAsset from '~/assets/images/home/hero-expression-workspace.webp'

</script>
