import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function reveal() {
  gsap.registerPlugin(ScrollTrigger)
  const context = gsap.context(() => {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return
      gsap.from(element, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 96%', once: true },
      })
    })
  })
  let height = document.body.offsetHeight
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return
    height = document.body.offsetHeight
    // Updating individual start positions preserves in-flight anchor scrolling.
    ScrollTrigger.getAll().forEach((trigger) => trigger.refresh())
  })
  observer.observe(document.body)
  return () => {
    observer.disconnect()
    context.revert()
  }
}
