import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

let layerSeed = 0
const layerStack = []
let scrollLockCount = 0
let previousBodyOverflow = ''
let previousBodyPaddingRight = ''

function lockBodyScroll() {
  if (typeof document === 'undefined') return
  if (scrollLockCount === 0) {
    previousBodyOverflow = document.body.style.overflow
    previousBodyPaddingRight = document.body.style.paddingRight
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth)
    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(window.getComputedStyle(document.body).paddingRight) || 0
      document.body.style.paddingRight = `${currentPadding + scrollbarWidth}px`
    }
    document.body.style.overflow = 'hidden'
  }
  scrollLockCount += 1
}

function unlockBodyScroll() {
  if (typeof document === 'undefined') return
  scrollLockCount = Math.max(0, scrollLockCount - 1)
  if (scrollLockCount === 0) {
    document.body.style.overflow = previousBodyOverflow
    document.body.style.paddingRight = previousBodyPaddingRight
  }
}

function focusableElements(root) {
  if (!root) return []
  return [...root.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter((element) => {
      if (element.hidden || element.getAttribute('aria-hidden') === 'true') return false
      const style = window.getComputedStyle(element)
      return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0
    })
}

export function useModalLayer({ props, emit, panel }) {
  const layerId = `ui-modal-layer-${++layerSeed}`
  const titleId = `${layerId}-title`
  const descriptionId = `${layerId}-description`
  const layerZIndex = ref(Number(props.zIndex) || 10000)
  let previousFocus = null
  let registered = false

  const isTopLayer = () => layerStack[layerStack.length - 1]?.id === layerId

  function requestClose(reason = 'programmatic') {
    if (props.loading) return
    emit('update:show', false)
    emit('close', reason)
  }

  function onKeydown(event) {
    if (!props.show || !isTopLayer()) return
    if (event.key === 'Escape' && props.closeOnEsc) {
      event.preventDefault()
      requestClose('escape')
      return
    }
    if (event.key !== 'Tab' || props.trapFocus === false) return
    const focusable = focusableElements(panel.value)
    if (!focusable.length) {
      event.preventDefault()
      panel.value?.focus()
      return
    }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!panel.value?.contains(document.activeElement)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  async function register() {
    if (registered || typeof document === 'undefined') return
    registered = true
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const baseZIndex = Number(props.zIndex) || 10000
    const topZIndex = layerStack[layerStack.length - 1]?.zIndex
    layerZIndex.value = topZIndex == null ? baseZIndex : Math.max(baseZIndex, topZIndex + 10)
    layerStack.push({ id: layerId, zIndex: layerZIndex.value })
    lockBodyScroll()
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    if (props.autoFocus !== false) {
      const autofocus = panel.value?.querySelector('[autofocus]')
      // 打开弹层时优先聚焦内容控件，避免关闭按钮因程序化聚焦立即显示焦点环。
      const firstContentControl = focusableElements(panel.value)
        .find((element) => !element.matches('button[aria-label="关闭"], button[aria-label="Close"]'))
      ;(autofocus || firstContentControl || panel.value)?.focus()
    }
  }

  function unregister({ restoreFocus = true } = {}) {
    if (!registered) return
    registered = false
    const index = layerStack.findIndex((layer) => layer.id === layerId)
    if (index >= 0) layerStack.splice(index, 1)
    if (typeof document !== 'undefined') document.removeEventListener('keydown', onKeydown)
    unlockBodyScroll()
    const focusTarget = previousFocus
    previousFocus = null
    if (restoreFocus && focusTarget?.isConnected) {
      nextTick(() => {
        if (!focusTarget.isConnected) return
        const style = window.getComputedStyle(focusTarget)
        if (style.display !== 'none' && style.visibility !== 'hidden') focusTarget.focus()
      })
    }
  }

  watch(() => props.show, (show) => {
    if (show) register()
    else unregister()
  }, { immediate: true })

  onBeforeUnmount(() => unregister({ restoreFocus: false }))

  return { titleId, descriptionId, layerZIndex, requestClose, isTopLayer }
}
