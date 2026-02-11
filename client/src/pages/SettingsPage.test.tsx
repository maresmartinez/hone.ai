import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { toast } from 'sonner'
import SettingsPage from './SettingsPage'
import type { Settings } from '@/types/settings'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const defaultSettings: Settings = {
  provider: 'openai',
  model: 'gpt-4o',
  api_key: 'sk-***abc123',
  base_url: null,
  temperature: 0.7,
}

const mockUseSettings = vi.fn()
const mockMutate = vi.fn()
const mockUseUpdateSettings = vi.fn()

vi.mock('@/hooks/useSettings', () => ({
  useSettings: (...args: unknown[]) => mockUseSettings(...args),
  useUpdateSettings: (...args: unknown[]) => mockUseUpdateSettings(...args),
}))

function renderSettingsPage(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <SettingsPage />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseSettings.mockReturnValue({
    data: defaultSettings,
    isLoading: false,
  })
  mockUseUpdateSettings.mockReturnValue({
    mutate: mockMutate,
    isPending: false,
  })
})

describe('SettingsPage', () => {
  it('renders loading skeleton initially', () => {
    mockUseSettings.mockReturnValue({ data: undefined, isLoading: true })
    renderSettingsPage()

    expect(screen.getByRole('heading', { name: /settings/i })).toBeInTheDocument()
    const skeletons = document.querySelectorAll('[data-slot="skeleton"]')
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('displays form after data loads', () => {
    renderSettingsPage()

    expect(screen.getByRole('heading', { name: /settings/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Provider')).toBeInTheDocument()
    expect(screen.getByLabelText('Model')).toBeInTheDocument()
    expect(screen.getByLabelText('API Key')).toBeInTheDocument()
    expect(screen.getByLabelText(/temperature/i)).toBeInTheDocument()
  })

  it('provider select shows all four options', async () => {
    const user = userEvent.setup()
    renderSettingsPage()

    await user.click(screen.getByLabelText('Provider'))

    const listbox = await screen.findByRole('listbox')
    for (const label of ['OpenAI', 'Anthropic', 'Ollama', 'Gemini']) {
      expect(within(listbox).getByText(label)).toBeInTheDocument()
    }
  })

  it('shows base URL field only when provider is ollama', async () => {
    const user = userEvent.setup()
    mockUseSettings.mockReturnValue({
      data: { ...defaultSettings, provider: 'ollama' },
      isLoading: false,
    })
    renderSettingsPage()

    expect(screen.getByLabelText('Base URL')).toBeInTheDocument()

    // Switch to openai
    await user.click(screen.getByLabelText('Provider'))
    const listbox = await screen.findByRole('listbox')
    await user.click(within(listbox).getByText('OpenAI'))

    await waitFor(() => {
      expect(screen.queryByLabelText('Base URL')).not.toBeInTheDocument()
    })
  })

  it('hides base URL field for non-ollama providers', () => {
    renderSettingsPage()
    expect(screen.queryByLabelText('Base URL')).not.toBeInTheDocument()
  })

  it('submits form with mutation data', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.clear(screen.getByLabelText('Model'))
    await user.type(screen.getByLabelText('Model'), 'gpt-3.5-turbo')
    await user.click(screen.getByRole('button', { name: /save settings/i }))

    expect(mockMutate).toHaveBeenCalledTimes(1)
    const [payload] = mockMutate.mock.calls[0] as [Partial<Settings>]
    expect(payload.provider).toBe('openai')
    expect(payload.model).toBe('gpt-3.5-turbo')
    expect(payload.temperature).toBe(0.7)
  })

  it('does not send api_key if user has not modified field', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /save settings/i }))

    const [payload] = mockMutate.mock.calls[0] as [Partial<Settings>]
    expect(payload).not.toHaveProperty('api_key')
  })

  it('sends api_key when user modifies field', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    const apiKeyInput = screen.getByLabelText('API Key')
    await user.clear(apiKeyInput)
    await user.type(apiKeyInput, 'sk-new-key')
    await user.click(screen.getByRole('button', { name: /save settings/i }))

    const [payload] = mockMutate.mock.calls[0] as [Partial<Settings>]
    expect(payload.api_key).toBe('sk-new-key')
  })

  it('shows success toast on save', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /save settings/i }))

    expect(toast.success).toHaveBeenCalledWith('Settings saved')
  })

  it('shows inline validation errors on 422', async () => {
    const user = userEvent.setup()
    const { ApiError } = await import('@/lib/api')
    const apiError = new ApiError(422, { errors: { model: ["can't be blank"] } })

    mockMutate.mockImplementation((_data: unknown, opts: { onError: (err: Error) => void }) => {
      opts.onError(apiError)
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /save settings/i }))

    expect(screen.getByText("can't be blank")).toBeInTheDocument()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('shows error toast on network failure', async () => {
    const user = userEvent.setup()
    mockMutate.mockImplementation((_data: unknown, opts: { onError: (err: Error) => void }) => {
      opts.onError(new Error('Network error'))
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /save settings/i }))

    expect(toast.error).toHaveBeenCalledWith('Failed to save settings')
  })

  it('toggles API key visibility', async () => {
    const user = userEvent.setup()
    renderSettingsPage()

    const apiKeyInput = screen.getByLabelText('API Key')
    expect(apiKeyInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: /show api key/i }))
    expect(apiKeyInput).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: /hide api key/i }))
    expect(apiKeyInput).toHaveAttribute('type', 'password')
  })
})
