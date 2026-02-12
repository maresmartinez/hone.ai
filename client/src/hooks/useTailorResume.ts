import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { TailoringSession } from '@/types/tailor'

interface TailorResumeInput {
  original_resume: string
  job_description: string
  job_url?: string
}

export function useTailorResume(): ReturnType<typeof useMutation<TailoringSession, Error, TailorResumeInput>> {
  return useMutation<TailoringSession, Error, TailorResumeInput>({
    mutationFn: (data: TailorResumeInput) =>
      api.post<TailoringSession>('/tailoring_sessions', { tailoring_session: data }),
  })
}
