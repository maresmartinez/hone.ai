import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import TailorPage from '@/pages/TailorPage'
import { server } from '@/mocks/server'

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

beforeEach(() => {
  localStorage.clear()
})

function renderTailor(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ element: <Layout />, children: [{ path: '/', element: <TailorPage /> }] }],
    { initialEntries: ['/'] },
  )
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('Scrape and Tailor Flow', () => {
  it('enters URL, fetches job description, then tailors resume', async () => {
    const user = userEvent.setup()
    renderTailor()

    // Fill in resume
    await user.type(
      screen.getByLabelText('Your Resume'),
      'Experienced software engineer with 5 years of backend development',
    )

    // Switch to URL tab
    await user.click(screen.getByRole('tab', { name: /from url/i }))

    // Enter URL and fetch
    await user.type(screen.getByLabelText('Job Posting URL'), 'https://example.com/jobs/123')
    await user.click(screen.getByRole('button', { name: /fetch/i }))

    // Should switch to paste tab and show scraped content
    await screen.findByDisplayValue('Scraped job description from URL')

    // Now tailor
    await user.click(screen.getByRole('button', { name: /tailor resume/i }))

    // Wait for result
    await screen.findByText('Tailored Resume')
    expect(screen.getByText(/Experienced engineer/)).toBeInTheDocument()
  })
})
