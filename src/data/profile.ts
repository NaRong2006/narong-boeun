export const profile = {
  name: 'Boeun Narong',
  location: 'Phnom Penh, Cambodia',
  email: 'boeunnarong2006@gmail.com',
  phone: '+855 96 33 28 458',
  github: 'https://github.com/NaRong2006',
  website: 'https://narong2006.github.io/narong-boeun/',
  cv: import.meta.env.BASE_URL + 'Boeun-Narong-CV.pdf',
  roles: ['Full-Stack Developer', 'Web Developer', 'Mobile App Developer', 'Backend Developer'],
  intro:
    'I build modern web applications, mobile experiences, and reliable backend systems that transform ideas into practical digital solutions.',
  about: [
    "I'm Boeun Narong, a passionate Full-Stack Developer and Year 4 Software Development student at Norton University, based in Phnom Penh, Cambodia.",
    'I enjoy transforming ideas into practical digital solutions through modern web technologies, mobile application development, and backend engineering.',
    'My experience includes building responsive web applications, mobile applications, RESTful APIs, authentication systems, payment integrations, and relational database systems.',
    'I am passionate about problem-solving, clean code, continuous learning, and creating reliable, user-friendly software. My goal is to grow as a professional software engineer while contributing to meaningful and innovative projects.',
  ],
  languages: ['Khmer (Native)', 'English (Moderate)'],
}

export const sections = ['Home', 'About', 'Skills', 'Projects', 'Education', 'Contact'] as const

export const education = [
  {
    school: 'Norton University',
    program: "Bachelor's Degree in Software Development",
    date: '2023–Present',
    note: 'Currently a Year 4 student.',
  },
  {
    school: 'Paññāsāstra University of Cambodia',
    program: 'Intensive English for Academic Purposes (IEAP)',
    date: '2023–2024',
    note: 'Completed',
  },
  {
    school: 'ETEC Center',
    program: 'Short Course Training',
    courses: [
      'Basic Programming with C/C++',
      'Object-Oriented Programming',
      'Web Development',
      'Mobile Development',
    ],
  },
]

export const qualities = [
  'Problem Solving',
  'Team Collaboration',
  'Time Management',
  'Attention to Detail',
  'Quick Learner',
  'Hardworking and Responsible',
]
