export const profile = {
  name: '',
  brand: '',
  brandPrompt: '',
  handle: '',
  legacyHandle: '',
  role: '',
  location: '',
  availability: '',
  summary: '',
  tagline: '',
  bio: [],
  email: '',
  github: '',
  website: '',
  avatarUrl: '',
  resumeUrl: '',
  seo: {},
}

export const navLinks = [
  { id: 'summary', label: 'Summary', href: '#summary', num: '00' },
  { id: 'experience', label: 'Experience', href: '#experience', num: '01' },
  { id: 'projects', label: 'Projects', href: '#projects', num: '02' },
  { id: 'certificates', label: 'Certificates', href: '#certificates', num: '03' },
  { id: 'contact', label: 'Contact', href: '#contact', num: '04' },
]

export const experience = []

export const languages = []

export const stats = []

export const socialLinks = []

export const skillCategories = []

export const certificates = []

export const projectCategories = ['All']

export const projects = []

export const notes = []

const portfolioData = {
  profile,
  navLinks,
  stats,
  experience,
  languages,
  socialLinks,
  skillCategories,
  certificates,
  projectCategories,
  projects,
  notes,
}

export default portfolioData
