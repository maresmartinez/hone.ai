import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { ScrapeResult } from '@/types/tailor'

export function useJobScraper(): ReturnType<typeof useMutation<ScrapeResult, Error, string>> {
  return useMutation<ScrapeResult, Error, string>({
    mutationFn: (url: string) => api.post<ScrapeResult>('/job_scraper', { url }),
  })
}
