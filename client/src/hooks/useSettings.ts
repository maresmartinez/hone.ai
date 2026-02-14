import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Settings } from '@/types/settings'

export function useSettings(): ReturnType<typeof useQuery<Settings[]>> {
  return useQuery<Settings[]>({
    queryKey: ['settings'],
    queryFn: () => api.get<Settings[]>('/settings'),
  })
}

export function useCreateSetting(): ReturnType<typeof useMutation<Settings, Error, Partial<Settings>>> {
  const queryClient = useQueryClient()

  return useMutation<Settings, Error, Partial<Settings>>({
    mutationFn: (data) => api.post<Settings>('/settings', { setting: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}

export function useUpdateSetting(): ReturnType<typeof useMutation<Settings, Error, { id: number; data: Partial<Settings> }>> {
  const queryClient = useQueryClient()

  return useMutation<Settings, Error, { id: number; data: Partial<Settings> }>({
    mutationFn: ({ id, data }) => api.patch<Settings>(`/settings/${id}`, { setting: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}

export function useDeleteSetting(): ReturnType<typeof useMutation<void, Error, number>> {
  const queryClient = useQueryClient()

  return useMutation<void, Error, number>({
    mutationFn: (id) => api.delete<void>(`/settings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}

export function useActivateSetting(): ReturnType<typeof useMutation<Settings, Error, number>> {
  const queryClient = useQueryClient()

  return useMutation<Settings, Error, number>({
    mutationFn: (id) => api.patch<Settings>(`/settings/${id}/activate`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })
}
