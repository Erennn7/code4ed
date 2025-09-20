export interface PortfolioData {
  name: string
  summary: string
  email?: string
  phone?: string
  website?: string
  linkedin?: string
  github?: string
  experience?: Array<{
    title: string
    company: string
    duration: string
    description: string
    technologies?: string[]
  }>
  skills?: Array<{
    category: string
    items: string[]
  }>
  projects?: Array<{
    name: string
    description: string
    technologies: string[]
    url?: string
  }>
  education?: Array<{
    degree: string
    institution: string
    year: string
  }>
}
