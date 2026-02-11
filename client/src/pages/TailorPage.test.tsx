import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { toast } from 'sonner'
import TailorPage from './TailorPage'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const mockMutate = vi.fn()
const mockUseJobScraper = vi.fn()

vi.mock('@/hooks/useJobScraper', () => ({
  useJobScraper: (...args: unknown[]) => mockUseJobScraper(...args),
}))

function renderTailorPage(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <TailorPage />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseJobScraper.mockReturnValue({
    mutate: mockMutate,
    isPending: false,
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

    expect(mockMutate).toHaveBeenCalledTimes(1)
    expect(mockMutate.mock.calls[0][0]).toBe('https://example.com/job')
  })

  it('successful fetch fills job description and switches to paste tab', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_url: string, opts: { onSuccess: (data: { text: string }) => void }) => {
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

    mockMutate.mockImplementation((_url: string, opts: { onError: (err: Error) => void }) => {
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
})
