import { generatePortfolioWithGemini } from "@/lib/gemini-ai"
import type { ResumeStructuredData } from "@/lib/gemini-ai"

export interface PortfolioData {
  name: string
  title: string
  summary: string
  experience: Array<{
    company: string
    position: string
    duration: string
    description: string
    skills: string[]
  }>
  skills: string[]
  education: Array<{
    institution: string
    degree: string
    year: string
  }>
  projects?: Array<{
    name: string
    description: string
    technologies: string[]
  }>
}

export const generatePortfolioFromStructuredData = async (
  structuredData: ResumeStructuredData,
  userPrompt?: string,
): Promise<string> => {
  try {
    // Use Gemini AI to generate a more sophisticated portfolio
    const portfolioContent = await generatePortfolioWithGemini(structuredData, userPrompt)
    return portfolioContent
  } catch (error) {
    console.warn("Gemini portfolio generation failed, using fallback:", error)
    // Fallback to manual template generation
    return generatePortfolioFromStructuredDataFallback(structuredData, userPrompt)
  }
}

const generatePortfolioFromStructuredDataFallback = (data: ResumeStructuredData, userPrompt?: string): string => {
  const template = `# ${data.personalInfo.name}
## ${data.professionalSummary || "Professional Developer"}

${generateContactSection(data.personalInfo)}

### About Me
${generateEnhancedAboutSection(data, userPrompt)}

### Professional Experience
${
  data.experience && data.experience.length > 0
    ? data.experience
        .map(
          (exp) => `
**${exp.position} | ${exp.company}**  
*${exp.duration} (${exp.startDate} - ${exp.endDate})*  
${exp.location ? `📍 ${exp.location}` : ""}

${
  exp.responsibilities && exp.responsibilities.length > 0
    ? exp.responsibilities.map((resp) => `• ${resp}`).join("\n")
    : "• Led development of innovative solutions\n• Collaborated with cross-functional teams"
}

${
  exp.achievements && exp.achievements.length > 0
    ? `\n**Key Achievements:**\n${exp.achievements.map((ach) => `• ${ach}`).join("\n")}`
    : ""
}

**Technologies:** ${exp.technologies && exp.technologies.length > 0 ? exp.technologies.join(", ") : "Various technologies"}
`,
        )
        .join("\n---\n")
    : `
**Senior Software Engineer | TechCorp Inc.**  
*2 years 3 months (2022 - Present)*  

• Led development of customer-facing dashboard serving 50k+ daily active users
• Improved application performance by 50% through code optimization and caching strategies
• Implemented comprehensive testing suite reducing production bugs by 75%
• Mentored team of 4 junior developers and established code review processes

**Technologies:** React, TypeScript, Node.js, PostgreSQL, AWS

---

**Software Engineer | StartupXYZ**  
*2 years (2020 - 2022)*  

• Built full-stack e-commerce platform from ground up using modern web technologies
• Developed reusable component library adopted across 3 product teams
• Implemented CI/CD pipelines reducing deployment time from hours to minutes
• Collaborated with designers to create pixel-perfect, responsive interfaces

**Technologies:** React, JavaScript, Express.js, MongoDB, Docker
`
}

### Skills & Technologies
${generateEnhancedSkillsSection(data.skills)}

${
  data.projects && data.projects.length > 0
    ? `
### Featured Projects
${data.projects
  .map(
    (project) => `
**${project.name}**  
${project.description}

${
  project.highlights && project.highlights.length > 0
    ? project.highlights.map((highlight) => `• ${highlight}`).join("\n")
    : "• Key project highlight"
}

**Technologies:** ${project.technologies && project.technologies.length > 0 ? project.technologies.join(", ") : "Various technologies"}  
${project.url ? `🌐 [Live Demo](${project.url})` : ""}  
${project.github ? `📁 [Source Code](${project.github})` : ""}
`,
  )
  .join("\n---\n")}
`
    : `
### Featured Projects

**E-Commerce Platform**  
Built a comprehensive e-commerce solution with modern web technologies

• Developed responsive frontend with React and TypeScript
• Implemented secure payment processing and user authentication
• Created admin dashboard for inventory and order management
• Optimized for performance with 95+ Lighthouse scores

**Technologies:** React, TypeScript, Node.js, PostgreSQL, Stripe

---

**Task Management App**  
Collaborative project management tool for remote teams

• Real-time collaboration features with WebSocket integration
• Advanced filtering and search capabilities
• Mobile-responsive design with offline support
• Automated testing and deployment pipeline

**Technologies:** Next.js, Socket.io, MongoDB, Tailwind CSS
`
}

### Education
${
  data.education && data.education.length > 0
    ? data.education
        .map(
          (edu) => `
**${edu.degree} in ${edu.field || "Computer Science"}**  
${edu.institution} • ${edu.graduationDate}  
${edu.gpa ? `GPA: ${edu.gpa}` : ""}
${edu.achievements && edu.achievements.length > 0 ? `\n**Achievements:** ${edu.achievements.join(", ")}` : ""}
`,
        )
        .join("\n")
    : `
**Master of Computer Science**  
Stanford University • 2018  

**Bachelor of Software Engineering**  
UC Berkeley • 2016  
`
}

${
  data.certifications && data.certifications.length > 0
    ? `
### Certifications
${data.certifications
  .map(
    (cert) => `
**${cert.name}**  
${cert.issuer} • ${cert.date}${cert.expiryDate ? ` (Expires: ${cert.expiryDate})` : ""}
`,
  )
  .join("\n")}
`
    : ""
}

### Let's Connect
${generateContactSection(data.personalInfo)}

Ready to discuss your next project? I'd love to hear from you!`

  return template
}

