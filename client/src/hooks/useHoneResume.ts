import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { HoningSession } from '@/types/hone'

interface HoneResumeInput {
  original_resume: string
  job_description: string
  job_url?: string
}

export function useHoneResume(): ReturnType<typeof useMutation<HoningSession, Error, HoneResumeInput>> {
  return useMutation<HoningSession, Error, HoneResumeInput>({
    mutationFn: (data: HoneResumeInput) =>
      api.post<HoningSession>('/honing_sessions', { honing_session: data }),
  })
}
