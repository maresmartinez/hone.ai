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

  it('dark mode toggle changes theme class on single click', async () => {
    const user = userEvent.setup()
    renderLayout()

    // Initially system resolves to light (matchMedia mock returns false)
    const toggleButton = screen.getByRole('button', { name: /switch to dark mode/i })

    // Single click should switch to dark
    await user.click(toggleButton)
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    // Button label should now offer light mode
    const lightButton = screen.getByRole('button', { name: /switch to light mode/i })
    await user.click(lightButton)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})
