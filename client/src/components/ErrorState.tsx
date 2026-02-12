import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface ErrorStateProps {
  message: string
  onRetry: () => void
  onEdit: () => void
}

export function ErrorState({ message, onRetry, onEdit }: ErrorStateProps): React.JSX.Element {
  return (
    <Card className="border-destructive">
      <CardContent className="flex flex-col items-center gap-4 text-center">
        <AlertCircle className="size-10 text-destructive" />
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="flex gap-2">
          <Button variant="destructive" onClick={onRetry}>
            Retry
          </Button>
          <Button variant="outline" onClick={onEdit}>
            Edit &amp; Retry
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
