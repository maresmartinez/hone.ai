import { http, HttpResponse } from 'msw'

export const mockSettings = {
  provider: 'openai' as const,
  model: 'gpt-4o',
  api_key: 'sk-****',
  base_url: null,
  temperature: 0.7,
}

export const mockSession = {
  id: 1,
  original_resume: 'My resume content',
  job_description: 'A job description for testing',
  job_url: null,
  tailored_resume: '# Tailored Resume\nExperienced engineer...',
  provider: 'openai',
  model: 'gpt-4o',
  status: 'completed' as const,
  error_message: null,
  created_at: '2025-01-15T10:00:00Z',
}

export const handlers = [
  http.get('/api/v1/health', () => {
    return HttpResponse.json({ status: 'ok' })
  }),

  http.get('/api/v1/settings', () => {
    return HttpResponse.json(mockSettings)
  }),

  http.patch('/api/v1/settings', async ({ request }) => {
    const body = (await request.json()) as { setting: Record<string, unknown> }
    return HttpResponse.json({ ...mockSettings, ...body.setting })
  }),

  http.post('/api/v1/job_scraper', () => {
    return HttpResponse.json({ text: 'Scraped job description from URL' })
  }),

  http.post('/api/v1/tailoring_sessions', async ({ request }) => {
    const body = (await request.json()) as { tailoring_session: Record<string, unknown> }
    return HttpResponse.json(
      {
        ...mockSession,
        original_resume: body.tailoring_session.original_resume,
        job_description: body.tailoring_session.job_description,
        job_url: body.tailoring_session.job_url ?? null,
      },
      { status: 201 },
    )
  }),

  http.get('/api/v1/tailoring_sessions', () => {
    return HttpResponse.json({
      tailoring_sessions: [
        mockSession,
        { ...mockSession, id: 2, created_at: '2025-01-14T10:00:00Z' },
      ],
      meta: { total: 2, page: 1, per_page: 20 },
    })
  }),

  http.get('/api/v1/tailoring_sessions/:id', ({ params }) => {
    return HttpResponse.json({ ...mockSession, id: Number(params.id) })
  }),

  http.delete('/api/v1/tailoring_sessions/:id', () => {
    return new HttpResponse(null, { status: 204 })
  }),
]
