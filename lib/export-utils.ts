import type { PortfolioData } from "@/components/portfolio-templates"

export interface ExportOptions {
  format: "html" | "markdown" | "json" | "pdf"
  theme: "modern" | "classic" | "minimal" | "dark" | "creative"
  includeStyles: boolean
  includeAnimations: boolean
}

// Convert markdown to HTML with proper formatting
const convertMarkdownToHTML = (markdown: string): string => {
  const lines = markdown.split('\n')
  let html = ''
  let inList = false
  let currentSection = ''
  let inExperienceItem = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      html += '<br>'
      continue
    }

    // Handle headers
    if (trimmed.startsWith('# ')) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      if (inExperienceItem) {
        html += '</div>'
        inExperienceItem = false
      }
      const title = trimmed.replace(/^# /, '').trim()
      html += `<div class="hero-section"><h1>${title}</h1>`
      currentSection = 'hero'
      continue
    }

    if (trimmed.startsWith('## ')) {
      if (currentSection === 'hero') {
        const subtitle = trimmed.replace(/^## /, '').trim()
        html += `<h2>${subtitle}</h2></div>`
        currentSection = ''
      } else {
        if (inList) {
          html += '</ul>'
          inList = false
        }
        if (inExperienceItem) {
          html += '</div>'
          inExperienceItem = false
        }
        const subtitle = trimmed.replace(/^## /, '').trim()
        html += `<h2>${subtitle}</h2>`
      }
      continue
    }

    if (trimmed.startsWith('### ')) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      if (inExperienceItem) {
        html += '</div>'
        inExperienceItem = false
      }
      const heading = trimmed.replace(/^### /, '').trim()
      html += `<h3>${heading}</h3>`
      currentSection = heading.toLowerCase()
      
      // Add skills grid container for skills section
      if (currentSection.includes('skill') || currentSection.includes('technologies')) {
        html += '<div class="skills-grid">'
      }
      continue
    }

    // Handle horizontal rules (---)
    if (trimmed.startsWith('---')) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      if (inExperienceItem) {
        html += '</div>'
        inExperienceItem = false
      }
      continue // Skip the separator, we'll use CSS styling instead
    }

    // Handle experience entries (detect job titles)
    if (trimmed.startsWith('**') && (trimmed.includes('|') || trimmed.includes('•')) && 
        (currentSection.includes('experience') || currentSection.includes('professional'))) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      if (inExperienceItem) {
        html += '</div>'
      }
      
      let jobContent = trimmed.replace(/\*\*/g, '')
      
      // Handle different formats: "Title | Company" or "Title • Company"
      if (jobContent.includes('|')) {
        const parts = jobContent.split('|')
        if (parts.length >= 2) {
          const title = parts[0].trim()
          const company = parts[1].trim()
          html += `<div class="experience-item"><strong>${title} | ${company}</strong>`
          inExperienceItem = true
        }
      } else if (jobContent.includes('•')) {
        const parts = jobContent.split('•')
        if (parts.length >= 2) {
          const title = parts[0].trim()
          const company = parts[1].trim()
          html += `<div class="experience-item"><strong>${title} • ${company}</strong>`
          inExperienceItem = true
        }
      } else {
        html += `<div class="experience-item"><strong>${jobContent}</strong>`
        inExperienceItem = true
      }
      
      // Check if next line has duration/date info
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim()
        if (nextLine && (nextLine.includes('2023') || nextLine.includes('2022') || nextLine.includes('2021') || 
                        nextLine.includes('2020') || nextLine.includes('Present') || nextLine.startsWith('*'))) {
          html += `<br><em>${nextLine.replace(/^\*|\*$/g, '')}</em>`
          i++ // Skip the next line since we processed it
        }
      }
      continue
    }

    // Handle skills section with categories
    if ((currentSection.includes('skill') || currentSection.includes('technologies')) && trimmed.includes(':')) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      
      const parts = trimmed.split(':')
      if (parts.length === 2) {
        const category = parts[0].replace(/\*\*/g, '').trim()
        const skills = parts[1].trim()
        
        html += `<div class="skill-category">
                   <h4>${category}</h4>
                   <div class="skill-tags">`
        
        // Split skills by comma and create tags
        const skillList = skills.split(',').map(s => s.trim()).filter(s => s)
        skillList.forEach(skill => {
          html += `<span class="skill-tag">${skill}</span>`
        })
        
        html += `</div></div>`
        continue
      }
    }

    // Handle list items
    if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
      if (!inList) {
        html += '<ul>'
        inList = true
      }
      const content = trimmed.replace(/^[•-]\s*/, '').trim()
      html += `<li>${processInlineFormatting(content)}</li>`
      continue
    }

    // Handle italic lines (duration/date information)
    if (trimmed.startsWith('*') && trimmed.endsWith('*') && !trimmed.includes('**')) {
      const content = trimmed.replace(/^\*|\*$/g, '').trim()
      html += `<p><em>${content}</em></p>`
      continue
    }

    // Handle project/education entries
    if (trimmed.startsWith('*') && trimmed.endsWith('*') && trimmed.includes('*') && 
        (currentSection.includes('project') || currentSection.includes('education'))) {
      if (inList) {
        html += '</ul>'
        inList = false
      }
      const content = trimmed.replace(/^\*|\*$/g, '').trim()
      html += `<div class="experience-item"><strong>${content}</strong>`
      inExperienceItem = true
      continue
    }

    // Handle regular paragraphs
    if (inList) {
      html += '</ul>'
      inList = false
    }

    // Check if we're in an experience item and this might be closing it
    if ((trimmed.startsWith('**Technologies:**') || trimmed.startsWith('Technologies:')) && inExperienceItem) {
      const techContent = trimmed.replace(/^\*\*Technologies:\*\*\s*/, '').replace(/^Technologies:\s*/, '')
      html += `<p><strong>Technologies:</strong> ${techContent}</p></div>`
      inExperienceItem = false
      continue
    }

    // Regular paragraph
    const processedLine = processInlineFormatting(trimmed)
    if (processedLine) {
      html += `<p>${processedLine}</p>`
    }
  }

  // Clean up any open elements
  if (inList) {
    html += '</ul>'
  }
  if (inExperienceItem) {
    html += '</div>'
  }

  // Close skills grid if it was opened
  if (html.includes('<div class="skills-grid">') && (currentSection.includes('skill') || currentSection.includes('technologies'))) {
    html += '</div><!-- close skills-grid -->'
  }

  // Wrap contact section if detected
  if (html.includes('Let\'s Connect') || html.includes('Contact') || html.includes('📧') || html.includes('💼')) {
    // Find and wrap contact content - avoid duplication
    html = html.replace(
      /(### Let's Connect|### Contact)/g,
      '<div class="contact-section"><h3>Let\'s Connect</h3>'
    )
    
    // Wrap standalone contact text
    html = html.replace(
      /(Ready to discuss your next project\?[^<]+)/g,
      '<p>$1</p>'
    )
    
    // Close the contact section if it was opened
    if (html.includes('contact-section') && html.lastIndexOf('</div>') < html.lastIndexOf('contact-section')) {
      html += '</div>'
    }
  }

  return `<div class="content">${html}</div>`
}

