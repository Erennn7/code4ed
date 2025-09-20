import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI('AIzaSyCdJtJj4eHmFEGU2iyyiVrwlf4jrH3P45Q')

export interface ResumeStructuredData {
  personalInfo: {
    name: string
    email: string
    phone: string
    location: string
    linkedin?: string
    github?: string
    website?: string
  }
  professionalSummary: string
  experience: Array<{
    company: string
    position: string
    location?: string
    startDate: string
    endDate: string
    duration: string
    responsibilities: string[]
    achievements?: string[]
    technologies: string[]
  }>
  skills: {
    technical: string[]
    soft: string[]
    languages?: string[]
    frameworks?: string[]
    tools?: string[]
  }
  education: Array<{
    institution: string
    degree: string
    field: string
    graduationDate: string
    gpa?: string
    achievements?: string[]
  }>
  projects?: Array<{
    name: string
    description: string
    technologies: string[]
    url?: string
    github?: string
    highlights: string[]
  }>
  certifications?: Array<{
    name: string
    issuer: string
    date: string
    expiryDate?: string
  }>
  awards?: string[]
  languages?: Array<{
    language: string
    proficiency: string
  }>
}

export async function extractResumeWithGemini(extractedText: string): Promise<ResumeStructuredData> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `
You are an expert resume parser. Please analyze the following resume text and extract structured information in JSON format. Be precise and extract all available information.

Resume Text:
${extractedText}

Please extract and structure the information into the following JSON format:

{
  "personalInfo": {
    "name": "Full name",
    "email": "email@example.com",
    "phone": "phone number",
    "location": "city, state/country",
    "linkedin": "LinkedIn profile URL",
    "github": "GitHub profile URL",
    "website": "personal website URL"
  },
  "professionalSummary": "Professional summary or objective statement",
  "experience": [
    {
      "company": "Company name",
      "position": "Job title",
      "location": "Work location",
      "startDate": "Start date (MM/YYYY format)",
      "endDate": "End date (MM/YYYY or 'Present')",
      "duration": "Duration (e.g., '2 years 3 months')",
      "responsibilities": ["List of key responsibilities"],
      "achievements": ["List of achievements with metrics if available"],
      "technologies": ["Technologies, tools, frameworks used"]
    }
  ],
  "skills": {
    "technical": ["Technical skills"],
    "soft": ["Soft skills"],
    "languages": ["Programming languages"],
    "frameworks": ["Frameworks and libraries"],
    "tools": ["Tools and platforms"]
  },
  "education": [
    {
      "institution": "University/School name",
      "degree": "Degree type (Bachelor's, Master's, etc.)",
      "field": "Field of study",
      "graduationDate": "Graduation date (MM/YYYY)",
      "gpa": "GPA if mentioned",
      "achievements": ["Academic achievements, honors"]
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "description": "Project description",
      "technologies": ["Technologies used"],
      "url": "Project URL if available",
      "github": "GitHub repository if available",
      "highlights": ["Key highlights or achievements"]
    }
  ],
  "certifications": [
    {
      "name": "Certification name",
      "issuer": "Issuing organization",
      "date": "Date obtained",
      "expiryDate": "Expiry date if applicable"
    }
  ],
  "awards": ["List of awards and recognitions"],
  "languages": [
    {
      "language": "Language name",
      "proficiency": "Proficiency level (Native, Fluent, Intermediate, Basic)"
    }
  ]
}

Instructions:
1. Extract all available information from the text
2. If information is not available, omit the field or use empty arrays
3. For dates, use MM/YYYY format consistently
4. For durations, calculate based on start and end dates
5. Separate technical skills into appropriate categories (technical, languages, frameworks, tools)
6. Include metrics and numbers where available in achievements
7. Ensure all extracted information is accurate and directly from the resume
8. Return ONLY the JSON object, no additional text or formatting

JSON:
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    // Clean the response to extract only JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from AI response')
    }

    const structuredData = JSON.parse(jsonMatch[0])
    return structuredData as ResumeStructuredData
  } catch (error) {
    console.error('Error extracting resume with Gemini:', error)
    throw new Error(`Failed to parse resume with AI: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function generatePortfolioWithGemini(structuredData: ResumeStructuredData, userPreferences?: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `
You are an expert portfolio content writer. Create a comprehensive, professional, engaging portfolio based on the following structured resume data.

Structured Resume Data:
${JSON.stringify(structuredData, null, 2)}

User Preferences (if any):
${userPreferences || 'No specific preferences provided'}

CRITICAL REQUIREMENTS:
1. Generate COMPLETE content for ALL sections
2. Use ALL the data provided in the structured resume data
3. Do NOT truncate or abbreviate any sections
4. Ensure EVERY job experience is fully detailed
5. Include ALL skills, education, projects, and certifications
6. Create a comprehensive portfolio that showcases all aspects of the candidate

Please create a comprehensive portfolio in Markdown format with the following sections:

1. **Hero Section** - Compelling introduction with name and professional title
2. **About Me** - Engaging narrative that tells their professional story (2-3 paragraphs)
3. **Professional Experience** - COMPLETE work history with ALL jobs, achievements, and impact
4. **Skills & Technologies** - ALL skills organized by categories (Frontend, Backend, Tools, etc.)
5. **Projects** - ALL projects with descriptions and technologies (if available)
6. **Education** - COMPLETE academic background
7. **Certifications** - ALL certifications (if applicable)
8. **Contact Information**

CRITICAL FORMATTING REQUIREMENTS:
- For Experience section: Each job should be ONE complete entry, not repeated multiple times
- Format experience as: "**Job Title | Company Name** (Start Date - End Date)"
- List ALL achievements and responsibilities for each job as bullet points
- For Skills section: Group ALL skills by category (Frontend, Backend, Database, Tools & Platforms, Other)
- Format skills as: "**Category Name:** skill1, skill2, skill3" (NO duplicate category names)
- Use consistent Markdown formatting throughout
- Do NOT repeat the same job multiple times
- Do NOT create separate entries for each responsibility
- Do NOT duplicate category names in skills section
- INCLUDE ALL DATA from the structured resume
- For Education: Format as "**Degree** Institution • Year"
- For Projects: Format as "**Project Name** Description with bullet points for features"

Example Experience Format:
**Senior Software Engineer | TechCorp Inc.** (2022 - Present)
• Led development of customer-facing dashboard serving 50k+ daily active users
• Improved application performance by 50% through code optimization and caching strategies
• Implemented comprehensive testing suite reducing production bugs by 75%
• Mentored team of 4 junior developers and established code review processes
• Technologies: React, TypeScript, Node.js, PostgreSQL, AWS

**Software Engineer | StartupXYZ** (2020 - 2022)
• Built full-stack e-commerce platform from ground up using modern web technologies
• Developed reusable component library adopted across 3 product teams
• Implemented CI/CD pipelines reducing deployment time from hours to minutes
• Collaborated with designers to create pixel-perfect, responsive interfaces
• Technologies: React, JavaScript, Express.js, MongoDB, Docker

### Skills & Technologies Format Example:
**Frontend:** React, Vue.js, TypeScript, JavaScript, HTML5, CSS3
**Backend:** Node.js, Python, Express.js, FastAPI
**Database:** PostgreSQL, MongoDB, MySQL, Redis
**Tools & Platforms:** Git, Docker, AWS, Figma
**Other:** REST APIs, GraphQL, Testing, Agile

### Education Format Example:
**Master of Computer Science**  
Stanford University • 2018

**Bachelor of Software Engineering**  
UC Berkeley • 2016

Guidelines:
- Write in first person
- Make it engaging and professional
- Highlight achievements with metrics where available
- Use action verbs and strong language
- Include relevant keywords for the field
- Make it ATS-friendly
- Ensure consistency in tone and style
- Add compelling calls-to-action
- Structure with proper Markdown formatting
- AVOID REPETITION - each job should appear only once
- GENERATE COMPLETE CONTENT - do not truncate any sections

IMPORTANT: Generate the FULL portfolio content. Do not stop mid-section. Ensure all sections are complete and comprehensive.

Additional considerations based on user preferences:
${userPreferences ? `- Incorporate the user's specific preferences and requirements` : '- Focus on creating a balanced, comprehensive professional portfolio'}

Return the complete portfolio content in Markdown format. Ensure ALL sections are fully generated:
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('Error generating portfolio with Gemini:', error)
    throw new Error(`Failed to generate portfolio with AI: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function enhancePortfolioSection(
  sectionContent: string,
  sectionType: string,
  userPreferences?: string
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `
You are an expert content writer specializing in professional portfolios. Please enhance the following ${sectionType} section to make it more compelling and professional.

Current Content:
${sectionContent}

User Preferences:
${userPreferences || 'No specific preferences'}

Instructions:
1. Improve the language to be more engaging and professional
2. Add impact metrics where appropriate
3. Use strong action verbs
4. Ensure proper formatting
5. Make it ATS-friendly
6. Keep the factual information accurate
7. Match the tone to the section type

Return only the enhanced content in Markdown format:
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('Error enhancing portfolio section with Gemini:', error)
    return sectionContent // Return original content if enhancement fails
  }
}