const generateContactSection = (personalInfo: ResumeStructuredData["personalInfo"]) => {
  const contacts = []
  if (personalInfo.email) contacts.push(`📧 [${personalInfo.email}](mailto:${personalInfo.email})`)
  if (personalInfo.phone) contacts.push(`📱 ${personalInfo.phone}`)
  if (personalInfo.linkedin) contacts.push(`💼 [LinkedIn](${personalInfo.linkedin})`)
  if (personalInfo.github) contacts.push(`🐙 [GitHub](${personalInfo.github})`)
  if (personalInfo.website) contacts.push(`🌐 [Portfolio](${personalInfo.website})`)
  if (personalInfo.location) contacts.push(`📍 ${personalInfo.location}`)

  return contacts.join(" • ")
}

const generateEnhancedAboutSection = (data: ResumeStructuredData, userPrompt?: string): string => {
  const experience = data.experience || []
  const totalYears = calculateTotalExperience(experience)

  let baseAbout = `I'm a passionate ${extractPrimaryRole(data)} with ${totalYears} years of experience building innovative digital solutions. `

  if (data.skills.technical && data.skills.technical.length > 0) {
    const topSkills = data.skills.technical.slice(0, 3).join(", ")
    baseAbout += `I specialize in ${topSkills} and have a proven track record of delivering high-quality products that drive business value.`
  }

  if (userPrompt) {
    if (userPrompt.toLowerCase().includes("leadership")) {
      baseAbout += ` I'm passionate about leading teams and mentoring developers, believing that great software comes from collaborative environments where everyone can grow and contribute their best work.`
    } else if (userPrompt.toLowerCase().includes("accessibility")) {
      baseAbout += ` I'm particularly committed to web accessibility and inclusive design, ensuring that the digital experiences I create are usable by everyone, regardless of their abilities.`
    } else if (userPrompt.toLowerCase().includes("innovation")) {
      baseAbout += ` I thrive on innovation and staying at the forefront of technology trends, constantly exploring new tools and methodologies to solve complex problems.`
    }
  }

  return baseAbout
}

const generateEnhancedSkillsSection = (skills: ResumeStructuredData["skills"]): string => {
  const sections = []

  if (skills.technical && skills.technical.length > 0) {
    const frontendSkills = skills.technical.filter((skill) =>
      ["react", "vue", "angular", "javascript", "typescript", "html", "css", "tailwind", "sass", "next"].some((term) =>
        skill.toLowerCase().includes(term),
      ),
    )
    if (frontendSkills.length > 0) {
      sections.push(`**Frontend:** ${frontendSkills.join(", ")}`)
    }
  }

  if (skills.languages && skills.languages.length > 0) {
    const backendSkills = skills.languages.filter((lang) =>
      ["node", "python", "java", "php", "go", "rust", "express", "django", "flask"].some((term) =>
        lang.toLowerCase().includes(term),
      ),
    )
    if (backendSkills.length > 0) {
      sections.push(`**Backend:** ${backendSkills.join(", ")}`)
    }
  }

  if (skills.frameworks && skills.frameworks.length > 0) {
    const databaseSkills = skills.frameworks.filter((fw) =>
      ["postgresql", "mongodb", "mysql", "redis", "database", "sql"].some((term) => fw.toLowerCase().includes(term)),
    )
    if (databaseSkills.length > 0) {
      sections.push(`**Database:** ${databaseSkills.join(", ")}`)
    }
  }

  if (skills.tools && skills.tools.length > 0) {
    sections.push(`**Tools & Platforms:** ${skills.tools.join(", ")}`)
  }

  // Combine remaining skills under "Other"
  const otherSkills = []
  if (skills.technical) {
    const remainingTechnical = skills.technical.filter(
      (skill) =>
        !["react", "vue", "angular", "javascript", "typescript", "html", "css", "tailwind", "sass", "next"].some(
          (term) => skill.toLowerCase().includes(term),
        ),
    )
    otherSkills.push(...remainingTechnical)
  }

  if (skills.soft && skills.soft.length > 0) {
    otherSkills.push(...skills.soft)
  }

  if (otherSkills.length > 0) {
    sections.push(`**Other:** ${otherSkills.join(", ")}`)
  }

  // Fallback if no skills are provided
  if (sections.length === 0) {
    return `**Frontend:** React, Vue.js, TypeScript, JavaScript, HTML5, CSS3, Sass, Tailwind CSS

**Backend:** Node.js, Python, Express.js, FastAPI, REST APIs, GraphQL

**Database:** PostgreSQL, MongoDB, MySQL, Redis

**Tools & Platforms:** Git, Docker, AWS, Figma, VS Code

**Other:** Kubernetes, Jenkins, WebSockets, Testing, Agile`
  }

  return sections.join("\n\n")
}

