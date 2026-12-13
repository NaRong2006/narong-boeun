import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { sections } from '../data/profile'
import { DownloadCv, Logo, Socials } from './ui/Elements'

function Links({ current, onNavigate }: { current?: string; onNavigate?: () => void }) {
  return sections.map((title) => {
    const id = title.toLowerCase()
    return (
      <a key={id} href={'#' + id} onClick={onNavigate} aria-current={current === id ? 'location' : undefined}>
        {title}
        {current === id && (
          <motion.span layoutId="active-link" transition={{ type: 'spring', stiffness: 390, damping: 36 }} />
        )}
      </a>
    )
  })
}

export function Navigation({
  active,
  light,
  toggleTheme,
}: {
  active: string
  light: boolean
  toggleTheme: () => void
}) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const dismiss = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  return (
    <header ref={header} className="navigation">
      <div className="scroll-progress" />
      <div className="nav-inner glass">
        <div onClickCapture={() => setOpen(false)}>
          <Logo />
        </div>
        <nav className="desktop-links" aria-label="Main">
          <Links current={active} />
        </nav>
        <div className="nav-controls flex items-center">
          <button
            className="icon-button theme"
            onClick={toggleTheme}
            aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' theme'}
          >
            {light ? <Moon size={19} /> : <Sun size={20} />}
          </button>
          <DownloadCv compact />
          <button
            className="menu-button icon-button"
            ref={toggle}
            aria-controls="mobile-nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            className="mobile-links glass"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <Links current={active} onNavigate={() => setOpen(false)} />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="wrap">
      <div className="footer-top">
        <Logo />
        <nav aria-label="Footer">
          <Links />
        </nav>
        <Socials />
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Boeun Narong</span>
        <span>Designed &amp; Developed by Boeun Narong.</span>
      </div>
    </footer>
  )
}
