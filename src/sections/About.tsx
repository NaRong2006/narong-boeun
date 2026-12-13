import { useState } from 'react'
import { ChevronDown, Database, Layers3, Languages, Server, Smartphone, Terminal } from 'lucide-react'
import portrait from '../assets/boeun-narong.webp'
import { profile } from '../data/profile'
import { Heading, Tilt } from '../components/ui/Elements'

const areas = [
  {
    title: 'Full-Stack Development',
    icon: Layers3,
    detail: 'I connect responsive React interfaces to Laravel APIs for shopping and management workflows.',
  },
  {
    title: 'Mobile Development',
    icon: Smartphone,
    detail:
      'I build Flutter screens for browsing products, managing a cart and checking out with Bakong KHQR.',
  },
  {
    title: 'Backend Engineering',
    icon: Server,
    detail: 'I build REST APIs and work with Spring Security and JWT for sign-in and role-based access.',
  },
  {
    title: 'Database Management',
    icon: Database,
    detail:
      'I model product, stock and sales records in relational databases and use queries to support reporting.',
  },
]

export default function About() {
  const [opened, setOpened] = useState<number | null>(null)
  return (
    <section id="about" className="section">
      <div className="wrap">
        <div className="bio">
          <div className="portrait" data-reveal>
            <img
              src={portrait}
              alt="Boeun Narong in a black suit and navy tie"
              width="770"
              height="990"
              loading="lazy"
            />
            <div className="terminal">
              <div className="flex items-center gap-2">
                <Terminal size={15} /> narong@phnom-penh <span className="dots ml-auto">● ● ●</span>
              </div>
              <code>
                <span>$</span> whoami
                <br />
                {profile.name} <b>/</b> {profile.roles[0]}
                <br />
                <span>$</span> <i />
              </code>
            </div>
          </div>
          <div className="bio-content">
            <Heading label="01 / Profile">About Me</Heading>
            <div className="bio-text" data-reveal>
              {profile.about.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <div className="languages">
                <Languages size={20} className="accent" />
                {profile.languages.map((lang) => (
                  <span key={lang}>{lang}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="areas" data-reveal>
          {areas.map(({ title, icon: Icon, detail }, index) => (
            <Tilt className="area panel" key={title}>
              <button
                type="button"
                aria-expanded={opened === index}
                aria-controls={'area-' + index}
                onClick={() => setOpened(index === opened ? null : index)}
              >
                <span className="flex items-center justify-between">
                  <Icon size={24} className="accent" />
                  <ChevronDown size={17} />
                </span>
                {title}
              </button>
              <div id={'area-' + index} hidden={index !== opened}>
                {detail}
              </div>
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  )
}
