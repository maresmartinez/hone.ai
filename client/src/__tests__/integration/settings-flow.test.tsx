import { describe, it, expect, afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import SettingsPage from '@/pages/SettingsPage'
import { server } from '@/mocks/server'
import { resetMockSettings } from '@/mocks/handlers'

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }))
afterEach(() => {
  server.resetHandlers()
  resetMockSettings()
})
afterAll(() => server.close())

function renderSettings(): ReturnType<typeof render> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <MemoryRouter initialEntries={['/settings']}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('Settings Flow', () => {
  beforeEach(() => {
    resetMockSettings()
  })

  it('loads settings and displays the Default card', async () => {
    renderSettings()

    const card = await screen.findByText('Default')
    expect(card).toBeInTheDocument()

    const cardEl = card.closest('[data-slot="card"]')!
    expect(within(cardEl).getByText('Active')).toBeInTheDocument()
    expect(within(cardEl).getByText(/openai/i)).toBeInTheDocument()
  })

  it('creates a new setting via the dialog', async () => {
    const user = userEvent.setup()
    renderSettings()

    await screen.findByText('Default')

    await user.click(screen.getByRole('button', { name: /add setting/i }))

    await user.type(screen.getByLabelText('Name'), 'My Anthropic')
    await user.click(screen.getByLabelText('Provider'))
    const listbox = await screen.findByRole('listbox')
    await user.click(within(listbox).getByText('Anthropic'))
    await user.clear(screen.getByLabelText('Model'))
    await user.type(screen.getByLabelText('Model'), 'claude-sonnet-4-5-20250929')

    await user.click(screen.getByRole('button', { name: /create setting/i }))

    await screen.findByText('My Anthropic')
  })

  it('edits an existing setting via the dialog', async () => {
    const user = userEvent.setup()
    renderSettings()

    await screen.findByText('Default')

    await user.click(screen.getByRole('button', { name: /edit default/i }))

    const modelInput = screen.getByLabelText('Model')
    await user.clear(modelInput)
    await user.type(modelInput, 'gpt-4o-mini')

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await screen.findByText(/gpt-4o-mini/)
  })
})
