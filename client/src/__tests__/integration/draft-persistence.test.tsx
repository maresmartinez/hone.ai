import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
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

describe('Draft Persistence', () => {
  it('saves draft to localStorage and restores on remount', async () => {
    const user = userEvent.setup()
    renderTailor()

    // Type in resume
    await user.type(
      screen.getByLabelText('Your Resume'),
      'Persisted resume content for testing',
    )

    // Type in job description
    await user.type(
      screen.getByLabelText('Job Description'),
      'Persisted job description for testing',
    )

    // Wait for debounced save (500ms + buffer)
    await new Promise((r) => setTimeout(r, 700))

    // Verify localStorage has draft
    const draft = localStorage.getItem('tailor-form-draft')
    expect(draft).toBeTruthy()
    const parsed = JSON.parse(draft!)
    expect(parsed.resume).toBe('Persisted resume content for testing')
    expect(parsed.jobDescription).toBe('Persisted job description for testing')

    // Unmount and remount to simulate "reload"
    cleanup()
    renderTailor()

    // Fields should have the persisted values
    await waitFor(() => {
      expect(screen.getByLabelText('Your Resume')).toHaveValue('Persisted resume content for testing')
    })
    expect(screen.getByLabelText('Job Description')).toHaveValue('Persisted job description for testing')

    // Submit
    await user.click(screen.getByRole('button', { name: /tailor resume/i }))

    // Wait for result
    await screen.findByText('Tailored Resume')

    // Draft should be cleared
    expect(localStorage.getItem('tailor-form-draft')).toBeNull()
  })
})
