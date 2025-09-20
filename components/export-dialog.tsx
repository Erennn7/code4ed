"use client"

import { useState } from "react"
import { Download, FileText, Globe, Database, Palette } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { exportPortfolio, type ExportOptions } from "@/lib/export-utils"
import type { PortfolioData } from "@/components/portfolio-templates"

interface ExportDialogProps {
  content: string
  portfolioData: PortfolioData
  disabled?: boolean
}

export function ExportDialog({ content, portfolioData, disabled }: ExportDialogProps) {
  const [format, setFormat] = useState<ExportOptions["format"]>("html")
  const [theme, setTheme] = useState<ExportOptions["theme"]>("modern")
  const [includeStyles, setIncludeStyles] = useState(true)
  const [isOpen, setIsOpen] = useState(false)

  const handleExport = () => {
    const options: ExportOptions = {
      format,
      theme,
      includeStyles,
    }

    exportPortfolio(content, portfolioData, options)
    setIsOpen(false)
  }

  const formatOptions = [
    {
      value: "html" as const,
      label: "HTML",
      description: "Web-ready HTML file with styling",
      icon: Globe,
      badge: "Recommended",
    },
    {
      value: "markdown" as const,
      label: "Markdown",
      description: "Plain text format for GitHub, blogs",
      icon: FileText,
      badge: null,
    },
    {
      value: "json" as const,
      label: "JSON",
      description: "Structured data for developers",
      icon: Database,
      badge: "Developer",
    },
  ]

  const themeOptions = [
    {
      value: "modern" as const,
      label: "Modern",
      description: "Gradient backgrounds, contemporary design",
    },
    {
      value: "classic" as const,
      label: "Classic",
      description: "Professional, traditional layout",
    },
    {
      value: "minimal" as const,
      label: "Minimal",
      description: "Clean, typography-focused design",
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button disabled={disabled} size="sm" className="gap-2">
          <Download className="w-4 h-4" />
          Export Portfolio
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Portfolio
          </DialogTitle>
          <DialogDescription>Choose your preferred format and styling options</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Export Format</Label>
            <RadioGroup value={format} onValueChange={(value) => setFormat(value as ExportOptions["format"])}>
              {formatOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-accent">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <option.icon className="w-4 h-4" />
                      <Label htmlFor={option.value} className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      {option.badge && (
                        <Badge variant={option.badge === "Recommended" ? "default" : "secondary"} className="text-xs">
                          {option.badge}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Theme Selection (only for HTML) */}
          {format === "html" && (
            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Theme Style
              </Label>
              <Select value={theme} onValueChange={(value) => setTheme(value as ExportOptions["theme"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {themeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div>
                        <div className="font-medium">{option.label}</div>
                        <div className="text-sm text-muted-foreground">{option.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Additional Options */}
          {format === "html" && (
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="include-styles" className="font-medium">
                  Include Inline Styles
                </Label>
                <p className="text-sm text-muted-foreground">Embed CSS for standalone HTML file</p>
              </div>
              <Switch id="include-styles" checked={includeStyles} onCheckedChange={setIncludeStyles} />
            </div>
          )}

          {/* Export Button */}
          <div className="flex gap-3 pt-4">
            <Button onClick={handleExport} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Export {format.toUpperCase()}
            </Button>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
