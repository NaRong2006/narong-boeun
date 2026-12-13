import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ExternalLink, X } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { Heading } from '../components/ui/Elements'
import { projects, type Project } from '../data/projects'
import mobile from '../assets/mobile.svg'
import web from '../assets/web.svg'
import inventory from '../assets/inventory.svg'
import mart from '../assets/mart.svg'

const artwork = { mobile, web, inventory, mart }

function Preview({ project }: { project: Project }) {
  const first = project.screenshots?.[0]
  return (
    <div className={'preview ' + project.id}>
      <img
        src={first?.src ?? artwork[project.id]}
        alt={first?.alt ?? 'Concept illustration for ' + project.title}
        loading="lazy"
        width="720"
        height="400"
      />
      {!first && <span>Concept mockup</span>}
    </div>
  )
}

function Stack({ project }: { project: Project }) {
  return (
    <ul className="badges">
      {project.stack.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Metadata({ project }: { project: Project }) {
  return (
    <div className="project-meta">
      {project.year && <span>{project.year}</span>}
      {project.status && <span className="status">{project.status}</span>}
    </div>
  )
}

function validUrl(url?: string) {
  if (!url) return false
  try {
    const { protocol, hostname } = new URL(url)
    return protocol === 'https:' && !/(^|\.)example\.(com|org|net)$/.test(hostname)
  } catch {
    return false
  }
}

function Details({ project, onDismiss }: { project: Project; onDismiss: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    const saved = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = saved
      dialog.close()
    }
  }, [])
  return (
    <dialog
      aria-labelledby="detail-heading"
      ref={modal}
      onCancel={onDismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss()
      }}
    >
      <div className="detail">
        <button className="icon-button close-dialog" aria-label="Close project details" onClick={onDismiss}>
          <X size={20} />
        </button>
        <Preview project={project} />
        <div className="detail-copy">
          <Metadata project={project} />
          <h2 id="detail-heading">{project.title}</h2>
          <p>{project.description}</p>
          <h3>Technology stack</h3>
          <Stack project={project} />
          <h3>Key features</h3>
          <ul className="feature-list">
            {project.features.map((f) => (
              <li key={f}>
                <Check size={15} />
                {f}
              </li>
            ))}
          </ul>
          {project.screenshots?.slice(1).map(({ src, alt }) => (
            <img src={src} alt={alt} key={src} loading="lazy" />
          ))}
          <div className="detail-links">
            {validUrl(project.repository) && (
              <a href={project.repository} target="_blank" rel="noreferrer" className="button secondary">
                <SiGithub aria-hidden /> GitHub Repository
              </a>
            )}
            {validUrl(project.demo) && (
              <a href={project.demo} target="_blank" rel="noreferrer" className="button primary">
                Live Demo <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null)
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <Heading label="03 / Work">Featured Projects</Heading>
        <div className="project-grid">
          {projects.map((project, index) => (
            <article key={project.id} className="project panel" data-reveal>
              <Preview project={project} />
              <div className="project-copy">
                <div className="flex justify-between items-center">
                  <span className="project-no">PROJECT 0{index + 1}</span>
                  <Metadata project={project} />
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <Stack project={project} />
                <button
                  aria-haspopup="dialog"
                  aria-label={'View project details for ' + project.title}
                  onClick={() => setSelected(project)}
                >
                  View Project Details <ArrowUpRight size={18} />
                </button>
              </div>
            </article>
          ))}
        </div>
        {selected && <Details project={selected} onDismiss={() => setSelected(null)} />}
      </div>
    </section>
  )
}
