import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import TailorPage from '@/pages/TailorPage'
import HistoryPage from '@/pages/HistoryPage'
import SettingsPage from '@/pages/SettingsPage'
import type { Settings } from '@/types/settings'
import type { HistoryResponse } from '@/types/tailor'

expect.extend(matchers)

const mockSettingsList: Settings[] = [
  {
    id: 1,
    name: 'Default',
    provider: 'openai',
    model: 'gpt-4o',
    api_key: 'sk-****',
    base_url: null,
    temperature: 0.7,
    active: true,
  },
]

const mockHistory: HistoryResponse = {
  tailoring_sessions: [
    {
      id: 1,
      original_resume: 'My resume',
      job_description: 'Job description here',
      job_url: null,
      tailored_resume: 'Tailored resume',
      provider: 'openai',
      model: 'gpt-4o',
      status: 'completed',
      error_message: null,
      created_at: '2025-01-15T10:00:00Z',
    },
  ],
  meta: { total: 1, page: 1, per_page: 20 },
}

const emptyHistory: HistoryResponse = {
  tailoring_sessions: [],
  meta: { total: 0, page: 1, per_page: 20 },
}

const server = setupServer(
  http.get('/api/v1/settings', () => HttpResponse.json(mockSettingsList)),
  http.get('/api/v1/tailoring_sessions', () => HttpResponse.json(mockHistory)),
)

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

beforeEach(() => {
  localStorage.clear()
})

function renderPage(route: string): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  const router = createMemoryRouter(
    [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <TailorPage /> },
          { path: '/history', element: <HistoryPage /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
    ],
    { initialEntries: [route] },
  )

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('Accessibility', () => {
  it('TailorPage has no a11y violations', async () => {
    const { container } = renderPage('/')
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('HistoryPage with sessions has no a11y violations', async () => {
    const { container, findByText } = renderPage('/history')
    await findByText('Job description here')
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('HistoryPage empty state has no a11y violations', async () => {
    server.use(
      http.get('/api/v1/tailoring_sessions', () => HttpResponse.json(emptyHistory)),
    )
    const { container, findByText } = renderPage('/history')
    await findByText('No tailoring sessions yet.')
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('SettingsPage has no a11y violations', async () => {
    const { container, findByText } = renderPage('/settings')
    await findByText('Default')
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
