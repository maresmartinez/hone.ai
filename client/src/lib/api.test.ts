import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api, ApiError } from './api'

const fetchMock = vi.fn()
globalThis.fetch = fetchMock

beforeEach(() => {
  fetchMock.mockReset()
})

describe('ApiError', () => {
  it('includes status and data', () => {
    const error = new ApiError(422, { errors: { name: ['is required'] } })
    expect(error.status).toBe(422)
    expect(error.data).toEqual({ errors: { name: ['is required'] } })
    expect(error.message).toBe('API error 422')
    expect(error).toBeInstanceOf(Error)
  })
})

describe('api.get', () => {
  it('calls fetch with correct URL and headers', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1 }),
    })

    const result = await api.get<{ id: number }>('/settings')

    expect(fetchMock).toHaveBeenCalledWith('/api/v1/settings', {
      headers: { 'Content-Type': 'application/json' },
    })
    expect(result).toEqual({ id: 1 })
  })

  it('throws ApiError on non-ok response', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 404,
      json: () => Promise.resolve({ error: 'Not found' }),
    })

    await expect(api.get('/missing')).rejects.toThrow(ApiError)
    await expect(api.get('/missing')).rejects.toMatchObject({
      status: 404,
      data: { error: 'Not found' },
    })
  })
})

describe('api.patch', () => {
  it('sends PATCH with JSON body', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ updated: true }),
    })

    await api.patch('/settings', { name: 'test' })

    expect(fetchMock).toHaveBeenCalledWith('/api/v1/settings', {
      headers: { 'Content-Type': 'application/json' },
      method: 'PATCH',
      body: JSON.stringify({ name: 'test' }),
    })
  })
})

describe('api.post', () => {
  it('sends POST with JSON body', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1 }),
    })

    await api.post('/tailor', { resume: 'data' })

    expect(fetchMock).toHaveBeenCalledWith('/api/v1/tailor', {
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
      body: JSON.stringify({ resume: 'data' }),
    })
  })
})

describe('api.delete', () => {
  it('sends DELETE request', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    })

    await api.delete('/settings')

    expect(fetchMock).toHaveBeenCalledWith('/api/v1/settings', {
      headers: { 'Content-Type': 'application/json' },
      method: 'DELETE',
    })
  })
})
