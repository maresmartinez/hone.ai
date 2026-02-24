import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { toast } from 'sonner'
import HonePage from './HonePage'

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

const mockHoneMutate = vi.fn()
const mockHoneReset = vi.fn()
const mockUseHoneResume = vi.fn()

vi.mock('@/hooks/useHoneResume', () => ({
  useHoneResume: (...args: unknown[]) => mockUseHoneResume(...args),
}))

function renderHonePage(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ path: '/', element: <HonePage /> }],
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
  mockUseHoneResume.mockReturnValue({
    mutate: mockHoneMutate,
    reset: mockHoneReset,
    isPending: false,
    isSuccess: false,
    isError: false,
    data: null,
    error: null,
  })
})

describe('HonePage', () => {
  it('renders resume textarea and job description tabs', () => {
    renderHonePage()

    expect(screen.getByLabelText('Your Resume')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /paste/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /from url/i })).toBeInTheDocument()
  })

  it('paste tab shows textarea', () => {
    renderHonePage()

    expect(screen.getByLabelText('Job Description')).toBeInTheDocument()
  })

  it('from URL tab shows URL input and fetch button', async () => {
    const user = userEvent.setup()
    renderHonePage()

    await user.click(screen.getByRole('tab', { name: /from url/i }))

    expect(screen.getByLabelText('Job Posting URL')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /fetch/i })).toBeInTheDocument()
  })

  it('submit button disabled when fields empty', () => {
    renderHonePage()

    expect(screen.getByRole('button', { name: /hone resume/i })).toBeDisabled()
  })

  it('submit button enabled when both fields have content', async () => {
    const user = userEvent.setup()
    renderHonePage()

    await user.type(screen.getByLabelText('Your Resume'), 'My resume content')
    await user.type(screen.getByLabelText('Job Description'), 'Job description content')

    expect(screen.getByRole('button', { name: /hone resume/i })).toBeEnabled()
  })

  it('fetch button calls scraper mutation with URL', async () => {
    const user = userEvent.setup()
    renderHonePage()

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
    renderHonePage()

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
    renderHonePage()

    await user.click(screen.getByRole('tab', { name: /from url/i }))
    await user.type(screen.getByLabelText('Job Posting URL'), 'https://example.com/bad')
    await user.click(screen.getByRole('button', { name: /fetch/i }))

    expect(toast.error).toHaveBeenCalledWith('Could not scrape URL')
  })

  it('character count updates as user types', async () => {
    const user = userEvent.setup()
    renderHonePage()

    expect(screen.getByText('0 characters')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Your Resume'), 'Hello')

    expect(screen.getByText('5 characters')).toBeInTheDocument()
  })

  // --- Hone mutation tests ---

  it('submitting calls hone mutation with correct payload', async () => {
    const user = userEvent.setup()
    renderHonePage()

    await user.type(screen.getByLabelText('Your Resume'), 'My resume')
    await user.type(screen.getByLabelText('Job Description'), 'Job posting')
    await user.click(screen.getByRole('button', { name: /hone resume/i }))

    expect(mockHoneMutate).toHaveBeenCalledTimes(1)
    expect(mockHoneMutate.mock.calls[0][0]).toEqual({
      original_resume: 'My resume',
      job_description: 'Job posting',
      job_url: undefined,
    })
  })

  it('shows loading skeleton during pending', () => {
    mockUseHoneResume.mockReturnValue({
      mutate: mockHoneMutate,
      reset: mockHoneReset,
      isPending: true,
      isSuccess: false,
      isError: false,
      data: null,
      error: null,
    })
    renderHonePage()

    expect(screen.getByText('Honing...')).toBeInTheDocument()
    expect(screen.getByText('This may take 15–30 seconds')).toBeInTheDocument()
  })

  it('textareas are read-only during processing', () => {
    mockUseHoneResume.mockReturnValue({
      mutate: mockHoneMutate,
      reset: mockHoneReset,
      isPending: true,
      isSuccess: false,
      isError: false,
      data: null,
      error: null,
    })
    renderHonePage()

    expect(screen.getByLabelText('Your Resume')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Job Description')).toHaveAttribute('readonly')
  })

  it('shows result panel on success', () => {
    mockUseHoneResume.mockReturnValue({
      mutate: mockHoneMutate,
      reset: mockHoneReset,
      isPending: false,
      isSuccess: true,
      isError: false,
      data: {
        id: 1,
        honed_resume: 'Honed content',
        provider: 'openai',
        model: 'gpt-4o',
        status: 'completed',
        error_message: null,
      },
      error: null,
    })
    renderHonePage()

    expect(screen.getByText('Honed Resume')).toBeInTheDocument()
    expect(screen.getByText('Honed content')).toBeInTheDocument()
    expect(screen.getByText('openai / gpt-4o')).toBeInTheDocument()
  })

  it('shows error state on HTTP error', () => {
    mockUseHoneResume.mockReturnValue({
      mutate: mockHoneMutate,
      reset: mockHoneReset,
      isPending: false,
      isSuccess: false,
      isError: true,
      data: null,
      error: new Error('Network error'),
    })
    renderHonePage()

    expect(screen.getByText('Failed to hone resume. Please try again.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^retry$/i })).toBeInTheDocument()
  })

  it('shows error state on backend failure status', () => {
    mockUseHoneResume.mockReturnValue({
      mutate: mockHoneMutate,
      reset: mockHoneReset,
      isPending: false,
      isSuccess: true,
      isError: false,
      data: {
        id: 1,
        honed_resume: null,
        provider: 'openai',
        model: 'gpt-4o',
        status: 'failed',
        error_message: 'LLM provider error',
      },
      error: null,
    })
    renderHonePage()

    expect(screen.getByText('LLM provider error')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^retry$/i })).toBeInTheDocument()
  })

  it('"New Session" clears results and form', async () => {
    const user = userEvent.setup()
    mockUseHoneResume.mockReturnValue({
      mutate: mockHoneMutate,
      reset: mockHoneReset,
      isPending: false,
      isSuccess: true,
      isError: false,
      data: {
        id: 1,
        honed_resume: 'Honed content',
        provider: 'openai',
        model: 'gpt-4o',
        status: 'completed',
        error_message: null,
      },
      error: null,
    })
    renderHonePage()

    await user.click(screen.getByRole('button', { name: /new session/i }))

    expect(mockHoneReset).toHaveBeenCalledTimes(1)
  })
})