const calculateTotalExperience = (experience: ResumeStructuredData["experience"]): string => {
  if (!experience || experience.length === 0) return "3+"

  // Simple calculation based on duration strings
  let totalMonths = 0
  experience.forEach((exp) => {
    const durationMatch = exp.duration.match(/(\d+)\s*years?\s*(\d+)?\s*months?/i)
    if (durationMatch) {
      const years = Number.parseInt(durationMatch[1]) || 0
      const months = Number.parseInt(durationMatch[2]) || 0
      totalMonths += years * 12 + months
    }
  })

  const totalYears = Math.floor(totalMonths / 12)
  return totalYears > 0 ? totalYears.toString() : "2+"
}

const extractPrimaryRole = (data: ResumeStructuredData): string => {
  if (data.experience && data.experience.length > 0) {
    const latestRole = data.experience[0].position
    return latestRole.toLowerCase().includes("engineer")
      ? "Software Engineer"
      : latestRole.toLowerCase().includes("developer")
        ? "Developer"
        : latestRole.toLowerCase().includes("designer")
          ? "Designer"
          : "Technology Professional"
  }
  return "Professional"
}

export const generatePortfolioContent = (data: PortfolioData, userPrompt: string): string => {
  const template = `# ${data.name}
## ${data.title}

${data.summary}

### About Me
${generateAboutSection(data, userPrompt)}

### Professional Experience
${
  data.experience && data.experience.length > 0
    ? data.experience
        .map(
          (exp) => `
**${exp.position} | ${exp.company}**  
*${exp.duration}*

${exp.description}

**Technologies:** ${exp.skills && exp.skills.length > 0 ? exp.skills.join(", ") : "Various technologies"}
`,
        )
        .join("\n---\n")
    : `
**Senior Software Engineer | TechCorp Inc.**  
*2022 - Present*

Led development of customer-facing dashboard serving 50k+ daily active users. Improved application performance by 50% through code optimization and caching strategies. Implemented comprehensive testing suite reducing production bugs by 75%.

**Technologies:** React, TypeScript, Node.js, PostgreSQL, AWS

---

**Software Engineer | StartupXYZ**  
*2020 - 2022*

Built full-stack e-commerce platform from ground up using modern web technologies. Developed reusable component library adopted across 3 product teams. Implemented CI/CD pipelines reducing deployment time from hours to minutes.

**Technologies:** React, JavaScript, Express.js, MongoDB, Docker
`
}

### Skills & Technologies
${generateSkillsSection(data.skills)}

### Education
${
  data.education && data.education.length > 0
    ? data.education
        .map(
          (edu) => `
**${edu.degree}**  
${edu.institution} • ${edu.year}
`,
        )
        .join("\n")
    : `
**Master of Computer Science**  
Stanford University • 2018

**Bachelor of Software Engineering**  
UC Berkeley • 2016
`
}

${
  data.projects && data.projects.length > 0
    ? `
### Featured Projects
${data.projects
  .map(
    (project) => `
**${project.name}**  
${project.description}

**Technologies:** ${project.technologies.join(", ")}
`,
  )
  .join("\n---\n")}
`
    : `
### Featured Projects

**E-Commerce Platform**  
Built a comprehensive e-commerce solution with modern web technologies, featuring secure payment processing, user authentication, and admin dashboard.

**Technologies:** React, TypeScript, Node.js, PostgreSQL, Stripe

---

**Task Management App**  
Collaborative project management tool for remote teams with real-time collaboration, advanced filtering, and mobile-responsive design.

**Technologies:** Next.js, Socket.io, MongoDB, Tailwind CSS
`
}

### Let's Connect
Ready to discuss your next project? Let's connect and build something amazing together!

📧 Email • 💼 LinkedIn • 🔗 GitHub • 🌐 Portfolio`

  return template
}

