import { useState, useCallback, useEffect, useMemo } from 'react'
import { useBlocker } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { useJobScraper } from '@/hooks/useJobScraper'
import { useTailorResume } from '@/hooks/useTailorResume'
import { usePersistedForm } from '@/hooks/usePersistedForm'
import { ApiError } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { ResultPanel } from '@/components/ResultPanel'
import { ErrorState } from '@/components/ErrorState'

function extractErrorMessage(error: Error): string {
  if (error instanceof ApiError && typeof error.data.error === 'string') {
    return error.data.error
  }
  return 'Failed to tailor resume. Please try again.'
}

function isValidUrl(url: string): boolean {
  return /^https?:\/\/.+/i.test(url.trim())
}

export default function TailorPage(): React.JSX.Element {
  const [resume, setResume] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [jobUrl, setJobUrl] = useState('')
  const [activeTab, setActiveTab] = useState('paste')
  const [initialized, setInitialized] = useState(false)

  const formData = useMemo(
    () => ({ resume, jobDescription, jobUrl, activeTab }),
    [resume, jobDescription, jobUrl, activeTab],
  )
  const { initialValues, clearDraft } = usePersistedForm(formData)

  // Restore draft on mount
  useEffect(() => {
    if (!initialized) {
      setResume(initialValues.resume)
      setJobDescription(initialValues.jobDescription)
      setJobUrl(initialValues.jobUrl)
      setActiveTab(initialValues.activeTab || 'paste')
      setInitialized(true)
    }
  }, [initialized, initialValues])

  const scraper = useJobScraper()
  const tailor = useTailorResume()

  const hasContent = resume.trim().length > 0 || jobDescription.trim().length > 0
  const shouldWarn = hasContent && !tailor.isSuccess

  // beforeunload warning
  useEffect(() => {
    if (!shouldWarn) return

    function handleBeforeUnload(e: BeforeUnloadEvent): void {
      e.preventDefault()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [shouldWarn])

  // In-app navigation warning
  useBlocker(({ currentLocation, nextLocation }) => {
    return shouldWarn && currentLocation.pathname !== nextLocation.pathname
  })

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

  function handleSubmit(): void {
    tailor.mutate(
      {
        original_resume: resume,
        job_description: jobDescription,
        job_url: jobUrl || undefined,
      },
      {
        onSuccess: () => {
          clearDraft()
        },
      },
    )
  }

  function handleReset(): void {
    setResume('')
    setJobDescription('')
    setJobUrl('')
    setActiveTab('paste')
    tailor.reset()
    clearDraft()
  }

  const autoResize = useCallback((e: React.FormEvent<HTMLTextAreaElement>): void => {
    const el = e.currentTarget
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 600) + 'px'
  }, [])

  const canSubmit = resume.trim().length > 0 && jobDescription.trim().length > 0 && !tailor.isPending

  const resumeWarning = resume.length > 0 && resume.length < 50
  const jobDescWarning = jobDescription.length > 0 && jobDescription.length < 50
  const urlWarning = jobUrl.length > 0 && !isValidUrl(jobUrl)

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
            onInput={autoResize}
            placeholder="Paste your resume here..."
            className="min-h-[300px]"
            readOnly={tailor.isPending}
          />
          <p className="text-sm text-muted-foreground">
            {resume.length} characters
          </p>
          {resumeWarning && (
            <p className="text-sm text-yellow-600 dark:text-yellow-400">Resume seems too short</p>
          )}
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
                onInput={autoResize}
                placeholder="Paste the job description here..."
                className="min-h-[300px]"
                readOnly={tailor.isPending}
              />
              {jobDescWarning && (
                <p className="text-sm text-yellow-600 dark:text-yellow-400">Job description seems too short</p>
              )}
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
                {urlWarning && (
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">URL must start with http:// or https://</p>
                )}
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
        onClick={handleSubmit}
      >
        {tailor.isPending ? (
          <>
            <Loader2 className="size-4 animate-spin mr-2" />
            Tailoring...
          </>
        ) : (
          'Tailor Resume'
        )}
      </Button>

      {/* Loading state */}
      {tailor.isPending && (
        <div className="mt-6 space-y-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-[200px] w-full" />
          <p className="text-sm text-muted-foreground text-center">
            This may take 15–30 seconds
          </p>
        </div>
      )}

      {/* Success — completed result */}
      {tailor.isSuccess && tailor.data.tailored_resume && (
        <div className="mt-6">
          <ResultPanel
            tailoredResume={tailor.data.tailored_resume}
            provider={tailor.data.provider}
            model={tailor.data.model}
            onReset={handleReset}
          />
        </div>
      )}

      {/* Success — but backend marked as failed */}
      {tailor.isSuccess && tailor.data.status === 'failed' && (
        <div className="mt-6">
          <ErrorState
            message={tailor.data.error_message ?? 'Tailoring failed'}
            onRetry={handleSubmit}
            onEdit={() => tailor.reset()}
          />
        </div>
      )}

      {/* HTTP error */}
      {tailor.isError && (
        <div className="mt-6">
          <ErrorState
            message={extractErrorMessage(tailor.error)}
            onRetry={handleSubmit}
            onEdit={() => tailor.reset()}
          />
        </div>
      )}
    </div>
  )
}
