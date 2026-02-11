import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Settings } from '@/types/settings'

export function useSettings(): ReturnType<typeof useQuery<Settings>> {
  return useQuery<Settings>({
    queryKey: ['settings'],
    queryFn: () => api.get<Settings>('/settings'),
  })
}

export function useUpdateSettings(): ReturnType<typeof useMutation<Settings, Error, Partial<Settings>>> {
  const queryClient = useQueryClient()

  return useMutation<Settings, Error, Partial<Settings>>({
    mutationFn: (data) => api.patch<Settings>('/settings', { setting: data }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['settings'], updated)
    },
  })
}
