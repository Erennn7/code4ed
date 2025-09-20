import { NextRequest, NextResponse } from 'next/server'
import { extractResumeWithGemini, type ResumeStructuredData } from '@/lib/gemini-ai'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are supported' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    
    // Try to extract text using pdf-parse (server-side)
    let extractedText = ''
    let pageCount = 1
    
    try {
      // Use dynamic import with proper error handling for pdf-parse
      const pdfParse = (await import('pdf-parse')).default
      const pdfData = await pdfParse(Buffer.from(arrayBuffer))
      extractedText = pdfData.text
      pageCount = pdfData.numpages
    } catch (pdfError) {
      console.warn('PDF parsing failed, trying fallback extraction:', pdfError)
      
      // Fallback: Try to extract any readable text from buffer
      try {
        const textContent = Buffer.from(arrayBuffer).toString('latin1')
        // Look for text patterns between PDF stream objects  
        const textMatches = textContent.match(/BT[\s\S]*?ET/g)
        if (textMatches) {
          extractedText = textMatches
            .map(match => match.replace(/BT|ET/g, ''))
            .join(' ')
            .replace(/[^\w\s@.-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
        }
        
        if (extractedText.length < 50) {
          throw new Error('Could not extract readable text')
        }
      } catch (fallbackError) {
        console.warn('Fallback extraction also failed:', fallbackError)
        return NextResponse.json({ 
          error: 'Unable to extract text from PDF. Please ensure the PDF contains readable text.',
          details: 'PDF parsing failed'
        }, { status: 400 })
      }
    }

    if (!extractedText || extractedText.trim().length < 50) {
      return NextResponse.json({ 
        error: 'No readable text found in PDF',
        extractedText: extractedText || '',
        suggestion: 'Please ensure your PDF contains searchable text (not just images)'
      }, { status: 400 })
    }

    // Get structured data from Gemini AI
    let structuredData: ResumeStructuredData | undefined
    try {
      structuredData = await extractResumeWithGemini(extractedText)
    } catch (geminiError) {
      console.warn('Gemini AI extraction failed:', geminiError)
      // Return the basic extracted text even if Gemini fails
    }

    // Extract basic sections
    const sections = extractSections(extractedText)
    const confidence = determineConfidence(extractedText, structuredData)

    return NextResponse.json({
      success: true,
      data: {
        text: extractedText,
        sections,
        structuredData,
        metadata: {
          pageCount,
          fileSize: file.size,
          extractionTime: Date.now(), // Will be calculated on client
          confidence,
        },
      }
    })

  } catch (error) {
    console.error('PDF extraction error:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

const extractSections = (text: string) => {
  const sections: Record<string, string> = {}

  // Extract contact information (usually at the top)
  const contactMatch = text.match(/(.*@.*\.(com|org|net).*)/i)
  if (contactMatch) {
    sections.contact = contactMatch[0].trim()
  }

  // Extract summary/about section
  const summaryMatch = text.match(/(?:SUMMARY|ABOUT|PROFESSIONAL SUMMARY)([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i)
  if (summaryMatch) {
    sections.summary = summaryMatch[1].trim()
  }

  // Extract experience section
  const experienceMatch = text.match(
    /(?:EXPERIENCE|WORK EXPERIENCE|PROFESSIONAL EXPERIENCE)([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i,
  )
  if (experienceMatch) {
    sections.experience = experienceMatch[1].trim()
  }

  // Extract skills section
  const skillsMatch = text.match(
    /(?:SKILLS|TECHNICAL SKILLS|CORE COMPETENCIES|TECHNICAL EXPERTISE)([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i,
  )
  if (skillsMatch) {
    sections.skills = skillsMatch[1].trim()
  }

  // Extract education section
  const educationMatch = text.match(/(?:EDUCATION|ACADEMIC|LEARNING)([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i)
  if (educationMatch) {
    sections.education = educationMatch[1].trim()
  }

  // Extract projects section
  const projectsMatch = text.match(/(?:PROJECTS|NOTABLE PROJECTS|KEY PROJECTS)([\s\S]*?)(?=\n[A-Z]{2,}|\n\n[A-Z]|$)/i)
  if (projectsMatch) {
    sections.projects = projectsMatch[1].trim()
  }

  return sections
}

const determineConfidence = (text: string, structuredData?: ResumeStructuredData): "high" | "medium" | "low" => {
  if (!text || text.length < 100) return "low"
  
  if (structuredData) {
    // If we have structured data, check its completeness
    const hasPersonalInfo = structuredData.personalInfo?.name && structuredData.personalInfo?.email
    const hasExperience = structuredData.experience && structuredData.experience.length > 0
    const hasSkills = structuredData.skills && Object.keys(structuredData.skills).length > 0
    
    if (hasPersonalInfo && hasExperience && hasSkills) return "high"
    if (hasPersonalInfo || hasExperience) return "medium"
  }
  
  // Fallback to text-based confidence
  if (text.length > 1000 && text.includes('@')) return "medium"
  return "low"
}
