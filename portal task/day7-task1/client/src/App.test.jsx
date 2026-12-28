import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import * as api from './api.js'
import { validateBookInput } from './bookValidation.js'

vi.mock('./api.js', () => ({
  getMe: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  getBooks: vi.fn(),
  addBook: vi.fn(),
  deleteBook: vi.fn(),
}))

const librarian = { id: 'u1', name: 'Omar Librarian', email: 'omar@example.com', role: 'librarian', initials: 'OL' }
const reader = { id: 'u2', name: 'Ayesha Khan', email: 'ayesha@example.com', role: 'reader', initials: 'AK' }
const cleanCode = { id: 'b1', title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'non-fiction', copies: 3, availableCopies: 2 }
const refactoring = { id: 'b2', title: 'Refactoring', author: 'Martin Fowler', isbn: '9780134757599', category: 'non-fiction', copies: 2, availableCopies: 2 }

const fillLogin = (email, password) => {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('library JWT auth client', () => {
  it('shows a session loader, then the login screen when /auth/me fails', async () => {
    let rejectMe
    api.getMe.mockReturnValue(new Promise((_, reject) => { rejectMe = reject }))
    render(<App />)
    expect(screen.getByText('Checking your session...')).toBeTruthy()

    await act(async () => {
      rejectMe(Object.assign(new Error('Not authenticated'), { response: { data: { error: 'Not authenticated' } } }))
    })

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign in to library' })).toBeTruthy()
  })

  it('signs in, restores the user, loads the protected catalogue and signs out', async () => {
    api.getMe.mockRejectedValue(new Error('401'))
    api.login.mockResolvedValue({ user: librarian })
    api.getBooks.mockResolvedValue([cleanCode])
    api.logout.mockResolvedValue({ message: 'Logged out' })

    render(<App />)
    await screen.findByRole('heading', { name: 'Welcome back' })
    fillLogin('omar@example.com', 'secret1')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to library' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back, Omar' })).toBeTruthy()
    expect(screen.getByText('Librarian permissions active')).toBeTruthy()
    expect(await screen.findByText('Clean Code')).toBeTruthy()
    expect(screen.getByText('2 of 3 available')).toBeTruthy()
    expect(api.login).toHaveBeenCalledWith({ email: 'omar@example.com', password: 'secret1' })

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy()
    expect(api.logout).toHaveBeenCalledTimes(1)
  })

  it('validates login fields and displays server errors', async () => {
    api.getMe.mockRejectedValue(new Error('401'))
    render(<App />)
    await screen.findByRole('heading', { name: 'Welcome back' })

    fireEvent.click(screen.getByRole('button', { name: 'Sign in to library' }))
    expect(screen.getByRole('alert').textContent).toBe('Email is required')

    fillLogin('bad-email', 'secret1')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to library' }))
    expect(screen.getByRole('alert').textContent).toBe('Email is invalid')

    fillLogin('omar@example.com', '123')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to library' }))
    expect(screen.getByRole('alert').textContent).toBe('Password must be at least 6 characters')
    expect(api.login).not.toHaveBeenCalled()

    api.login.mockRejectedValueOnce(Object.assign(new Error('Request failed'), { response: { data: { error: 'Invalid email or password' } } }))
    fillLogin('omar@example.com', 'wrong-pass')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to library' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Invalid email or password')
  })

  it('registers a reader with edge-case validation and hides librarian actions', async () => {
    api.getMe.mockRejectedValue(new Error('401'))
    api.register.mockResolvedValue({ user: reader })
    api.getBooks.mockResolvedValue([])

    render(<App />)
    await screen.findByRole('heading', { name: 'Welcome back' })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(screen.getByRole('alert').textContent).toBe('Name is required')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'A' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(screen.getByRole('alert').textContent).toBe('Name must be at least 2 characters')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'x'.repeat(81) } })
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(screen.getByRole('alert').textContent).toBe('Name must be 80 characters or fewer')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: '  Ayesha Khan  ' } })
    fillLogin('ayesha@example.com', 'x'.repeat(73))
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(screen.getByRole('alert').textContent).toBe('Password must be 72 characters or fewer')
    expect(api.register).not.toHaveBeenCalled()

    fillLogin('ayesha@example.com', 'secret1')
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back, Ayesha' })).toBeTruthy()
    expect(screen.getByText('Reader permissions')).toBeTruthy()
    expect(await screen.findByText('No books in the catalogue yet')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Add to catalogue' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
    expect(api.register).toHaveBeenCalledWith({ name: 'Ayesha Khan', email: 'ayesha@example.com', password: 'secret1', role: 'reader' })
  })

  it('lets a librarian add books, validates edge cases and shows API errors', async () => {
    api.getMe.mockResolvedValue({ user: librarian })
    api.getBooks.mockResolvedValue([cleanCode])
    api.addBook.mockResolvedValueOnce(refactoring)

    render(<App />)
    expect(await screen.findByText('Clean Code')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Add a book' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toBe('Title is required')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'x'.repeat(121) } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Ali' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '978-0-13-475759-9' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toBe('Title must be 120 characters or fewer')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Refactoring' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Martin Fowler' } })
    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: 'many' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toBe('Copies must be a number')
    expect(api.addBook).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'non-fiction' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))

    expect(await screen.findByText('Refactoring')).toBeTruthy()
    expect(screen.getByText('2 of 2 available')).toBeTruthy()
    expect(api.addBook).toHaveBeenCalledWith({
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9780134757599',
      copies: 2,
      category: 'non-fiction',
    })
    expect(screen.getByLabelText('Title').value).toBe('')

    api.addBook.mockRejectedValueOnce(Object.assign(new Error('Conflict'), { response: { data: { error: 'ISBN already exists' } } }))
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Another Book' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Some Author' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '9780132350884' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect((await screen.findByRole('alert')).textContent).toBe('ISBN already exists')
  })

  it('shows a catalogue API failure with a working retry button', async () => {
    api.getMe.mockResolvedValue({ user: reader })
    api.getBooks.mockRejectedValueOnce(Object.assign(new Error('Network Error'), { response: { data: { error: 'Not authenticated' } } }))
    render(<App />)

    expect((await screen.findByRole('alert')).textContent).toContain('Not authenticated')
    api.getBooks.mockResolvedValueOnce([cleanCode])
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Clean Code')).toBeTruthy()
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  })

  it('validates book input utility for wrong types and very large values', () => {
    expect(validateBookInput(null).error).toBe('Book input must be an object')
    expect(validateBookInput([]).error).toBe('Book input must be an object')
    expect(validateBookInput({ title: 42, author: 'Ali', isbn: '1234567890' }).error).toBe('Title must be a string')
    expect(validateBookInput({ title: 'Valid', author: ['Ali'], isbn: '1234567890' }).error).toBe('Author must be a string')
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: 1234567890 }).error).toBe('ISBN must be a string')
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 'many' }).error).toBe('Copies must be a number')
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 2.5 }).error).toBe('Copies must be a whole number')
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 501 }).error).toBe('Copies must be between 0 and 500')
    expect(validateBookInput({ title: 'x'.repeat(5000), author: 'Ali', isbn: '1234567890' }).error).toBe('Title must be 120 characters or fewer')
    expect(validateBookInput({ title: 'Dune', author: 'Frank Herbert', isbn: '978-0-441-17271-9', copies: 3 })).toEqual({
      value: { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', copies: 3, category: 'other' },
    })
  })
})