const processInlineFormatting = (text: string): string => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
}

// Generate theme-based CSS styles
const generateThemeStyles = (theme: ExportOptions["theme"]): string => {
  const baseStyles = `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      background: #f8fafc;
    }

    .content {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .hero-section {
      text-align: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 8px;
    }

    .hero-section h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .hero-section h2 {
      font-size: 1.2rem;
      opacity: 0.9;
      font-weight: 400;
    }

    h2 {
      color: #1e293b;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 0.5rem;
      margin: 2rem 0 1rem 0;
      font-size: 1.5rem;
    }

    h3 {
      color: #475569;
      margin: 1.5rem 0 1rem 0;
      font-size: 1.2rem;
    }

    .experience-item {
      margin: 1.5rem 0;
      padding: 1rem;
      background: #f8fafc;
      border-left: 4px solid #667eea;
      border-radius: 4px;
    }

    .skills-grid {
      display: grid;
      gap: 1rem;
      margin: 1rem 0;
    }

    .skill-category {
      margin-bottom: 1rem;
    }

    .skill-category h4 {
      color: #1e293b;
      margin-bottom: 0.5rem;
    }

    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .skill-tag {
      background: #e2e8f0;
      color: #475569;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.875rem;
    }

    .contact-section {
      background: #f1f5f9;
      padding: 1.5rem;
      border-radius: 8px;
      margin-top: 2rem;
    }

    ul {
      margin: 1rem 0;
      padding-left: 1.5rem;
    }

    li {
      margin: 0.5rem 0;
    }

    p {
      margin: 0.75rem 0;
    }

    a {
      color: #667eea;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    code {
      background: #f1f5f9;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-family: 'Monaco', 'Menlo', monospace;
    }

    strong {
      color: #1e293b;
    }
  `

  return baseStyles
}

// Get content type for downloads
const getContentType = (format: string): string => {
  const types: Record<string, string> = {
    html: 'text/html',
    markdown: 'text/markdown',
    json: 'application/json',
    pdf: 'application/pdf'
  }
  return types[format] || 'text/plain'
}

// Export portfolio content in different formats
export const exportPortfolio = (
  content: string,
  data: PortfolioData,
  options: ExportOptions
) => {
  try {
    let exportContent = ""
    
    switch (options.format) {
      case "html":
        exportContent = generateHTML(content, options.theme, data)
        break
      case "markdown":
        exportContent = content
        break
      case "json":
        exportContent = JSON.stringify(data, null, 2)
        break
      default:
        throw new Error(`Unsupported format: ${options.format}`)
    }

    // Create and download file
    const blob = new Blob([exportContent], { type: getContentType(options.format) })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `portfolio.${options.format}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error("Export failed:", error)
  }
}

// Generate HTML with theme styling
export const generateHTML = (
  content: string,
  theme: ExportOptions["theme"],
  data: PortfolioData
): string => {
  const html = convertMarkdownToHTML(content)
  const styles = generateThemeStyles(theme)
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.name || 'Portfolio'} - Portfolio</title>
    <style>
        ${styles}
    </style>
</head>
<body>
    ${html}
</body>
</html>`
}

// Generate preview HTML for display
export const generatePreviewHTML = (
  content: string,
  theme: ExportOptions["theme"],
  data: PortfolioData
): string => {
  return generateHTML(content, theme, data)
}

// Open HTML preview in a new tab
export const openHTMLPreviewInNewTab = (
  content: string,
  theme: ExportOptions["theme"],
  data: PortfolioData
) => {
  const html = generateHTML(content, theme, data)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const newTab = window.open(url, '_blank')
  
  // Clean up the URL after a short delay
  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
  
  if (!newTab) {
    console.error('Failed to open new tab. Please check if popups are blocked.')
  }
}