import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { useJobScraper } from '@/hooks/useJobScraper'
import { ApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function TailorPage(): React.JSX.Element {
  const [resume, setResume] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [jobUrl, setJobUrl] = useState('')
  const [activeTab, setActiveTab] = useState('paste')

  const scraper = useJobScraper()

  function handleFetch(): void {
    if (!jobUrl.trim()) return

    scraper.mutate(jobUrl, {
      onSuccess: (data) => {
        setJobDescription(data.text)
        setActiveTab('paste')
      },
      onError: (error) => {
        const message =
          error instanceof ApiError && typeof error.data.error === 'string'
            ? error.data.error
            : 'Failed to fetch job description'
        toast.error(message)
      },
    })
  }

  const canSubmit = resume.trim().length > 0 && jobDescription.trim().length > 0

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tailor Resume</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column — Resume */}
        <div className="space-y-2">
          <Label htmlFor="resume">Your Resume</Label>
          <Textarea
            id="resume"
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your resume here..."
            className="min-h-[300px]"
          />
          <p className="text-sm text-muted-foreground">
            {resume.length} characters
          </p>
        </div>

        {/* Right column — Job Description */}
        <div className="space-y-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="paste">Paste</TabsTrigger>
              <TabsTrigger value="url">From URL</TabsTrigger>
            </TabsList>

            <TabsContent value="paste" className="space-y-2 mt-2">
              <Label htmlFor="job-description">Job Description</Label>
              <Textarea
                id="job-description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="min-h-[300px]"
              />
            </TabsContent>

            <TabsContent value="url" className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label htmlFor="job-url">Job Posting URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="job-url"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    placeholder="https://example.com/jobs/..."
                  />
                  <Button
                    type="button"
                    onClick={handleFetch}
                    disabled={scraper.isPending}
                  >
                    {scraper.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      'Fetch'
                    )}
                  </Button>
                </div>
              </div>
              {jobDescription && (
                <div className="rounded-md border p-3 text-sm bg-muted/50 max-h-[250px] overflow-y-auto whitespace-pre-wrap">
                  {jobDescription}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Button
        className="w-full mt-6"
        disabled={!canSubmit}
      >
        Tailor Resume
      </Button>
    </div>
  )
}