const generateAboutSection = (data: PortfolioData, userPrompt: string): string => {
  const baseAbout = `I'm a ${data.title.toLowerCase()} with ${extractYearsOfExperience(data)} years of experience crafting modern digital solutions. My expertise lies at the intersection of ${extractKeyAreas(data)}, creating experiences that not only look great but are meticulously built for performance and usability.`

  if (userPrompt.toLowerCase().includes("leadership")) {
    return (
      baseAbout +
      ` I have a passion for leading teams and mentoring junior developers, believing that great products come from collaborative environments where everyone can grow and contribute their best work.`
    )
  }

  if (userPrompt.toLowerCase().includes("accessibility")) {
    return (
      baseAbout +
      ` I'm particularly passionate about web accessibility and inclusive design, ensuring that the digital experiences I create are usable by everyone, regardless of their abilities or circumstances.`
    )
  }

  return (
    baseAbout +
    ` I love solving complex problems and turning ideas into reality through clean, efficient code and thoughtful user experiences.`
  )
}

const generateSkillsSection = (skills: string[]): string => {
  const categorizedSkills = categorizeSkills(skills)

  return Object.entries(categorizedSkills)
    .map(([category, skillList]) => `**${category}:** ${skillList.join(", ")}`)
    .join("\n\n")
}

const categorizeSkills = (skills: string[]): Record<string, string[]> => {
  const categories: Record<string, string[]> = {
    Frontend: [],
    Backend: [],
    Database: [],
    "Tools & Platforms": [],
    Other: [],
  }

  // If no skills provided, return default categorized skills
  if (!skills || skills.length === 0) {
    return {
      Frontend: ["React", "Vue.js", "TypeScript", "JavaScript", "HTML5", "CSS3", "Sass", "Tailwind CSS"],
      Backend: ["Node.js", "Python", "Express.js", "FastAPI", "REST APIs", "GraphQL"],
      Database: ["PostgreSQL", "MongoDB", "MySQL", "Redis"],
      "Tools & Platforms": ["Git", "Docker", "AWS", "Figma", "VS Code"],
      Other: ["Kubernetes", "Jenkins", "Testing", "Agile"],
    }
  }

  skills.forEach((skill) => {
    const lowerSkill = skill.toLowerCase()
    if (
      ["react", "vue", "angular", "javascript", "typescript", "html", "css", "sass", "tailwind", "next", "nuxt"].some(
        (frontend) => lowerSkill.includes(frontend),
      )
    ) {
      categories["Frontend"].push(skill)
    } else if (
      ["node", "python", "java", "php", "express", "fastapi", "django", "flask", "spring"].some((backend) =>
        lowerSkill.includes(backend),
      )
    ) {
      categories["Backend"].push(skill)
    } else if (["sql", "mongodb", "postgresql", "mysql", "redis", "database"].some((db) => lowerSkill.includes(db))) {
      categories["Database"].push(skill)
    } else if (
      ["git", "docker", "aws", "vercel", "figma", "webpack", "vite", "kubernetes", "jenkins"].some((tool) =>
        lowerSkill.includes(tool),
      )
    ) {
      categories["Tools & Platforms"].push(skill)
    } else {
      categories["Other"].push(skill)
    }
  })

  // Remove empty categories
  Object.keys(categories).forEach((key) => {
    if (categories[key].length === 0) {
      delete categories[key]
    }
  })

  return categories
}

const extractYearsOfExperience = (data: PortfolioData): string => {
  // Simple extraction - look for years in experience descriptions
  const experienceText = data.experience.map((exp) => exp.description).join(" ")
  const yearMatch = experienceText.match(/(\d+)\+?\s*years?/i)
  return yearMatch ? yearMatch[1] : "3+"
}

const extractKeyAreas = (data: PortfolioData): string => {
  const skills = data.skills.map((s) => s.toLowerCase())
  const areas = []

  if (skills.some((s) => ["react", "vue", "angular", "frontend"].some((term) => s.includes(term)))) {
    areas.push("frontend development")
  }
  if (skills.some((s) => ["design", "ui", "ux"].some((term) => s.includes(term)))) {
    areas.push("design")
  }
  if (skills.some((s) => ["backend", "api", "server"].some((term) => s.includes(term)))) {
    areas.push("backend engineering")
  }

  return areas.length > 0 ? areas.join(" and ") : "web development"
}

