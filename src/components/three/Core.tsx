import { Component, type ReactNode, lazy, Suspense, useEffect, useRef, useState, useCallback } from 'react'
import { Rotate3D } from 'lucide-react'

const Scene = lazy(() => import('./Scene'))
const base = import.meta.env.BASE_URL
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function supportsGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

export default function Core({ still }: { still: boolean }) {
  const surface = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState<boolean>()
  const [ready, setReady] = useState(false)
  const [inView, setInView] = useState(true)
  const onReady = useCallback(() => setReady(true), [])
  const onLost = useCallback(() => setAvailable(false), [])
  const interactive = !!available && ready && !still

  useEffect(() => {
    if (still) return
    const el = surface.current!
    // Wait until the processor is on screen before allocating the GPU context.
    let probe: Worker | undefined
    const start = () => {
      if (available !== undefined || probe) return
      if ('OffscreenCanvas' in window && 'Worker' in window) {
        try {
          probe = new Worker(new URL('./probe.worker.ts', import.meta.url), { type: 'module' })
          probe.onmessage = ({ data }) => setAvailable(data || supportsGL())
          probe.onerror = () => setAvailable(supportsGL())
          return
        } catch {
          /* Fall through to a main-thread check. */
        }
      }
      setAvailable(supportsGL())
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        const threshold = Math.min(0.8, (window.innerHeight / entry.boundingClientRect.height) * 0.9)
        if (entry.intersectionRatio >= threshold) start()
      },
      { threshold: [0, 0.25, 0.5, 0.8] },
    )
    observer.observe(el)
    el.addEventListener('pointerenter', start)
    return () => {
      probe?.terminate()
      observer.disconnect()
      el.removeEventListener('pointerenter', start)
    }
  }, [still, available])

  return (
    <div className="scene">
      <div
        ref={surface}
        className={'scene-surface' + (interactive ? ' interactive' : '')}
        role="img"
        tabIndex={interactive ? 0 : undefined}
        aria-label={
          'Floating layers of a blue glass processor with a code symbol.' +
          (interactive ? ' Drag or use left and right arrow keys to rotate.' : '')
        }
      >
        {!interactive && (
          <img
            src={base + 'core.webp'}
            srcSet={`${base}core-small.webp 760w, ${base}core.webp 1050w`}
            sizes="(max-width: 850px) 105vw, 51vw"
            fetchPriority="high"
            alt=""
            width="1050"
            height="1050"
          />
        )}
        {available && !still && (
          <SceneBoundary onError={onLost}>
            <Suspense fallback={null}>
              <Scene surface={surface} inView={inView} onReady={onReady} onLost={onLost} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      {interactive && (
        <span className="drag-hint">
          <Rotate3D size={15} /> Drag to rotate
        </span>
      )}
    </div>
  )
}
