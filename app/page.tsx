"use client"

import type React from "react"

import { useState } from "react"
import { Upload, FileText, Sparkles, Eye, Wand2, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { extractTextFromPDF, validateExtraction, type ExtractionResult } from "@/lib/pdf-extractor"
import { parseResumeText, generatePortfolioContent, generatePortfolioFromStructuredData, type PortfolioData } from "@/components/portfolio-templates"
import { ExportDialog } from "@/components/export-dialog"
import { generatePreviewHTML, openHTMLPreviewInNewTab } from "@/lib/export-utils"
import { StructuredDataPreview } from "@/components/structured-data-preview"

export default function ResumePortfolioApp() {
  const [file, setFile] = useState<File | null>(null)
  const [prompt, setPrompt] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [extractionResult, setExtractionResult] = useState<ExtractionResult | null>(null)
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null)
  const [generatedPortfolio, setGeneratedPortfolio] = useState("")
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState("")
  const [previewTheme, setPreviewTheme] = useState<"modern" | "classic" | "minimal">("modern")
  const [extractionIssues, setExtractionIssues] = useState<string[]>([])

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0]
    if (uploadedFile && uploadedFile.type === "application/pdf") {
      setFile(uploadedFile)
      setIsProcessing(true)
      setProgress(0)
      setCurrentStep("Extracting text from PDF...")
      setExtractionIssues([])

      try {
        setProgress(25)
        const result = await extractTextFromPDF(uploadedFile)
        setExtractionResult(result)

        setCurrentStep("Processing with AI...")
        setProgress(75)

        // Validate extraction quality
        const validation = validateExtraction(result)
        if (!validation.isValid) {
          setExtractionIssues(validation.issues)
        }

        setCurrentStep("Parsing resume content...")
        setProgress(90)

        const parsedData = parseResumeText(result.text)
        setPortfolioData(parsedData)

        setProgress(100)
        setCurrentStep("Ready to generate portfolio!")
      } catch (error) {
        console.error("Error processing PDF:", error)
        setCurrentStep("Error processing PDF. Please try again.")
        setExtractionIssues([error instanceof Error ? error.message : "Unknown error occurred"])
      } finally {
        setIsProcessing(false)
      }
    }
  }

  const generatePortfolio = async () => {
    if (!portfolioData && !extractionResult?.structuredData) return

    setIsProcessing(true)
    setProgress(0)

    const steps = [
      "Analyzing resume structure...",
      "Generating enhanced content with AI...",
      "Applying customization preferences...",
      "Optimizing portfolio sections...",
      "Finalizing portfolio...",
    ]

    try {
      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(steps[i])
        await new Promise((resolve) => setTimeout(resolve, 1000))
        setProgress((i + 1) * 20)
      }

      let portfolio = ''
      
      // Use structured data if available (preferred)
      if (extractionResult?.structuredData) {
        portfolio = await generatePortfolioFromStructuredData(extractionResult.structuredData, prompt)
      } else if (portfolioData) {
        // Fallback to basic portfolio generation
        portfolio = generatePortfolioContent(portfolioData, prompt)
      }

      setGeneratedPortfolio(portfolio)
      setCurrentStep("Portfolio generated successfully!")
    } catch (error) {
      console.error('Error generating portfolio:', error)
      setCurrentStep("Error generating portfolio. Please try again.")
      setExtractionIssues([error instanceof Error ? error.message : "Portfolio generation failed"])
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-balance">Portfolio Generator</h1>
              <p className="text-muted-foreground">Transform your resume into a stunning portfolio</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload Resume
                </CardTitle>
                <CardDescription>Upload your PDF resume to extract content and generate your portfolio</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-lg font-medium mb-2">{file ? file.name : "Choose PDF file"}</p>
                      <p className="text-muted-foreground">Drag and drop or click to browse</p>
                    </label>
                  </div>

                  {file && extractionResult && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 p-3 bg-accent rounded-lg">
                        <FileText className="w-4 h-4 text-accent-foreground" />
                        <span className="text-sm font-medium">{file.name}</span>
                        <Badge variant="secondary" className="ml-auto">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </Badge>
                      </div>

                      {/* Extraction Quality Indicator */}
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        {extractionResult.metadata.confidence === "high" ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-yellow-500" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">Extraction Quality</span>
                            <Badge
                              variant={extractionResult.metadata.confidence === "high" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {extractionResult.metadata.confidence}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {extractionResult.metadata.pageCount} pages • {extractionResult.text.length} characters •{" "}
                            {extractionResult.metadata.extractionTime}ms
                          </p>
                        </div>
                      </div>

                      {/* AI Processing Indicator */}
                      {extractionResult?.structuredData && (
                        <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
                          <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-purple-800">AI-Enhanced Processing</span>
                              <Badge variant="secondary" className="bg-purple-100 text-purple-700 text-xs">
                                Gemini 1.5 Flash
                              </Badge>
                            </div>
                            <p className="text-xs text-purple-600">
                              Structured data extracted using advanced AI parsing
                            </p>
                          </div>
                        </div>
                      )}
                      {extractionIssues.length > 0 && (
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <div className="space-y-1">
                              <p className="font-medium">Extraction Issues:</p>
                              <ul className="text-sm list-disc list-inside space-y-1">
                                {extractionIssues.map((issue, index) => (
                                  <li key={index}>{issue}</li>
                                ))}
                              </ul>
                            </div>
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  )}

                  {isProcessing && !generatedPortfolio && (
                    <div className="space-y-3">
                      <Progress value={progress} className="w-full" />
                      <p className="text-sm text-muted-foreground text-center">{currentStep}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="w-5 h-5" />
                  Customization Prompt
                </CardTitle>
                <CardDescription>Provide additional context or preferences for your portfolio</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="prompt">Additional Information</Label>
                    <Textarea
                      id="prompt"
                      placeholder="e.g., I want to emphasize my leadership experience and include my passion for accessibility. Make it professional but approachable..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="min-h-32 mt-2"
                    />
                  </div>

                  <Button
                    onClick={generatePortfolio}
                    disabled={(!portfolioData && !extractionResult?.structuredData) || isProcessing}
                    className="w-full"
                    size="lg"
                  >
                    {isProcessing ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                        Generating Portfolio...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate Portfolio
                      </>
                    )}
                  </Button>

                  {isProcessing && generatedPortfolio && (
                    <div className="space-y-2">
                      <Progress value={progress} className="w-full" />
                      <p className="text-sm text-muted-foreground text-center">{currentStep}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preview Section */}
          <div className="space-y-6">
            {extractionResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Extracted Content
                  </CardTitle>
                  <CardDescription>Text and sections extracted from your resume</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="sections" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="sections">Sections</TabsTrigger>
                      <TabsTrigger value="structured">AI Data</TabsTrigger>
                      <TabsTrigger value="raw">Raw Text</TabsTrigger>
                      <TabsTrigger value="parsed">Basic Parse</TabsTrigger>
                    </TabsList>
                    <TabsContent value="sections" className="mt-4">
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {Object.entries(extractionResult.sections).map(([section, content]) => (
                          <div key={section} className="p-3 bg-muted rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {section.toUpperCase()}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{content?.length || 0} characters</span>
                            </div>
                            <p className="text-sm line-clamp-3">{content}</p>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                    <TabsContent value="structured" className="mt-4">
                      {extractionResult?.structuredData ? (
                        <StructuredDataPreview data={extractionResult.structuredData} />
                      ) : (
                        <div className="bg-muted rounded-lg p-8 text-center">
                          <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                          <p className="text-muted-foreground">No AI-structured data available</p>
                          <p className="text-xs text-muted-foreground mt-2">Upload a PDF to see AI-powered data extraction</p>
                        </div>
                      )}
                    </TabsContent>
                    <TabsContent value="raw" className="mt-4">
                      <div className="bg-muted rounded-lg p-4 max-h-64 overflow-y-auto">
                        <pre className="text-sm whitespace-pre-wrap font-mono">{extractionResult.text}</pre>
                      </div>
                    </TabsContent>
                    <TabsContent value="parsed" className="mt-4">
                      {extractionResult?.structuredData ? (
                        <div className="bg-muted rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                          <div>
                            <strong>Name:</strong> {extractionResult.structuredData.personalInfo.name}
                          </div>
                          <div>
                            <strong>Email:</strong> {extractionResult.structuredData.personalInfo.email}
                          </div>
                          <div>
                            <strong>Experience:</strong> {extractionResult.structuredData.experience?.length || 0} positions
                          </div>
                          <div>
                            <strong>Technical Skills:</strong> {extractionResult.structuredData.skills.technical?.length || 0} skills identified
                          </div>
                          <div>
                            <strong>Education:</strong> {extractionResult.structuredData.education?.length || 0} entries
                          </div>
                          <div>
                            <strong>Projects:</strong> {extractionResult.structuredData.projects?.length || 0} projects
                          </div>
                          <div>
                            <strong>Certifications:</strong> {extractionResult.structuredData.certifications?.length || 0} certifications
                          </div>
                        </div>
                      ) : portfolioData ? (
                        <div className="bg-muted rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                          <div>
                            <strong>Name:</strong> {portfolioData.name}
                          </div>
                          <div>
                            <strong>Title:</strong> {portfolioData.title}
                          </div>
                          <div>
                            <strong>Experience:</strong> {portfolioData.experience.length} positions
                          </div>
                          <div>
                            <strong>Skills:</strong> {portfolioData.skills.length} skills identified
                          </div>
                          <div>
                            <strong>Education:</strong> {portfolioData.education.length} entries
                          </div>
                        </div>
                      ) : (
                        <div className="bg-muted rounded-lg p-4 text-center text-muted-foreground">
                          No parsed data available
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}

            {generatedPortfolio && portfolioData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Generated Portfolio
                    <ExportDialog content={generatedPortfolio} portfolioData={portfolioData} />
                  </CardTitle>
                  <CardDescription>Your customized portfolio based on the extracted content</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="markdown" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="markdown">Markdown</TabsTrigger>
                      <TabsTrigger value="preview">HTML Preview</TabsTrigger>
                      <TabsTrigger value="debug">Debug Info</TabsTrigger>
                    </TabsList>
                    <TabsContent value="markdown" className="mt-4">
                      <div className="bg-muted rounded-lg p-6 max-h-96 overflow-y-auto">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <div className="whitespace-pre-wrap font-mono text-sm">{generatedPortfolio}</div>
                        </div>
                      </div>
                    </TabsContent>
                    <TabsContent value="debug" className="mt-4">
                      <div className="bg-muted rounded-lg p-4 max-h-96 overflow-y-auto">
                        <div className="space-y-2 text-sm">
                          <div><strong>Portfolio Length:</strong> {generatedPortfolio.length} characters</div>
                          <div><strong>Lines Count:</strong> {generatedPortfolio.split('\n').length}</div>
                          <div><strong>Sections Found:</strong></div>
                          <ul className="list-disc list-inside ml-4 space-y-1">
                            {generatedPortfolio.match(/###\s+(.+)/g)?.map((section, index) => (
                              <li key={index}>{section.replace('### ', '')}</li>
                            ))}
                          </ul>
                          <div className="mt-4"><strong>Raw Content Preview (first 500 chars):</strong></div>
                          <div className="bg-background p-3 rounded text-xs font-mono whitespace-pre-wrap border">
                            {generatedPortfolio.substring(0, 500)}...
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                    <TabsContent value="preview" className="mt-4">
                      <div className="space-y-4">
                        <div className="flex gap-2 items-center justify-between flex-wrap">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant={previewTheme === "modern" ? "default" : "outline"}
                              onClick={() => setPreviewTheme("modern")}
                            >
                              Modern
                            </Button>
                            <Button
                              size="sm"
                              variant={previewTheme === "classic" ? "default" : "outline"}
                              onClick={() => setPreviewTheme("classic")}
                            >
                              Classic
                            </Button>
                            <Button
                              size="sm"
                              variant={previewTheme === "minimal" ? "default" : "outline"}
                              onClick={() => setPreviewTheme("minimal")}
                            >
                              Minimal
                            </Button>
                          </div>
                          <Button
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={() => openHTMLPreviewInNewTab(generatedPortfolio, previewTheme, portfolioData)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Open Full Preview
                          </Button>
                        </div>
                        
                        {/* Mini Preview */}
                        <div className="bg-muted rounded-lg p-4 text-center">
                          <div className="space-y-3">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mx-auto flex items-center justify-center">
                              <Eye className="w-8 h-8 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-medium text-lg mb-2">Portfolio Preview Ready</h3>
                              <p className="text-muted-foreground text-sm mb-4">
                                Click "Open Full Preview" to see your portfolio in a new tab with the {previewTheme} theme
                              </p>
                              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                <Badge variant="outline" className="text-xs">
                                  {previewTheme.charAt(0).toUpperCase() + previewTheme.slice(1)} Theme
                                </Badge>
                                <span>•</span>
                                <span>Full-screen view</span>
                                <span>•</span>
                                <span>Print-ready</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}

            {!extractionResult && !generatedPortfolio && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Portfolio Preview</h3>
                  <p className="text-muted-foreground text-center">
                    Upload your resume to see the generated portfolio here
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
