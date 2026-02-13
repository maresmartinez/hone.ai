import { describe, it, expect, afterAll, afterEach, beforeAll } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import HistoryPage from '@/pages/HistoryPage'
import { server } from '@/mocks/server'

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

function renderHistory(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MemoryRouter initialEntries={['/history']}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/history" element={<HistoryPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('History Flow', () => {
  it('loads sessions, expands one, copies, deletes another', async () => {
    const user = userEvent.setup()
    renderHistory()

    // Wait for sessions to load — badge shows total count
    await screen.findByText('2')

    // Expand first session
    const expandButtons = screen.getAllByRole('button', { name: /expand/i })
    await user.click(expandButtons[0])

    // Should see tailored resume in expanded card
    await screen.findByText('Tailored Resume')

    // Copy button
    const copyButton = screen.getByRole('button', { name: /copy/i })
    await user.click(copyButton)

    // Delete button
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    await user.click(deleteButton)

    // Confirm dialog
    const dialog = screen.getByRole('dialog')
    const confirmButton = within(dialog).getByRole('button', { name: /delete/i })

    // After delete, MSW returns one less session
    server.use(
      http.get('/api/v1/tailoring_sessions', () => {
        return HttpResponse.json({
          tailoring_sessions: [
            {
              id: 2,
              original_resume: 'My resume content',
              job_description: 'A job description for testing',
              job_url: null,
              tailored_resume: '# Tailored Resume\nExperienced engineer...',
              provider: 'openai',
              model: 'gpt-4o',
              status: 'completed',
              error_message: null,
              created_at: '2025-01-14T10:00:00Z',
            },
          ],
          meta: { total: 1, page: 1, per_page: 20 },
        })
      }),
    )

    await user.click(confirmButton)

    // See success toast
    await screen.findByText('Session deleted')
  })
})
