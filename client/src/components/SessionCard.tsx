import { useState } from 'react'
import { ChevronDown, ChevronUp, Copy, Check, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { TailoringSession } from '@/types/tailor'

interface SessionCardProps {
  session: TailoringSession
  onDelete: (id: number) => void
}

const STATUS_COLORS: Record<TailoringSession['status'], string> = {
  completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  processing: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  pending: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function SessionCard({ session, onDelete }: SessionCardProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  function handleCopy(): void {
    if (session.tailored_resume) {
      navigator.clipboard.writeText(session.tailored_resume)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {formatDate(session.created_at)}
            </span>
            <Badge className={STATUS_COLORS[session.status]} variant="secondary">
              {session.status}
            </Badge>
            <span className="text-sm text-muted-foreground truncate">
              {session.provider} / {session.model}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={expanded ? 'Collapse' : 'Expand'}
            aria-expanded={expanded}
          >
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {truncate(session.job_description, 100)}
        </p>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-sm font-medium mb-1">Job Description</h3>
            <div className="whitespace-pre-wrap rounded-md border bg-muted/50 p-3 text-sm max-h-[200px] overflow-y-auto">
              {session.job_description}
            </div>
          </div>

          {session.tailored_resume && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-medium">Tailored Resume</h3>
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <>
                      <Check className="size-4 mr-1" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="size-4 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              <div className="whitespace-pre-wrap rounded-md border bg-muted/50 p-3 text-sm max-h-[300px] overflow-y-auto">
                {session.tailored_resume}
              </div>
            </div>
          )}

          {session.error_message && (
            <div className="text-sm text-destructive">
              Error: {session.error_message}
            </div>
          )}

          <div className="flex justify-end">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDelete(session.id)}
            >
              <Trash2 className="size-4 mr-1" />
              Delete
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
