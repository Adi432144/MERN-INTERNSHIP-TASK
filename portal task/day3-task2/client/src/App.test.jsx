import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import api from './api.js'

vi.mock('./api.js', () => ({ default: { get: vi.fn(), post: vi.fn() } }))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('tasks dashboard', () => {
  it('shows a loader then the fetched tasks', async () => {
    api.get.mockResolvedValueOnce({ data: [{ id: 1, title: 'Learn hooks' }] })
    render(<App />)
    expect(screen.getByText('Loading tasks...')).toBeTruthy()
    expect(await screen.findByText('Learn hooks')).toBeTruthy()
    expect(screen.queryByText('Loading tasks...')).toBeNull()
  })

  it('shows an error and reloads on retry', async () => {
    api.get
      .mockRejectedValueOnce(new Error('Network Error'))
      .mockResolvedValueOnce({ data: [{ id: 2, title: 'Recovered task' }] })
    render(<App />)
    expect((await screen.findByRole('alert')).textContent).toContain('Could not load tasks')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Recovered task')).toBeTruthy()
  })

  it('validates empty and short titles before calling the API', async () => {
    api.get.mockResolvedValueOnce({ data: [] })
    render(<App />)
    await screen.findByText('No tasks yet. Add one above.')

    const input = screen.getByPlaceholderText('Add a task...')
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByRole('alert').textContent).toBe('Task title is required')

    fireEvent.change(input, { target: { value: 'ab' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByRole('alert').textContent).toBe('Task title must be at least 3 characters')
    expect(api.post).not.toHaveBeenCalled()
  })

  it('adds a task through the API and clears the input', async () => {
    api.get.mockResolvedValueOnce({ data: [] })
    api.post.mockResolvedValueOnce({ data: { id: 1, title: 'New task', done: false } })
    render(<App />)
    await screen.findByText('No tasks yet. Add one above.')

    const input = screen.getByPlaceholderText('Add a task...')
    fireEvent.change(input, { target: { value: '  New task  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByText('New task')).toBeTruthy()
    expect(api.post).toHaveBeenCalledWith('/tasks', { title: 'New task' })
    expect(input.value).toBe('')
  })

  it('shows the server error when adding a task fails', async () => {
    api.get.mockResolvedValueOnce({ data: [] })
    api.post.mockRejectedValueOnce({ response: { data: { error: 'Title already exists' } } })
    render(<App />)
    await screen.findByText('No tasks yet. Add one above.')

    fireEvent.change(screen.getByPlaceholderText('Add a task...'), { target: { value: 'Valid title' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Title already exists')
  })
})
