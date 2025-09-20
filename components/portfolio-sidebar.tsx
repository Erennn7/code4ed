"use client"
import { Github, Linkedin, Mail, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PortfolioSidebarProps {
  name: string
  title: string
  summary: string
  activeSection: string
  onSectionChange: (section: string) => void
}

export function PortfolioSidebar({ name, title, summary, activeSection, onSectionChange }: PortfolioSidebarProps) {
  const sections = [
    { id: "about", label: "ABOUT" },
    { id: "experience", label: "EXPERIENCE" },
    { id: "projects", label: "PROJECTS" },
  ]

  return (
    <div className="fixed left-0 top-0 h-screen w-full max-w-md p-12 flex flex-col justify-between lg:sticky lg:top-0">
      <div>
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 text-balance">{name}</h1>
          <h2 className="text-xl font-medium text-foreground mb-4">{title}</h2>
          <p className="text-muted-foreground leading-relaxed text-balance">{summary}</p>
        </div>

        <nav className="space-y-4">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => onSectionChange(section.id)}
              className={`group flex items-center text-sm font-medium tracking-widest transition-all duration-200 ${
                activeSection === section.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div
                className={`h-px bg-current transition-all duration-200 mr-4 ${
                  activeSection === section.id ? "w-16" : "w-8 group-hover:w-12"
                }`}
              />
              {section.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex space-x-4">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <Github className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <Linkedin className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <Mail className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <ExternalLink className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
