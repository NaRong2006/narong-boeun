export interface Project {
  id: 'mobile' | 'web' | 'inventory' | 'mart'
  title: string
  year?: string
  status?: string
  stack: string[]
  description: string
  features: string[]
  repository?: string
  demo?: string
  screenshots?: { src: string; alt: string }[]
}

export const projects: Project[] = [
  {
    id: 'mobile',
    title: 'E-Commerce Mobile Application',
    year: '2025',
    stack: ['Flutter', 'GetX', 'Laravel REST API', 'Bakong KHQR', 'Firebase'],
    description:
      'A mobile e-commerce application featuring product browsing, shopping cart management, checkout, payment integration, and order management.',
    features: [
      'Product browsing',
      'Shopping cart',
      'Checkout system',
      'Bakong KHQR payment integration',
      'Laravel REST API integration',
      'Firebase Authentication',
      'Cloud Firestore',
      'Order management',
    ],
    repository: 'https://github.com/NaRong2006/final_etec',
  },
  {
    id: 'web',
    title: 'Full-Stack Web Applications',
    year: '2024–Present',
    stack: ['React.js', 'Laravel', 'Tailwind CSS', 'Ant Design', 'MySQL'],
    description:
      'Responsive full-stack web applications for e-commerce and management-system workflows, combining modern frontend interfaces with reliable backend APIs.',
    features: [
      'Responsive user interfaces',
      'Administrative dashboards',
      'Reusable components',
      'CRUD management modules',
      'REST API integration',
      'JWT authentication',
      'Relational database integration',
    ],
    repository: 'https://github.com/NaRong2006/mini-store-front',
  },
  {
    id: 'inventory',
    title: 'Inventory Management System',
    stack: ['Microsoft Access', 'Oracle Database'],
    description:
      'A desktop inventory management application designed to manage products, sales, stock, and business operations.',
    features: [
      'Product management',
      'Sales management',
      'Stock management',
      'Role-based access',
      'CRUD operations',
      'Forms and reports',
      'Oracle database integration',
    ],
  },
  {
    id: 'mart',
    title: 'Mart Management System API',
    status: 'In Development',
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'Spring Security', 'JWT', 'Maven'],
    description:
      'A RESTful backend API for managing mart operations, including products, users, authentication, and authorization.',
    features: [
      'RESTful API architecture',
      'Product management',
      'User management',
      'Role-based access control',
      'JWT authentication',
      'Spring Security',
      'PostgreSQL integration',
    ],
  },
]
