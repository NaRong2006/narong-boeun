import { useRef, type PropsWithChildren, type ReactNode, type PointerEvent } from 'react'
import { Download, Mail } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { profile } from '../../data/profile'

export function Logo() {
  return (
    <a className="brand" href="#home" aria-label="BN. Boeun Narong home">
      <svg width="56" height="28" viewBox="0 0 64 30" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M1 0h13c10 0 12 10.5 6 14 8 3 5 15-5 15H1z M8 6v5.5h5.5a2.75 2.75 0 0 0 0-5.5zM8 17v6h6a3 3 0 0 0 0-6z"
        />
        <path d="M27 29V0h6.5L46 17V0h6.5v29H46L33.5 12v17z" />
        <circle cx="59.5" cy="25.5" r="3.5" fill="var(--sky)" />
      </svg>
    </a>
  )
}

export function Socials() {
  return (
    <div className="socials flex items-center gap-3">
      <a
        className="icon-button"
        href={profile.github}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub profile"
      >
        <SiGithub aria-hidden size={19} />
      </a>
      <a className="icon-button" href={'mailto:' + profile.email} aria-label="Email Boeun Narong">
        <Mail size={19} />
      </a>
    </div>
  )
}

export function MagneticLink({
  href,
  children,
  download,
  className = '',
}: PropsWithChildren<{ href: string; download?: boolean; className?: string }>) {
  const anchor = useRef<HTMLAnchorElement>(null)
  function move(event: PointerEvent) {
    if (
      !anchor.current ||
      event.pointerType !== 'mouse' ||
      document.documentElement.classList.contains('still')
    )
      return
    const { left, top, width, height } = anchor.current.getBoundingClientRect()
    anchor.current.style.translate =
      (event.clientX - left - width / 2) * 0.055 + 'px ' + (event.clientY - top - height / 2) * 0.12 + 'px'
  }
  return (
    <a
      ref={anchor}
      onPointerMove={move}
      onPointerLeave={() => anchor.current?.style.removeProperty('translate')}
      href={href}
      download={download}
      className={'button ' + className}
    >
      {children}
    </a>
  )
}

export function DownloadCv({ compact = false }) {
  return (
    <MagneticLink href={profile.cv} download className={compact ? 'nav-cv' : 'secondary'}>
      <Download size={compact ? 16 : 18} /> Download CV
    </MagneticLink>
  )
}

export function Heading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div data-reveal className="section-heading">
      <span className="eyebrow">{label}</span>
      <h2>
        {children}
        <span className="accent">.</span>
      </h2>
    </div>
  )
}

export function Tilt({ className, children }: PropsWithChildren<{ className: string }>) {
  function hover(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || document.documentElement.classList.contains('still')) return
    const el = event.currentTarget
    const bounds = el.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    el.style.transform =
      'perspective(850px) rotateX(' + -y * 5 + 'deg) rotateY(' + x * 5 + 'deg) translateY(-3px)'
  }
  return (
    <div
      className={'tilt ' + className}
      onPointerMove={hover}
      onPointerLeave={(e) => e.currentTarget.style.removeProperty('transform')}
    >
      {children}
    </div>
  )
}
