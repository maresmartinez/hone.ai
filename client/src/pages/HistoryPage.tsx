import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useHistory, useDeleteSession } from '@/hooks/useHistory'
import { SessionCard } from '@/components/SessionCard'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function HistoryPage(): React.JSX.Element {
  const { data, isLoading } = useHistory()
  const deleteSession = useDeleteSession()
  const [deletingId, setDeletingId] = useState<number | null>(null)

  function handleDelete(id: number): void {
    setDeletingId(id)
  }

  function confirmDelete(): void {
    if (deletingId === null) return

    deleteSession.mutate(deletingId, {
      onSuccess: () => {
        toast.success('Session deleted')
        setDeletingId(null)
      },
      onError: () => {
        toast.error('Failed to delete session')
        setDeletingId(null)
      },
    })
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold">History</h1>
        {data && <Badge variant="secondary">{data.meta.total}</Badge>}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : !data || data.tailoring_sessions.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No tailoring sessions yet.</p>
          <Link to="/tailor">
            <Button variant="outline">Start Tailoring</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data.tailoring_sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Dialog open={deletingId !== null} onOpenChange={(open) => !open && setDeletingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this session?</DialogTitle>
            <DialogDescription>
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteSession.isPending}
            >
              {deleteSession.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
