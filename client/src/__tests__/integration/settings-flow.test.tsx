import { describe, it, expect, afterAll, afterEach, beforeAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import SettingsPage from '@/pages/SettingsPage'
import { server } from '@/mocks/server'

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }))
afterEach(() => server.resetHandlers())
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
  it('loads settings, edits, saves, and shows toast', async () => {
    const user = userEvent.setup()
    renderSettings()

    // Wait for settings to load
    await screen.findByLabelText('Provider')

    // Verify form is populated
    expect(screen.getByLabelText('Model')).toHaveValue('gpt-4o')

    // Change model
    await user.clear(screen.getByLabelText('Model'))
    await user.type(screen.getByLabelText('Model'), 'gpt-4o-mini')

    // Save
    await user.click(screen.getByRole('button', { name: /save settings/i }))

    // See toast
    await screen.findByText('Settings saved')
  })
})
