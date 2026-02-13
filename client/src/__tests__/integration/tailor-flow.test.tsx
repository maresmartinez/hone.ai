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

describe('Tailor Flow', () => {
  it('pastes resume and job description, tailors, and shows result', async () => {
    const user = userEvent.setup()
    renderTailor()

    // Fill in resume
    const resumeArea = screen.getByLabelText('Your Resume')
    await user.type(resumeArea, 'Experienced software engineer with 5 years of backend development')

    // Fill in job description
    const jobDescArea = screen.getByLabelText('Job Description')
    await user.type(jobDescArea, 'Looking for a senior engineer with backend experience in distributed systems')

    // Click Tailor Resume
    await user.click(screen.getByRole('button', { name: /tailor resume/i }))

    // Wait for result
    await screen.findByText('Tailored Resume')
    expect(screen.getByText(/Experienced engineer/)).toBeInTheDocument()

    // Copy button should exist
    expect(screen.getByRole('button', { name: /copy to clipboard/i })).toBeInTheDocument()
  })
})
