import {
  SiJavascript,
  SiPhp,
  SiDart,
  SiC,
  SiCplusplus,
  SiReact,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiBootstrap,
  SiAntdesign,
  SiLaravel,
  SiSpringboot,
  SiSpringsecurity,
  SiJsonwebtokens,
  SiFlutter,
  SiGetx,
  SiFirebase,
  SiMysql,
  SiPostgresql,
  SiGit,
  SiGithub,
  SiPostman,
  SiAndroidstudio,
  SiApachemaven,
} from 'react-icons/si'
import { DiJava } from 'react-icons/di'
import { VscVscode } from 'react-icons/vsc'
import { Database, Cable, Cloud, Cylinder } from 'lucide-react'
import type { IconType } from 'react-icons'
import type { LucideIcon } from 'lucide-react'

interface Category {
  title: string
  filter: string
  items: [string, IconType | LucideIcon, string?][]
}
export const skills: Category[] = [
  {
    title: 'Programming Languages',
    filter: 'Languages',
    items: [
      ['Java', DiJava, '#ef783a'],
      ['PHP', SiPhp, '#8993be'],
      ['JavaScript', SiJavascript, '#ead748'],
      ['Dart', SiDart, '#48aeef'],
      ['SQL', Database],
      ['C', SiC, '#8aa7cf'],
      ['C++', SiCplusplus, '#679deb'],
    ],
  },
  {
    title: 'Frontend Development',
    filter: 'Frontend',
    items: [
      ['React.js', SiReact, '#58c8eb'],
      ['HTML5', SiHtml5, '#f3653c'],
      ['CSS3', SiCss, '#9b79f8'],
      ['Tailwind CSS', SiTailwindcss, '#42c6ed'],
      ['Bootstrap', SiBootstrap, '#ad87ff'],
      ['Ant Design', SiAntdesign, '#4d8fff'],
    ],
  },
  {
    title: 'Backend Development',
    filter: 'Backend',
    items: [
      ['Laravel', SiLaravel, '#ff5849'],
      ['Spring Boot', SiSpringboot, '#81ca59'],
      ['Spring Security', SiSpringsecurity, '#70bf4e'],
      ['RESTful APIs', Cable],
      ['JWT Authentication', SiJsonwebtokens, '#d190fd'],
    ],
  },
  {
    title: 'Mobile Development',
    filter: 'Mobile',
    items: [
      ['Flutter', SiFlutter, '#49bfff'],
      ['GetX', SiGetx, '#b687ff'],
      ['Firebase Authentication', SiFirebase, '#ffa236'],
      ['Cloud Firestore', Cloud, '#ffc653'],
    ],
  },
  {
    title: 'Databases',
    filter: 'Databases',
    items: [
      ['MySQL', SiMysql, '#64afd2'],
      ['PostgreSQL', SiPostgresql, '#78a4cc'],
      ['Oracle Database', Cylinder, '#ff625c'],
    ],
  },
  {
    title: 'Development Tools',
    filter: 'Tools',
    items: [
      ['Git', SiGit, '#ff724a'],
      ['GitHub', SiGithub],
      ['Postman', SiPostman, '#ff8353'],
      ['VS Code', VscVscode, '#49aefe'],
      ['Android Studio', SiAndroidstudio, '#71df98'],
      ['Maven', SiApachemaven, '#ff7795'],
    ],
  },
]
