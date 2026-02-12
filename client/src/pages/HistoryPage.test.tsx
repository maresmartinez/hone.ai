import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { toast } from 'sonner'
import HistoryPage from './HistoryPage'
import type { TailoringSession, HistoryResponse } from '@/types/tailor'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const mockUseHistory = vi.fn()
const mockMutate = vi.fn()
const mockUseDeleteSession = vi.fn()

vi.mock('@/hooks/useHistory', () => ({
  useHistory: (...args: unknown[]) => mockUseHistory(...args),
  useDeleteSession: (...args: unknown[]) => mockUseDeleteSession(...args),
}))

const completedSession: TailoringSession = {
  id: 1,
  original_resume: '# John Doe\nSoftware Engineer',
  job_description: 'We are looking for a senior developer with React experience.',
  job_url: 'https://example.com/jobs/1',
  tailored_resume: '# John Doe\nSenior React Developer with extensive experience.',
  provider: 'openai',
  model: 'gpt-4o',
  status: 'completed',
  error_message: null,
  created_at: '2025-01-15T15:42:00Z',
}

const failedSession: TailoringSession = {
  id: 2,
  original_resume: '# Jane Smith\nDeveloper',
  job_description: 'Backend engineer needed for distributed systems work.',
  job_url: null,
  tailored_resume: null,
  provider: 'anthropic',
  model: 'claude-3-opus',
  status: 'failed',
  error_message: 'API rate limit exceeded',
  created_at: '2025-01-14T10:00:00Z',
}

const defaultData: HistoryResponse = {
  tailoring_sessions: [completedSession, failedSession],
  meta: { total: 2, page: 1, per_page: 20 },
}

function renderHistoryPage(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseHistory.mockReturnValue({
    data: defaultData,
    isLoading: false,
  })
  mockUseDeleteSession.mockReturnValue({
    mutate: mockMutate,
    isPending: false,
  })
})

describe('HistoryPage', () => {
  it('renders loading skeleton initially', () => {
    mockUseHistory.mockReturnValue({ data: undefined, isLoading: true })
    renderHistoryPage()

    expect(screen.getByRole('heading', { name: /history/i })).toBeInTheDocument()
    const skeletons = document.querySelectorAll('[data-slot="skeleton"]')
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('shows empty state when no sessions', () => {
    mockUseHistory.mockReturnValue({
      data: { tailoring_sessions: [], meta: { total: 0, page: 1, per_page: 20 } },
      isLoading: false,
    })
    renderHistoryPage()

    expect(screen.getByText(/no tailoring sessions yet/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /start tailoring/i })).toHaveAttribute('href', '/tailor')
  })

  it('renders session cards for each session', () => {
    renderHistoryPage()

    expect(screen.getByText(/jan 15, 2025/i)).toBeInTheDocument()
    expect(screen.getByText(/jan 14, 2025/i)).toBeInTheDocument()
  })

  it('cards show date, status badge, preview, and provider/model', () => {
    renderHistoryPage()

    expect(screen.getByText('completed')).toBeInTheDocument()
    expect(screen.getByText('failed')).toBeInTheDocument()
    expect(screen.getByText('openai / gpt-4o')).toBeInTheDocument()
    expect(screen.getByText('anthropic / claude-3-opus')).toBeInTheDocument()
  })

  it('expanding a card reveals full details', async () => {
    const user = userEvent.setup()
    renderHistoryPage()

    const expandButtons = screen.getAllByRole('button', { name: /expand/i })
    await user.click(expandButtons[0])

    expect(screen.getByText('Tailored Resume')).toBeInTheDocument()
    expect(screen.getByText(/Senior React Developer with extensive experience/)).toBeInTheDocument()
  })

  it('copy button works on expanded view', async () => {
    const user = userEvent.setup()
    renderHistoryPage()

    const expandButtons = screen.getAllByRole('button', { name: /expand/i })
    await user.click(expandButtons[0])

    await user.click(screen.getByRole('button', { name: /copy/i }))
    const clipboardText = await navigator.clipboard.readText()
    expect(clipboardText).toBe(completedSession.tailored_resume)
  })

  it('delete button opens confirmation dialog', async () => {
    const user = userEvent.setup()
    renderHistoryPage()

    const expandButtons = screen.getAllByRole('button', { name: /expand/i })
    await user.click(expandButtons[0])
    await user.click(screen.getByRole('button', { name: /delete/i }))

    expect(screen.getByText(/delete this session\?/i)).toBeInTheDocument()
    expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument()
  })

  it('confirming delete calls mutation and shows toast', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_id: number, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderHistoryPage()

    const expandButtons = screen.getAllByRole('button', { name: /expand/i })
    await user.click(expandButtons[0])
    await user.click(screen.getByRole('button', { name: /delete/i }))

    const dialogDeleteBtn = screen.getAllByRole('button', { name: /delete/i }).find(
      (btn) => btn.closest('[data-slot="dialog-content"]'),
    )!
    await user.click(dialogDeleteBtn)

    expect(mockMutate).toHaveBeenCalledWith(completedSession.id, expect.any(Object))
    expect(toast.success).toHaveBeenCalledWith('Session deleted')
  })

  it('canceling delete closes dialog without action', async () => {
    const user = userEvent.setup()
    renderHistoryPage()

    const expandButtons = screen.getAllByRole('button', { name: /expand/i })
    await user.click(expandButtons[0])
    await user.click(screen.getByRole('button', { name: /delete/i }))

    expect(screen.getByText(/delete this session\?/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    await waitFor(() => {
      expect(screen.queryByText(/delete this session\?/i)).not.toBeInTheDocument()
    })
    expect(mockMutate).not.toHaveBeenCalled()
  })
})
