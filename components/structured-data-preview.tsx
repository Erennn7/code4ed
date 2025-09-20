import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type ResumeStructuredData } from '@/lib/gemini-ai'

interface StructuredDataPreviewProps {
  data: ResumeStructuredData
}

export function StructuredDataPreview({ data }: StructuredDataPreviewProps) {
  return (
    <div className="space-y-4">
      {/* Personal Info */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">{data.personalInfo.name}</CardTitle>
          <CardDescription>{data.professionalSummary}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {data.personalInfo.email && (
              <Badge variant="outline" className="text-xs">📧 {data.personalInfo.email}</Badge>
            )}
            {data.personalInfo.phone && (
              <Badge variant="outline" className="text-xs">📱 {data.personalInfo.phone}</Badge>
            )}
            {data.personalInfo.location && (
              <Badge variant="outline" className="text-xs">📍 {data.personalInfo.location}</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{data.experience?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Experience Entries</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{data.skills.technical?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Technical Skills</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{data.projects?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Projects</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{data.education?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Education</p>
          </CardContent>
        </Card>
      </div>

      {/* Top Skills */}
      {data.skills.technical && data.skills.technical.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Technical Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {data.skills.technical.slice(0, 8).map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {data.skills.technical.length > 8 && (
                <Badge variant="outline" className="text-xs">
                  +{data.skills.technical.length - 8} more
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Latest Experience */}
      {data.experience && data.experience.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Latest Experience</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-sm">{data.experience[0].position}</p>
                  <p className="text-xs text-muted-foreground">{data.experience[0].company}</p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {data.experience[0].duration}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {data.experience[0].responsibilities[0]}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
