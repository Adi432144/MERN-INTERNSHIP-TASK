import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

const mockFetch = vi.fn()
global.fetch = mockFetch

const jsonResponse = (data, ok = true) => ({ ok, json: async () => data })

beforeEach(() => {
  mockFetch.mockReset()
})

describe('auth context and form', () => {
  it('shows loading, then login form when no session exists', async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ error: 'Not authenticated' }, false))
    render(<App />)
    expect(screen.getByText('Loading...')).toBeTruthy()
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeTruthy()
  })

  it('restores session from /me and logs out', async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ user: { name: 'Ali Khan', email: 'ali@example.com' } }))
      .mockResolvedValueOnce(jsonResponse({ message: 'Logged out' }))
    render(<App />)
    expect(await screen.findByText('Welcome, Ali Khan')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeTruthy()
  })

  it('validates inputs with clear messages', async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ error: 'Not authenticated' }, false))
    render(<App />)
    await screen.findByRole('heading', { name: 'Login' })

    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(screen.getByRole('alert').textContent).toBe('Email is required')

    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'bad' } })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(screen.getByRole('alert').textContent).toBe('Email is invalid')

    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'ali@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: '123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(screen.getByRole('alert').textContent).toBe('Password must be at least 6 characters')
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('logs in, shows the user, and displays server errors', async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ error: 'Not authenticated' }, false))
      .mockResolvedValueOnce(jsonResponse({ error: 'Invalid email or password' }, false))
      .mockResolvedValueOnce(jsonResponse({ user: { name: 'Ali Khan', email: 'ali@example.com' } }))
    render(<App />)
    await screen.findByRole('heading', { name: 'Login' })

    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'ali@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'wrong1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Invalid email or password')

    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'secret1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Welcome, Ali Khan')).toBeTruthy()

    await waitFor(() => {
      const call = mockFetch.mock.calls[2]
      expect(call[0]).toBe('/api/auth/login')
      expect(JSON.parse(call[1].body)).toEqual({ email: 'ali@example.com', password: 'secret1' })
    })
  })

  it('switches to register mode and requires a valid name', async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ error: 'Not authenticated' }, false))
    render(<App />)
    await screen.findByRole('heading', { name: 'Login' })
    fireEvent.click(screen.getByRole('button', { name: 'Need an account? Register' }))
    expect(screen.getByRole('heading', { name: 'Register' })).toBeTruthy()
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'A' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(screen.getByRole('alert').textContent).toBe('Name must be at least 2 characters')
  })
})
