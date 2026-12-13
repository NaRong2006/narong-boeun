import { GraduationCap, BookOpen, CodeXml, Check } from 'lucide-react'
import { education, qualities } from '../data/profile'
import { Heading } from '../components/ui/Elements'

const icons = [GraduationCap, BookOpen, CodeXml]
export default function Education() {
  return (
    <section id="education" className="section">
      <div className="wrap">
        <Heading label="04 / Learning">Education</Heading>
        <div className="learning">
          <ol className="timeline">
            {education.map(({ school, program, date, courses, note }, i) => {
              const Icon = icons[i] ?? GraduationCap
              return (
                <li key={school} data-reveal>
                  <span className="institution">
                    <Icon size={22} />
                  </span>
                  {date && <span className="period">{date}</span>}
                  <h3>{school}</h3>
                  <p>{program}</p>
                  {note && <small>{note}</small>}
                  {courses && (
                    <ul className="badges">
                      {courses.map((course) => (
                        <li key={course}>{course}</li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ol>
          <aside data-reveal className="qualities">
            <h3>Personal Qualities</h3>
            <ul>
              {qualities.map((q) => (
                <li key={q}>
                  <Check className="accent" size={17} />
                  {q}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
