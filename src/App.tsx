import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { Navigation, Footer } from './components/Navigation'
import { usePagePosition, usePreferences } from './hooks/useExperience'
import Hero from './sections/Hero'
import About from './sections/About'
import Projects from './sections/Projects'
import Education from './sections/Education'
import Contact from './sections/Contact'

const Skills = lazy(() => import('./sections/Skills'))

export default function App() {
  const active = usePagePosition()
  const { light, setLight, still, canAnimate, setPaused } = usePreferences()
  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navigation active={active} light={light} toggleTheme={() => setLight(!light)} />
      <main id="main">
        <Hero still={still} canAnimate={canAnimate} toggleMotion={() => setPaused((p) => !p)} />
        <About />
        <section id="skills" className="section" aria-label="Technical skills">
          <Suspense fallback={<div className="wrap skills-loading">Loading skills…</div>}>
            <Skills still={still} />
          </Suspense>
        </section>
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
      {active !== 'home' && (
        <a className="back-top icon-button glass" href="#home" aria-label="Back to top">
          <ArrowUp size={19} />
        </a>
      )}
    </MotionConfig>
  )
}
