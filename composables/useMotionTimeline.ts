export function useMotionTimeline(root: Readonly<Ref<HTMLElement | null>>) {
  let context: { revert: () => void } | null = null

  onMounted(async () => {
    if (!root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { gsap } = await import('gsap')
    context = gsap.context(() => {
      gsap.from('[data-motion-word]', {
        opacity: 0,
        y: 30,
        rotate: () => gsap.utils.random(-4, 4),
        stagger: 0.08,
        duration: 0.7,
        ease: 'power3.out',
      })
      gsap.to('[data-motion-orbit]', {
        rotate: 360,
        duration: 30,
        ease: 'none',
        repeat: -1,
      })
    }, root.value)
  })

  onBeforeUnmount(() => context?.revert())
}
