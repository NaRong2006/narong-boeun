import { useState } from 'react'
import { motion } from 'framer-motion'
import { skills } from '../data/skills'
import { Heading, Tilt } from '../components/ui/Elements'

export default function Skills({ still }: { still: boolean }) {
  const [filter, setFilter] = useState('All')
  return (
    <div className="wrap">
      <Heading label="02 / Toolkit">Technical Skills</Heading>
      <div className="filters" role="group" aria-label="Filter skills">
        {['All', ...skills.map((s) => s.filter)].map((label) => (
          <button type="button" key={label} aria-pressed={label === filter} onClick={() => setFilter(label)}>
            {label}
          </button>
        ))}
      </div>
      <div className={'skills-grid ' + (filter !== 'All' ? 'filtered' : '')} aria-live="polite">
        {skills
          .filter((s) => filter === 'All' || s.filter === filter)
          .map(({ title, items, filter: category }) => (
            <Tilt className="panel skill-group" key={category}>
              <h3>{title}</h3>
              <motion.ul
                initial={still ? false : 'start'}
                whileInView="end"
                viewport={{ once: true, amount: 0.08 }}
                variants={{ end: { transition: { staggerChildren: still ? 0 : 0.038 } } }}
              >
                {items.map(([label, Icon, color]) => (
                  <motion.li
                    key={label}
                    variants={{ start: { y: 6, opacity: 0.78 }, end: { y: 0, opacity: 1 } }}
                  >
                    <Icon aria-hidden size={22} style={{ color }} />
                    {label}
                  </motion.li>
                ))}
              </motion.ul>
            </Tilt>
          ))}
      </div>
    </div>
  )
}
