import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorState } from './ErrorState'

describe('ErrorState', () => {
  it('renders the error message', () => {
    render(<ErrorState message="Something went wrong" onRetry={vi.fn()} onEdit={vi.fn()} />)

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('calls onRetry when Retry button is clicked', async () => {
    const onRetry = vi.fn()
    const user = userEvent.setup()
    render(<ErrorState message="Error" onRetry={onRetry} onEdit={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /^retry$/i }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('calls onEdit when Edit & Retry button is clicked', async () => {
    const onEdit = vi.fn()
    const user = userEvent.setup()
    render(<ErrorState message="Error" onRetry={vi.fn()} onEdit={onEdit} />)

    await user.click(screen.getByRole('button', { name: /edit & retry/i }))

    expect(onEdit).toHaveBeenCalledTimes(1)
  })
})
