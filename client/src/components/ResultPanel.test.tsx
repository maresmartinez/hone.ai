import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResultPanel } from './ResultPanel'

const defaultProps = {
  tailoredResume: 'Tailored resume content here',
  provider: 'openai',
  model: 'gpt-4o',
  onReset: vi.fn(),
}

describe('ResultPanel', () => {
  it('renders the tailored resume text', () => {
    render(<ResultPanel {...defaultProps} />)

    expect(screen.getByText('Tailored resume content here')).toBeInTheDocument()
  })

  it('shows provider/model badge', () => {
    render(<ResultPanel {...defaultProps} />)

    expect(screen.getByText('openai / gpt-4o')).toBeInTheDocument()
  })

  it('copies text to clipboard when copy button is clicked', async () => {
    const user = userEvent.setup()
    render(<ResultPanel {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /copy to clipboard/i }))

    const clipboardText = await navigator.clipboard.readText()
    expect(clipboardText).toBe('Tailored resume content here')
  })

  it('shows "Copied!" feedback after clicking copy', async () => {
    const user = userEvent.setup()
    render(<ResultPanel {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /copy to clipboard/i }))

    expect(screen.getByRole('button', { name: /copied!/i })).toBeInTheDocument()
  })

  it('calls onReset when "New Tailoring" is clicked', async () => {
    const onReset = vi.fn()
    const user = userEvent.setup()
    render(<ResultPanel {...defaultProps} onReset={onReset} />)

    await user.click(screen.getByRole('button', { name: /new tailoring/i }))

    expect(onReset).toHaveBeenCalledTimes(1)
  })
})