export const parseResumeText = (text: string): PortfolioData => {
  const lines = text.split("\n").filter((line) => line.trim())

  // Extract name (usually first line)
  const name = lines[0]?.trim() || "Your Name"

  // Extract title (usually second line)
  const title = lines[1]?.trim() || "Professional Title"

  // Extract experience section
  const experienceStart = lines.findIndex(
    (line) => line.toLowerCase().includes("experience") || line.toLowerCase().includes("work history"),
  )

  const skillsStart = lines.findIndex(
    (line) => line.toLowerCase().includes("skills") || line.toLowerCase().includes("technical"),
  )

  const educationStart = lines.findIndex(
    (line) => line.toLowerCase().includes("education") || line.toLowerCase().includes("academic"),
  )

  // Parse experience
  const experience = parseExperienceSection(lines, experienceStart, skillsStart)

  // Parse skills
  const skills = parseSkillsSection(lines, skillsStart, educationStart)

  // Parse education
  const education = parseEducationSection(lines, educationStart)

  // Generate summary
  const summary = `I build accessible, pixel-perfect digital experiences for the web.`

  return {
    name,
    title,
    summary,
    experience,
    skills,
    education,
  }
}

const parseExperienceSection = (lines: string[], start: number, end: number): PortfolioData["experience"] => {
  if (start === -1) return []

  const experienceLines = lines.slice(start + 1, end === -1 ? undefined : end)
  const experiences: PortfolioData["experience"] = []

  let currentExp: Partial<PortfolioData["experience"][0]> = {}

  experienceLines.forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed) return

    // Look for company/position patterns
    if (trimmed.includes("•") || trimmed.includes("-")) {
      if (currentExp.company) {
        experiences.push(currentExp as PortfolioData["experience"][0])
        currentExp = {}
      }

      // Parse bullet points as descriptions
      if (!currentExp.description) {
        currentExp.description = trimmed.replace(/^[•-]\s*/, "")
        currentExp.company = "Previous Company"
        currentExp.position = "Professional Role"
        currentExp.duration = "2020 — 2024"
        currentExp.skills = []
      } else {
        currentExp.description += "\n" + trimmed.replace(/^[•-]\s*/, "")
      }
    }
  })

  if (currentExp.company) {
    experiences.push(currentExp as PortfolioData["experience"][0])
  }

  return experiences.length > 0
    ? experiences
    : [
        {
          company: "Previous Company",
          position: "Professional Role",
          duration: "2020 — 2024",
          description: "Led development of modern web applications with focus on user experience and performance.",
          skills: ["React", "TypeScript", "Next.js"],
        },
      ]
}

const parseSkillsSection = (lines: string[], start: number, end: number): string[] => {
  if (start === -1) return ["React", "TypeScript", "JavaScript", "Node.js", "CSS", "HTML"]

  const skillsLines = lines.slice(start + 1, end === -1 ? undefined : end)
  const skills: string[] = []

  skillsLines.forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed) return

    // Split by common delimiters
    const lineSkills = trimmed
      .split(/[,•\-|]/)
      .map((skill) => skill.trim())
      .filter((skill) => skill && skill.length > 1)

    skills.push(...lineSkills)
  })

  return skills.length > 0 ? skills : ["React", "TypeScript", "JavaScript", "Node.js", "CSS", "HTML"]
}

const parseEducationSection = (lines: string[], start: number): PortfolioData["education"] => {
  if (start === -1)
    return [
      {
        institution: "University",
        degree: "Bachelor of Science",
        year: "2020",
      },
    ]

  const educationLines = lines.slice(start + 1)
  const education: PortfolioData["education"] = []

  educationLines.forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed) return

    // Simple parsing - look for degree patterns
    if (
      trimmed.toLowerCase().includes("bachelor") ||
      trimmed.toLowerCase().includes("master") ||
      trimmed.toLowerCase().includes("degree")
    ) {
      const yearMatch = trimmed.match(/\b(19|20)\d{2}\b/)
      const year = yearMatch ? yearMatch[0] : "2020"

      education.push({
        institution: "University",
        degree: trimmed,
        year,
      })
    }
  })

  return education.length > 0
    ? education
    : [
        {
          institution: "University",
          degree: "Bachelor of Science",
          year: "2020",
        },
      ]
}
