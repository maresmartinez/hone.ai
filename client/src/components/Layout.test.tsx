import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Layout from './Layout'
import { ThemeProvider } from './ThemeProvider'

function renderLayout(initialRoute = '/'): ReturnType<typeof render> {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Layout />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

beforeEach(() => {
  localStorage.removeItem('theme')
  document.documentElement.classList.remove('dark')
})

describe('Layout', () => {
  it('renders sidebar with all 3 nav links', () => {
    renderLayout()

    expect(screen.getByRole('link', { name: /tailor/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /history/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument()
  })

  it('highlights active link for current route', () => {
    renderLayout('/settings')

    const settingsLink = screen.getByRole('link', { name: /settings/i })
    expect(settingsLink.className).toContain('bg-accent')

    const tailorLink = screen.getByRole('link', { name: /tailor/i })
    expect(tailorLink.className).toContain('text-muted-foreground')
  })

  it('dark mode toggle changes theme class', async () => {
    const user = userEvent.setup()
    renderLayout()

    // Initially should be system (no dark class unless prefers-color-scheme)
    const toggleButton = screen.getByRole('button', { name: /toggle theme/i })

    // Click to cycle: system -> light -> dark
    await user.click(toggleButton)
    await user.click(toggleButton)

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
