import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SessionCard } from './SessionCard'
import type { TailoringSession } from '@/types/tailor'

const baseSession: TailoringSession = {
  id: 1,
  original_resume: '# John Doe\nSoftware Engineer',
  job_description: 'We are looking for a senior developer with experience in React and TypeScript.',
  job_url: 'https://example.com/jobs/1',
  tailored_resume: '# John Doe\nSenior Software Engineer with React and TypeScript expertise.',
  provider: 'openai',
  model: 'gpt-4o',
  status: 'completed',
  error_message: null,
  created_at: '2025-01-15T15:42:00Z',
}

describe('SessionCard', () => {
  it('renders date, status badge, and preview text', () => {
    render(<SessionCard session={baseSession} onDelete={vi.fn()} />)

    expect(screen.getByText(/jan 15, 2025/i)).toBeInTheDocument()
    expect(screen.getByText('completed')).toBeInTheDocument()
    expect(screen.getByText('openai / gpt-4o')).toBeInTheDocument()
    expect(screen.getByText(baseSession.job_description)).toBeInTheDocument()
  })

  it('truncates long job descriptions at 100 characters', () => {
    const longDescription = 'A'.repeat(150)
    const session = { ...baseSession, job_description: longDescription }

    render(<SessionCard session={session} onDelete={vi.fn()} />)

    expect(screen.getByText('A'.repeat(100) + '...')).toBeInTheDocument()
  })

  it('expand toggle shows and hides detail', async () => {
    const user = userEvent.setup()
    render(<SessionCard session={baseSession} onDelete={vi.fn()} />)

    expect(screen.queryByText('Tailored Resume')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /expand/i }))
    expect(screen.getByText('Tailored Resume')).toBeInTheDocument()
    expect(screen.getByText(/Senior Software Engineer with React and TypeScript expertise/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /collapse/i }))
    expect(screen.queryByText('Tailored Resume')).not.toBeInTheDocument()
  })

  it('shows correct status badge colors', () => {
    const statuses: { status: TailoringSession['status']; color: string }[] = [
      { status: 'completed', color: 'bg-green-100' },
      { status: 'failed', color: 'bg-red-100' },
      { status: 'processing', color: 'bg-yellow-100' },
    ]

    for (const { status, color } of statuses) {
      const { unmount } = render(
        <SessionCard session={{ ...baseSession, status }} onDelete={vi.fn()} />,
      )
      const badge = screen.getByText(status)
      expect(badge.className).toContain(color)
      unmount()
    }
  })
})
