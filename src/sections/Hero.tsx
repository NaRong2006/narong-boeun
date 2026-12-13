import { useEffect, useState } from 'react'
import { ArrowDown, CodeXml, MapPin, Pause, Play } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { profile } from '../data/profile'
import avatar from '../assets/avatar.webp'
import { DownloadCv, MagneticLink, Socials } from '../components/ui/Elements'
import Core from '../components/three/Core'

function Role({ still }: { still: boolean }) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => setIndex((n) => (n + 1) % profile.roles.length), 4000)
    return () => clearInterval(timer)
  }, [still])

  return (
    <div className="role flex items-center">
      <CodeXml className="accent" size={23} aria-hidden />
      <span className="sr-only">{profile.roles.join(', ')}</span>
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={index}
          aria-hidden
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24 }}
        >
          {profile.roles[index]}
          <i />
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

interface HeroProps {
  still: boolean
  canAnimate: boolean
  toggleMotion: () => void
}
export default function Hero({ still, canAnimate, toggleMotion }: HeroProps) {
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="grid-field" />
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <div className="greeting flex items-center">
            <a href="#about" className="avatar" aria-label="About Boeun Narong">
              <img width="52" height="52" src={avatar} alt="Boeun Narong" />
            </a>
            <span className="eyebrow">Hello, I'm</span>
          </div>
          <h1>
            {profile.name}
            <span className="accent">.</span>
          </h1>
          <p className="tagline">Building Digital Experiences.</p>
          <Role still={still} />
          <p className="intro">{profile.intro}</p>
          <div className="hero-actions flex">
            <MagneticLink className="primary" href="#projects">
              Explore My Work <ArrowDown size={18} strokeWidth={2.3} />
            </MagneticLink>
            <DownloadCv />
          </div>
          <div className="hero-meta flex items-center">
            <Socials />
            <span className="separator" />
            <span className="location flex items-center gap-2">
              <MapPin size={17} />
              {profile.location}
            </span>
          </div>
        </div>
        <Core still={still} />
      </div>
      <div className="hero-foot wrap">
        <a href="#about" className="scroll-hint">
          <span className="mouse" /> Scroll down
        </a>
        {canAnimate && (
          <button
            className="motion-toggle icon-button"
            onClick={toggleMotion}
            title={still ? 'Resume motion' : 'Pause motion'}
            aria-label={still ? 'Resume motion' : 'Pause motion'}
          >
            {still ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>
    </section>
  )
}
