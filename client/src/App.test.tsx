import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@/components/ThemeProvider'
import Layout from '@/components/Layout'
import TailorPage from '@/pages/TailorPage'
import HistoryPage from '@/pages/HistoryPage'
import SettingsPage from '@/pages/SettingsPage'

const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <TailorPage /> },
      { path: '/history', element: <HistoryPage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
]

function renderWithRoute(initialRoute: string): ReturnType<typeof render> {
  const router = createMemoryRouter(routes, { initialEntries: [initialRoute] })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  localStorage.removeItem('theme')
  document.documentElement.classList.remove('dark')
})

describe('App routing', () => {
  it('renders Tailor page at /', () => {
    renderWithRoute('/')
    expect(screen.getByRole('heading', { name: /tailor/i })).toBeInTheDocument()
  })

  it('renders History page at /history', () => {
    renderWithRoute('/history')
    expect(screen.getByRole('heading', { name: /history/i })).toBeInTheDocument()
  })

  it('renders Settings page at /settings', () => {
    renderWithRoute('/settings')
    expect(screen.getByRole('heading', { name: /settings/i })).toBeInTheDocument()
  })
})
