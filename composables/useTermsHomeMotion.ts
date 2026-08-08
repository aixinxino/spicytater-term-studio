import type { Ref } from 'vue'

export function useTermsHomeMotion(root: Ref<HTMLElement | null>) {
  let cleanup: (() => void) | undefined

  onMounted(async () => {
    if (!root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ])
    gsap.registerPlugin(ScrollTrigger)
    const elements = [...root.value.querySelectorAll<HTMLElement>('[data-home-reveal]')]
    const context = gsap.context(() => {
      ScrollTrigger.batch(elements, {
        start: 'top 88%',
        once: true,
        onEnter: batch => gsap.fromTo(
          batch,
          { autoAlpha: .78, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: .5,
            stagger: .08,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          },
        ),
      })
    }, root.value)
    cleanup = () => context.revert()
  })

  onBeforeUnmount(() => cleanup?.())
}
