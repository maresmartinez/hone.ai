export interface TailorFormData {
  resume: string
  jobDescription: string
  jobUrl?: string
}

export interface ScrapeResult {
  text: string
}

export interface TailoringSession {
  id: number
  original_resume: string
  job_description: string
  job_url: string | null
  tailored_resume: string | null
  provider: string
  model: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  error_message: string | null
  created_at: string
}

export interface HistoryResponse {
  tailoring_sessions: TailoringSession[]
  meta: { total: number; page: number; per_page: number }
}
