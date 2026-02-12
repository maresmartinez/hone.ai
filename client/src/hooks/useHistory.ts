import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { HistoryResponse } from '@/types/tailor'

export function useHistory(page = 1): ReturnType<typeof useQuery<HistoryResponse>> {
  return useQuery<HistoryResponse>({
    queryKey: ['tailoring_sessions', page],
    queryFn: () => api.get<HistoryResponse>(`/tailoring_sessions?page=${page}`),
  })
}

export function useDeleteSession(): ReturnType<typeof useMutation<void, Error, number>> {
  const queryClient = useQueryClient()

  return useMutation<void, Error, number>({
    mutationFn: (id) => api.delete<void>(`/tailoring_sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tailoring_sessions'] })
    },
  })
}
