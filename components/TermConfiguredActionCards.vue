<template>
  <div class="configured-grid configured-grid--actions">
    <article v-for="card in cards" :key="card.id" class="configured-card">
      <header class="configured-card__header">
        <div class="configured-card__heading">
          <span v-if="card.eyebrow">{{ card.eyebrow }}</span>
          <strong>{{ card.title }}</strong>
        </div>
        <component :is="configuredDemoIcon(card.icon)" class="configured-card__header-icon" aria-hidden="true" />
      </header>

      <div class="configured-card__value" :class="{ 'is-active': actionActive(card.id) }">
        <strong>{{ actionValue(card, 'title') }}</strong>
        <span v-if="actionValue(card, 'detail')">{{ actionValue(card, 'detail') }}</span>
      </div>

      <button
        type="button"
        class="configured-action configured-action--secondary"
        :aria-pressed="actionActive(card.id)"
        @click="toggleActionCard(card.id)"
      >
        <component
          :is="configuredDemoIcon(actionActive(card.id) ? card.action?.activeIcon : card.action?.icon)"
          aria-hidden="true"
        />
        {{ actionActive(card.id) ? (card.action?.activeLabel || '已完成') : (card.action?.label || '执行操作') }}
      </button>
      <p class="configured-card__helper" aria-live="polite">
        {{ actionActive(card.id) ? (card.action?.activeResult || card.action?.result || card.helper || '') : (card.helper || '') }}
      </p>
    </article>
  </div>
</template>

<script setup lang="ts">
import type { ConfiguredDemoCard } from '~/types/term-configured-demo'
import { configuredDemoIcon } from '~/utils/term-configured-demo-icons'

const props = defineProps<{
  cards: ConfiguredDemoCard[]
}>()

const actionStates = reactive<Record<string, boolean>>({})

function actionActive(id: string) {
  return Boolean(actionStates[id])
}

function actionValue(card: ConfiguredDemoCard, key: 'title' | 'detail') {
  const active = actionActive(card.id)
  const value = card.value || {}
  if (key === 'title') return (active ? value.activeTitle : value.title) || card.title
  return (active ? value.activeDetail : value.detail) || ''
}

function toggleActionCard(id: string) {
  actionStates[id] = !actionStates[id]
}

function resetActions() {
  Object.keys(actionStates).forEach(key => delete actionStates[key])
}

watch(() => props.cards, resetActions, { deep: true })
</script>
