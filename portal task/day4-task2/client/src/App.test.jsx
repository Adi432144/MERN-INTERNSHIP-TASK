import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import api from './api.js'

vi.mock('./api.js', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}))

const releaseProduction = {
  id: 2,
  version: 'v2.4.0',
  title: 'Realtime CRM sync',
  notes: 'Socket.IO broadcasts for company and contact changes.',
  channel: 'production',
  createdAt: '2026-12-18T09:00:00.000Z',
}
const releaseStaging = {
  id: 1,
  version: 'v2.3.1',
  title: 'Auth token rotation',
  notes: 'Refresh cookie hardening.',
  channel: 'staging',
  createdAt: '2026-12-15T13:30:00.000Z',
}
const health = { status: 'ok', env: 'production', uptime: 42 }

const mockGet = (releases, healthData = health) => {
  api.get.mockImplementation((url) =>
    Promise.resolve({ data: url === '/releases' ? releases : healthData })
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('release board', () => {
  it('shows a loader then releases, stats and API health', async () => {
    mockGet([releaseProduction, releaseStaging])
    render(<App />)
    expect(screen.getByText('Loading release board...')).toBeTruthy()

    expect(await screen.findByText('Realtime CRM sync')).toBeTruthy()
    expect(screen.getByText('Auth token rotation')).toBeTruthy()
    expect(screen.getByText('v2.4.0')).toBeTruthy()
    expect(screen.getByText('2 releases')).toBeTruthy()
    expect(screen.getByText('API online · production')).toBeTruthy()
    expect(screen.queryByText('Loading release board...')).toBeNull()
  })

  it('shows an error and reloads on retry', async () => {
    api.get.mockRejectedValue(new Error('Network Error'))
    render(<App />)
    expect((await screen.findByRole('alert')).textContent).toContain('Network Error')

    mockGet([releaseProduction])
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Realtime CRM sync')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('validates the release form before calling the API', async () => {
    mockGet([])
    render(<App />)
    await screen.findByText('No releases yet. Publish your first release.')

    const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Publish release' }))
    submit()
    expect(screen.getByText('Version is required')).toBeTruthy()

    const version = screen.getByLabelText('Version')
    const title = screen.getByLabelText('Title')
    const notes = screen.getByLabelText('Notes')

    fireEvent.change(version, { target: { value: '2.4' } })
    submit()
    expect(screen.getByText('Version must look like v1.2.3')).toBeTruthy()

    fireEvent.change(version, { target: { value: 'v2.5.0' } })
    submit()
    expect(screen.getByText('Title is required')).toBeTruthy()

    fireEvent.change(title, { target: { value: 'ab' } })
    submit()
    expect(screen.getByText('Title must be at least 3 characters')).toBeTruthy()

    fireEvent.change(title, { target: { value: 'Valid release' } })
    fireEvent.change(notes, { target: { value: 'x'.repeat(301) } })
    submit()
    expect(screen.getByText('Notes must be 300 characters or fewer')).toBeTruthy()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('publishes a release through the API and prepends it to the list', async () => {
    mockGet([releaseProduction])
    api.post.mockResolvedValueOnce({
      data: {
        id: 3,
        version: 'v2.5.0',
        title: 'Bundle splitting',
        notes: 'Separate vendor chunks for better caching.',
        channel: 'production',
        createdAt: '2026-12-23T10:00:00.000Z',
      },
    })
    render(<App />)
    await screen.findByText('Realtime CRM sync')

    fireEvent.change(screen.getByLabelText('Version'), { target: { value: '  v2.5.0  ' } })
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: '  Bundle splitting  ' } })
    fireEvent.change(screen.getByLabelText('Channel'), { target: { value: 'production' } })
    fireEvent.change(screen.getByLabelText('Notes'), {
      target: { value: '  Separate vendor chunks for better caching.  ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Publish release' }))

    expect(await screen.findByText('Bundle splitting')).toBeTruthy()
    expect(api.post).toHaveBeenCalledWith('/releases', {
      version: 'v2.5.0',
      title: 'Bundle splitting',
      channel: 'production',
      notes: 'Separate vendor chunks for better caching.',
    })
    expect(screen.getByText('2 releases')).toBeTruthy()
    expect(screen.getByLabelText('Version').value).toBe('')
    expect(screen.getByLabelText('Title').value).toBe('')
    expect(screen.getByLabelText('Notes').value).toBe('')
    expect(screen.getByLabelText('Channel').value).toBe('production')
  })

  it('shows the server error for a duplicate version and keeps the form values', async () => {
    mockGet([releaseProduction])
    api.post.mockRejectedValueOnce({ response: { data: { error: 'Version already exists' } } })
    render(<App />)
    await screen.findByText('Realtime CRM sync')

    fireEvent.change(screen.getByLabelText('Version'), { target: { value: 'v2.4.0' } })
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Duplicate release' } })
    fireEvent.click(screen.getByRole('button', { name: 'Publish release' }))

    expect((await screen.findByText('Version already exists')).textContent).toBe('Version already exists')
    expect(screen.getByLabelText('Version').value).toBe('v2.4.0')
    expect(screen.getByText('1 release')).toBeTruthy()
  })
})
