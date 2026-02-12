import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface ResultPanelProps {
  tailoredResume: string
  provider: string
  model: string
  onReset: () => void
}

export function ResultPanel({ tailoredResume, provider, model, onReset }: ResultPanelProps): React.JSX.Element {
  const [copied, setCopied] = useState(false)

  function handleCopy(): void {
    navigator.clipboard.writeText(tailoredResume)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="animate-in fade-in-0 slide-in-from-bottom-4">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Tailored Resume</CardTitle>
          <Badge variant="secondary">{provider} / {model}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[400px] overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/50 p-4 text-sm">
          {tailoredResume}
        </div>
      </CardContent>
      <CardFooter className="gap-2">
        <Button variant="outline" onClick={handleCopy}>
          {copied ? (
            <>
              <Check className="size-4 mr-1" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="size-4 mr-1" />
              Copy to Clipboard
            </>
          )}
        </Button>
        <Button variant="outline" onClick={onReset}>
          New Tailoring
        </Button>
      </CardFooter>
    </Card>
  )
}
