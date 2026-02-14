import { http, HttpResponse } from 'msw'

export const defaultMockSettings = [
  {
    id: 1,
    name: 'Default',
    provider: 'openai' as const,
    model: 'gpt-4o',
    api_key: 'sk-****',
    base_url: null,
    temperature: 0.7,
    max_tokens: null,
    active: true,
  },
]

let mockSettingsList = [...defaultMockSettings]
let nextSettingId = 2

export function resetMockSettings(): void {
  mockSettingsList = [...defaultMockSettings]
  nextSettingId = 2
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
    return HttpResponse.json([...mockSettingsList].sort((a, b) => a.name.localeCompare(b.name)))
  }),

  http.post('/api/v1/settings', async ({ request }) => {
    const body = (await request.json()) as { setting: Record<string, unknown> }
    const newSetting = {
      id: nextSettingId++,
      name: body.setting.name as string,
      provider: (body.setting.provider as string) ?? 'openai',
      model: (body.setting.model as string) ?? 'gpt-4o',
      api_key: body.setting.api_key ? 'sk-****' : null,
      base_url: (body.setting.base_url as string) ?? null,
      temperature: (body.setting.temperature as number) ?? 0.7,
      max_tokens: (body.setting.max_tokens as number) ?? null,
      active: mockSettingsList.length === 0,
    }
    mockSettingsList.push(newSetting)
    return HttpResponse.json(newSetting, { status: 201 })
  }),

  http.get('/api/v1/settings/:id', ({ params }) => {
    const setting = mockSettingsList.find(s => s.id === Number(params.id))
    if (!setting) return HttpResponse.json({ error: 'Not found' }, { status: 404 })
    return HttpResponse.json(setting)
  }),

  http.patch('/api/v1/settings/:id/activate', ({ params }) => {
    const id = Number(params.id)
    const setting = mockSettingsList.find(s => s.id === id)
    if (!setting) return HttpResponse.json({ error: 'Not found' }, { status: 404 })
    mockSettingsList.forEach(s => { s.active = s.id === id })
    return HttpResponse.json(setting)
  }),

  http.patch('/api/v1/settings/:id', async ({ request, params }) => {
    const body = (await request.json()) as { setting: Record<string, unknown> }
    const setting = mockSettingsList.find(s => s.id === Number(params.id))
    if (!setting) return HttpResponse.json({ error: 'Not found' }, { status: 404 })
    Object.assign(setting, body.setting)
    return HttpResponse.json(setting)
  }),

  http.delete('/api/v1/settings/:id', ({ params }) => {
    mockSettingsList = mockSettingsList.filter(s => s.id !== Number(params.id))
    return new HttpResponse(null, { status: 204 })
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
