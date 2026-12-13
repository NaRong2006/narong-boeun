import { useEffect, useState } from 'react'
import { sections } from '../data/profile'

export function usePagePosition() {
  const [active, setActive] = useState('home')

  useEffect(() => {
    const items = sections.map((title) => document.getElementById(title.toLowerCase())!)
    let frame = 0
    function measure() {
      frame = 0
      const height = document.documentElement.scrollHeight - window.innerHeight
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, height)))
      document.documentElement.style.setProperty('--progress', String(progress))
      const current = items.filter((item) => item.getBoundingClientRect().top < window.innerHeight * 0.36)
      setActive(progress > 0.998 ? 'contact' : (current.at(-1)?.id ?? 'home'))
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    const observer = new ResizeObserver(queue)
    observer.observe(document.body)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  return active
}

export function usePreferences() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light')
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [limited] = useState(() => {
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    return (
      !!device.connection?.saveData || (device.deviceMemory ?? 8) < 4 || (device.hardwareConcurrency || 8) < 4
    )
  })
  const still = paused || reduced || limited
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const theme = light ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#f5f9ff' : '#050914')
    try {
      localStorage.setItem('bn-theme', theme)
    } catch {
      /* Storage is optional. */
    }
  }, [light])

  useEffect(() => {
    document.documentElement.classList.toggle('still', still)
    if (still) return
    let cancelled = false
    let revert: (() => void) | undefined
    const load = () =>
      import('../utils/reveal').then(({ reveal }) => {
        if (!cancelled) revert = reveal()
      })
    if (window.scrollY > 0) load()
    else window.addEventListener('scroll', load, { once: true, passive: true })
    return () => {
      cancelled = true
      window.removeEventListener('scroll', load)
      revert?.()
    }
  }, [still])

  return { light, setLight, still, canAnimate: !limited && !reduced, setPaused }
}
