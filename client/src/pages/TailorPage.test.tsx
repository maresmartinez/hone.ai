import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { toast } from 'sonner'
import TailorPage from './TailorPage'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}))

const mockScraperMutate = vi.fn()
const mockUseJobScraper = vi.fn()

vi.mock('@/hooks/useJobScraper', () => ({
  useJobScraper: (...args: unknown[]) => mockUseJobScraper(...args),
}))

const mockTailorMutate = vi.fn()
const mockTailorReset = vi.fn()
const mockUseTailorResume = vi.fn()

vi.mock('@/hooks/useTailorResume', () => ({
  useTailorResume: (...args: unknown[]) => mockUseTailorResume(...args),
}))

function renderTailorPage(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ path: '/', element: <TailorPage /> }],
    { initialEntries: ['/'] },
  )
  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  mockUseJobScraper.mockReturnValue({
    mutate: mockScraperMutate,
    isPending: false,
  })
  mockUseTailorResume.mockReturnValue({
    mutate: mockTailorMutate,
    reset: mockTailorReset,
    isPending: false,
    isSuccess: false,
    isError: false,
    data: null,
    error: null,
  })
})

describe('TailorPage', () => {
  it('renders resume textarea and job description tabs', () => {
    renderTailorPage()

    expect(screen.getByLabelText('Your Resume')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /paste/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /from url/i })).toBeInTheDocument()
  })

  it('paste tab shows textarea', () => {
    renderTailorPage()

    expect(screen.getByLabelText('Job Description')).toBeInTheDocument()
  })

  it('from URL tab shows URL input and fetch button', async () => {
    const user = userEvent.setup()
    renderTailorPage()

    await user.click(screen.getByRole('tab', { name: /from url/i }))

    expect(screen.getByLabelText('Job Posting URL')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /fetch/i })).toBeInTheDocument()
  })

  it('submit button disabled when fields empty', () => {
    renderTailorPage()

    expect(screen.getByRole('button', { name: /tailor resume/i })).toBeDisabled()
  })

  it('submit button enabled when both fields have content', async () => {
    const user = userEvent.setup()
    renderTailorPage()

    await user.type(screen.getByLabelText('Your Resume'), 'My resume content')
    await user.type(screen.getByLabelText('Job Description'), 'Job description content')

    expect(screen.getByRole('button', { name: /tailor resume/i })).toBeEnabled()
  })

  it('fetch button calls scraper mutation with URL', async () => {
    const user = userEvent.setup()
    renderTailorPage()

    await user.click(screen.getByRole('tab', { name: /from url/i }))
    await user.type(screen.getByLabelText('Job Posting URL'), 'https://example.com/job')
    await user.click(screen.getByRole('button', { name: /fetch/i }))

    expect(mockScraperMutate).toHaveBeenCalledTimes(1)
    expect(mockScraperMutate.mock.calls[0][0]).toBe('https://example.com/job')
  })

  it('successful fetch fills job description and switches to paste tab', async () => {
    const user = userEvent.setup()
    mockScraperMutate.mockImplementation((_url: string, opts: { onSuccess: (data: { text: string }) => void }) => {
      opts.onSuccess({ text: 'Scraped job description' })
    })
    renderTailorPage()

    await user.click(screen.getByRole('tab', { name: /from url/i }))
    await user.type(screen.getByLabelText('Job Posting URL'), 'https://example.com/job')
    await user.click(screen.getByRole('button', { name: /fetch/i }))

    // Should switch to paste tab and show fetched content
    expect(screen.getByLabelText('Job Description')).toHaveValue('Scraped job description')
  })

  it('failed fetch shows error toast', async () => {
    const user = userEvent.setup()
    const { ApiError } = await import('@/lib/api')
    const apiError = new ApiError(422, { error: 'Could not scrape URL' })

    mockScraperMutate.mockImplementation((_url: string, opts: { onError: (err: Error) => void }) => {
      opts.onError(apiError)
    })
    renderTailorPage()

    await user.click(screen.getByRole('tab', { name: /from url/i }))
    await user.type(screen.getByLabelText('Job Posting URL'), 'https://example.com/bad')
    await user.click(screen.getByRole('button', { name: /fetch/i }))

    expect(toast.error).toHaveBeenCalledWith('Could not scrape URL')
  })

  it('character count updates as user types', async () => {
    const user = userEvent.setup()
    renderTailorPage()

    expect(screen.getByText('0 characters')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Your Resume'), 'Hello')

    expect(screen.getByText('5 characters')).toBeInTheDocument()
  })

  // --- Slice 08: Tailor mutation tests ---

  it('submitting calls tailor mutation with correct payload', async () => {
    const user = userEvent.setup()
    renderTailorPage()

    await user.type(screen.getByLabelText('Your Resume'), 'My resume')
    await user.type(screen.getByLabelText('Job Description'), 'Job posting')
    await user.click(screen.getByRole('button', { name: /tailor resume/i }))

    expect(mockTailorMutate).toHaveBeenCalledTimes(1)
    expect(mockTailorMutate.mock.calls[0][0]).toEqual({
      original_resume: 'My resume',
      job_description: 'Job posting',
      job_url: undefined,
    })
  })

  it('shows loading skeleton during pending', () => {
    mockUseTailorResume.mockReturnValue({
      mutate: mockTailorMutate,
      reset: mockTailorReset,
      isPending: true,
      isSuccess: false,
      isError: false,
      data: null,
      error: null,
    })
    renderTailorPage()

    expect(screen.getByText('Tailoring...')).toBeInTheDocument()
    expect(screen.getByText('This may take 15–30 seconds')).toBeInTheDocument()
  })

  it('textareas are read-only during processing', () => {
    mockUseTailorResume.mockReturnValue({
      mutate: mockTailorMutate,
      reset: mockTailorReset,
      isPending: true,
      isSuccess: false,
      isError: false,
      data: null,
      error: null,
    })
    renderTailorPage()

    expect(screen.getByLabelText('Your Resume')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Job Description')).toHaveAttribute('readonly')
  })

  it('shows result panel on success', () => {
    mockUseTailorResume.mockReturnValue({
      mutate: mockTailorMutate,
      reset: mockTailorReset,
      isPending: false,
      isSuccess: true,
      isError: false,
      data: {
        id: 1,
        tailored_resume: 'Tailored content',
        provider: 'openai',
        model: 'gpt-4o',
        status: 'completed',
        error_message: null,
      },
      error: null,
    })
    renderTailorPage()

    expect(screen.getByText('Tailored Resume')).toBeInTheDocument()
    expect(screen.getByText('Tailored content')).toBeInTheDocument()
    expect(screen.getByText('openai / gpt-4o')).toBeInTheDocument()
  })

  it('shows error state on HTTP error', () => {
    mockUseTailorResume.mockReturnValue({
      mutate: mockTailorMutate,
      reset: mockTailorReset,
      isPending: false,
      isSuccess: false,
      isError: true,
      data: null,
      error: new Error('Network error'),
    })
    renderTailorPage()

    expect(screen.getByText('Failed to tailor resume. Please try again.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^retry$/i })).toBeInTheDocument()
  })

  it('shows error state on backend failure status', () => {
    mockUseTailorResume.mockReturnValue({
      mutate: mockTailorMutate,
      reset: mockTailorReset,
      isPending: false,
      isSuccess: true,
      isError: false,
      data: {
        id: 1,
        tailored_resume: null,
        provider: 'openai',
        model: 'gpt-4o',
        status: 'failed',
        error_message: 'LLM provider error',
      },
      error: null,
    })
    renderTailorPage()

    expect(screen.getByText('LLM provider error')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^retry$/i })).toBeInTheDocument()
  })

  it('"New Tailoring" clears results and form', async () => {
    const user = userEvent.setup()
    mockUseTailorResume.mockReturnValue({
      mutate: mockTailorMutate,
      reset: mockTailorReset,
      isPending: false,
      isSuccess: true,
      isError: false,
      data: {
        id: 1,
        tailored_resume: 'Tailored content',
        provider: 'openai',
        model: 'gpt-4o',
        status: 'completed',
        error_message: null,
      },
      error: null,
    })
    renderTailorPage()

    await user.click(screen.getByRole('button', { name: /new tailoring/i }))

    expect(mockTailorReset).toHaveBeenCalledTimes(1)
  })
})
