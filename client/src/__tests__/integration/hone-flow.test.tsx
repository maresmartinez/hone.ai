import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import HonePage from '@/pages/HonePage'
import { server } from '@/mocks/server'

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

beforeEach(() => {
  localStorage.clear()
})

function renderHone(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ element: <Layout />, children: [{ path: '/', element: <HonePage /> }] }],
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

describe('Hone Flow', () => {
  it('pastes resume and job description, hones, and shows result', async () => {
    const user = userEvent.setup()
    renderHone()

    // Fill in resume
    const resumeArea = screen.getByLabelText('Your Resume')
    await user.type(resumeArea, 'Experienced software engineer with 5 years of backend development')

    // Fill in job description
    const jobDescArea = screen.getByLabelText('Job Description')
    await user.type(jobDescArea, 'Looking for a senior engineer with backend experience in distributed systems')

    // Click Hone Resume
    await user.click(screen.getByRole('button', { name: /hone resume/i }))

    // Wait for result
    await screen.findByText('Honed Resume')
    expect(screen.getByText(/Experienced engineer/)).toBeInTheDocument()

    // Copy button should exist
    expect(screen.getByRole('button', { name: /copy to clipboard/i })).toBeInTheDocument()
  })
})
