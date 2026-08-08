import { reactive, readonly } from 'vue'

const DEFAULT_DURATION = Object.freeze({
  success: 3600,
  info: 4200,
  warning: 4800,
  error: 5600,
  loading: 0,
})

const MAX_MESSAGES = 5
const MESSAGE_TYPES = new Set(Object.keys(DEFAULT_DURATION))
const state = reactive({ items: [] })
let messageSeed = 0

function normalizeContent(content) {
  if (content === null || content === undefined) return ''
  if (typeof content === 'string') return content
  if (typeof content === 'number' || typeof content === 'boolean') return String(content)
  return content?.message || content?.content || String(content)
}

function findMessage(id) {
  return state.items.find(item => item.id === id)
}

function clearTimer(item) {
  if (!item?.timer) return
  window.clearTimeout(item.timer)
  item.timer = null
}

export function removeAppMessage(id) {
  const index = state.items.findIndex(item => item.id === id)
  if (index < 0) return
  clearTimer(state.items[index])
  state.items.splice(index, 1)
}

function startTimer(item) {
  clearTimer(item)
  if (!item.duration || item.remaining <= 0) return
  item.startedAt = Date.now()
  item.timer = window.setTimeout(() => removeAppMessage(item.id), item.remaining)
}

export function pauseAppMessage(id) {
  const item = findMessage(id)
  if (!item || item.paused || !item.duration) return
  item.remaining = Math.max(0, item.remaining - (Date.now() - item.startedAt))
  item.paused = true
  clearTimer(item)
}

export function resumeAppMessage(id) {
  const item = findMessage(id)
  if (!item || !item.paused || !item.duration) return
  item.paused = false
  if (item.remaining <= 0) {
    removeAppMessage(id)
    return
  }
  startTimer(item)
}

function destroyAll() {
  state.items.forEach(clearTimer)
  state.items.splice(0)
}

function pushMessage(type, content, options = {}) {
  const normalizedType = MESSAGE_TYPES.has(type) ? type : 'info'
  const normalizedOptions = typeof options === 'number' ? { duration: options } : (options || {})
  const configuredDuration = normalizedOptions.duration ?? DEFAULT_DURATION[normalizedType]
  const duration = configuredDuration === 0
    ? 0
    : Math.max(1000, Number(configuredDuration) || DEFAULT_DURATION.info)
  const id = `app-message-${Date.now()}-${messageSeed += 1}`
  const item = {
    id,
    type: normalizedType,
    title: normalizeContent(normalizedOptions.title),
    content: normalizeContent(content),
    duration,
    remaining: duration,
    startedAt: Date.now(),
    paused: false,
    closable: normalizedOptions.closable !== false,
    timer: null,
  }

  state.items.push(item)
  while (state.items.length > MAX_MESSAGES) removeAppMessage(state.items[0].id)
  startTimer(item)

  return {
    id,
    destroy: () => removeAppMessage(id),
  }
}

function create(content, options = {}) {
  return pushMessage(options.type || 'info', content, options)
}

export const appMessageState = readonly(state)

export const appMessage = Object.freeze({
  success: (content, options) => pushMessage('success', content, options),
  error: (content, options) => pushMessage('error', content, options),
  warning: (content, options) => pushMessage('warning', content, options),
  info: (content, options) => pushMessage('info', content, options),
  loading: (content, options) => pushMessage('loading', content, options),
  create,
  destroy: removeAppMessage,
  destroyAll,
})

export function useMessage() {
  return appMessage
}
