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

const defaultSettings: Settings[] = [
  {
    id: 1,
    name: 'Default',
    provider: 'openai',
    model: 'gpt-4o',
    api_key: 'sk-***abc123',
    base_url: null,
    temperature: 0.7,
    max_tokens: null,
    active: true,
  },
  {
    id: 2,
    name: 'Anthropic Prod',
    provider: 'anthropic',
    model: 'claude-sonnet-4-5-20250929',
    api_key: 'sk-***def456',
    base_url: null,
    temperature: 0.5,
    max_tokens: null,
    active: false,
  },
]

const mockUseSettings = vi.fn()
const mockCreateMutate = vi.fn()
const mockUpdateMutate = vi.fn()
const mockDeleteMutate = vi.fn()
const mockActivateMutate = vi.fn()

vi.mock('@/hooks/useSettings', () => ({
  useSettings: (...args: unknown[]) => mockUseSettings(...args),
  useCreateSetting: () => ({ mutate: mockCreateMutate, isPending: false }),
  useUpdateSetting: () => ({ mutate: mockUpdateMutate, isPending: false }),
  useDeleteSetting: () => ({ mutate: mockDeleteMutate, isPending: false }),
  useActivateSetting: () => ({ mutate: mockActivateMutate, isPending: false }),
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
})

describe('SettingsPage', () => {
  it('renders loading skeleton initially', () => {
    mockUseSettings.mockReturnValue({ data: undefined, isLoading: true })
    renderSettingsPage()

    expect(screen.getByRole('heading', { name: /settings/i })).toBeInTheDocument()
    const skeletons = document.querySelectorAll('[data-slot="skeleton"]')
    expect(skeletons.length).toBeGreaterThan(0)
  })

  it('renders empty state when no settings exist', () => {
    mockUseSettings.mockReturnValue({ data: [], isLoading: false })
    renderSettingsPage()

    expect(screen.getByText(/no settings configured/i)).toBeInTheDocument()
  })

  it('displays setting cards after data loads', () => {
    renderSettingsPage()

    expect(screen.getByText('Default')).toBeInTheDocument()
    expect(screen.getByText('Anthropic Prod')).toBeInTheDocument()

    const defaultCard = screen.getByText('Default').closest('[data-slot="card"]')!
    expect(within(defaultCard).getByText(/gpt-4o/)).toBeInTheDocument()

    const anthropicCard = screen.getByText('Anthropic Prod').closest('[data-slot="card"]')!
    expect(within(anthropicCard).getByText(/claude-sonnet/)).toBeInTheDocument()
  })

  it('shows Active badge on the active setting', () => {
    renderSettingsPage()

    const defaultCard = screen.getByText('Default').closest('[data-slot="card"]')!
    expect(within(defaultCard).getByText('Active')).toBeInTheDocument()

    const anthropicCard = screen.getByText('Anthropic Prod').closest('[data-slot="card"]')!
    expect(within(anthropicCard).queryByText('Active')).not.toBeInTheDocument()
  })

  it('shows activate button only on inactive settings', () => {
    renderSettingsPage()

    expect(screen.queryByRole('button', { name: /activate default/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /activate anthropic prod/i })).toBeInTheDocument()
  })

  it('disables delete button on active setting', () => {
    renderSettingsPage()

    expect(screen.getByRole('button', { name: /delete default/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /delete anthropic prod/i })).toBeEnabled()
  })

  it('opens add dialog when clicking Add Setting', async () => {
    const user = userEvent.setup()
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /add setting/i }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText('Add Setting')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('')
  })

  it('opens edit dialog with pre-filled data when clicking edit', async () => {
    const user = userEvent.setup()
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /edit default/i }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText('Edit Setting')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Default')
    expect(screen.getByLabelText('Model')).toHaveValue('gpt-4o')
  })

  it('calls create mutation when submitting add form', async () => {
    const user = userEvent.setup()
    mockCreateMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /add setting/i }))
    await user.type(screen.getByLabelText('Name'), 'New Setting')
    await user.clear(screen.getByLabelText('Model'))
    await user.type(screen.getByLabelText('Model'), 'gpt-3.5-turbo')
    await user.click(screen.getByRole('button', { name: /create setting/i }))

    expect(mockCreateMutate).toHaveBeenCalledTimes(1)
    const [payload] = mockCreateMutate.mock.calls[0] as [Partial<Settings>]
    expect(payload.name).toBe('New Setting')
    expect(payload.model).toBe('gpt-3.5-turbo')
    expect(toast.success).toHaveBeenCalledWith('Setting created')
  })

  it('calls update mutation when submitting edit form', async () => {
    const user = userEvent.setup()
    mockUpdateMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /edit default/i }))
    await user.clear(screen.getByLabelText('Model'))
    await user.type(screen.getByLabelText('Model'), 'gpt-4o-mini')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(mockUpdateMutate).toHaveBeenCalledTimes(1)
    const [{ id, data }] = mockUpdateMutate.mock.calls[0] as [{ id: number; data: Partial<Settings> }]
    expect(id).toBe(1)
    expect(data.model).toBe('gpt-4o-mini')
    expect(toast.success).toHaveBeenCalledWith('Setting updated')
  })

  it('does not send api_key in edit if user has not modified field', async () => {
    const user = userEvent.setup()
    mockUpdateMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /edit default/i }))
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    const [{ data }] = mockUpdateMutate.mock.calls[0] as [{ id: number; data: Partial<Settings> }]
    expect(data).not.toHaveProperty('api_key')
  })

  it('sends api_key in edit when user modifies field', async () => {
    const user = userEvent.setup()
    mockUpdateMutate.mockImplementation((_data: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /edit default/i }))
    const apiKeyInput = screen.getByLabelText('API Key')
    await user.clear(apiKeyInput)
    await user.type(apiKeyInput, 'sk-new-key')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    const [{ data }] = mockUpdateMutate.mock.calls[0] as [{ id: number; data: Partial<Settings> }]
    expect(data.api_key).toBe('sk-new-key')
  })

  it('calls delete mutation when clicking delete', async () => {
    const user = userEvent.setup()
    mockDeleteMutate.mockImplementation((_id: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /delete anthropic prod/i }))

    expect(mockDeleteMutate).toHaveBeenCalledWith(2, expect.any(Object))
    expect(toast.success).toHaveBeenCalledWith('"Anthropic Prod" deleted')
  })

  it('calls activate mutation when clicking activate', async () => {
    const user = userEvent.setup()
    mockActivateMutate.mockImplementation((_id: unknown, opts: { onSuccess: () => void }) => {
      opts.onSuccess()
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /activate anthropic prod/i }))

    expect(mockActivateMutate).toHaveBeenCalledWith(2, expect.any(Object))
    expect(toast.success).toHaveBeenCalledWith('"Anthropic Prod" is now active')
  })

  it('shows inline validation errors on 422', async () => {
    const user = userEvent.setup()
    const { ApiError } = await import('@/lib/api')
    const apiError = new ApiError(422, { errors: { name: ["has already been taken"] } })

    mockCreateMutate.mockImplementation((_data: unknown, opts: { onError: (err: Error) => void }) => {
      opts.onError(apiError)
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /add setting/i }))
    await user.type(screen.getByLabelText('Name'), 'Duplicate')
    await user.click(screen.getByRole('button', { name: /create setting/i }))

    expect(screen.getByText('has already been taken')).toBeInTheDocument()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('shows error toast on network failure', async () => {
    const user = userEvent.setup()
    mockCreateMutate.mockImplementation((_data: unknown, opts: { onError: (err: Error) => void }) => {
      opts.onError(new Error('Network error'))
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /add setting/i }))
    await user.type(screen.getByLabelText('Name'), 'Test')
    await user.click(screen.getByRole('button', { name: /create setting/i }))

    expect(toast.error).toHaveBeenCalledWith('Failed to create setting')
  })

  it('toggles API key visibility in dialog', async () => {
    const user = userEvent.setup()
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /add setting/i }))

    const apiKeyInput = screen.getByLabelText('API Key')
    expect(apiKeyInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: /show api key/i }))
    expect(apiKeyInput).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: /hide api key/i }))
    expect(apiKeyInput).toHaveAttribute('type', 'password')
  })

  it('shows base URL field only when provider is ollama in dialog', async () => {
    const user = userEvent.setup()
    mockUseSettings.mockReturnValue({
      data: [{
        ...defaultSettings[0],
        provider: 'ollama',
      }],
      isLoading: false,
    })
    renderSettingsPage()

    await user.click(screen.getByRole('button', { name: /edit default/i }))

    expect(screen.getByLabelText('Base URL')).toBeInTheDocument()

    // Switch to openai
    await user.click(screen.getByLabelText('Provider'))
    const listbox = await screen.findByRole('listbox')
    await user.click(within(listbox).getByText('OpenAI'))

    await waitFor(() => {
      expect(screen.queryByLabelText('Base URL')).not.toBeInTheDocument()
    })
  })
})
