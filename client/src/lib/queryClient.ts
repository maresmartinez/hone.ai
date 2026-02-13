import { QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from '@/lib/api'

function handleMutationError(error: Error): void {
  if (error instanceof ApiError) {
    if (error.status >= 500) {
      toast.error('Something went wrong. Please try again.')
    } else if (error.status === 401 || error.status === 403) {
      toast.error('Unauthorized request')
    }
    // 4xx errors (400, 404, 422) are handled by individual mutation onError callbacks
    return
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    toast.error('Network error — check your connection')
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
    mutations: {
      onError: handleMutationError,
    },
  },
})
