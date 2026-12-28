import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { createBook, getBooks, getHealth } from './api.js'

vi.mock('./api.js', () => ({
  getHealth: vi.fn(),
  getBooks: vi.fn(),
  createBook: vi.fn(),
}))

const health = { status: 'ok', service: 'library-api', env: 'development' }
const cleanCode = { id: 1, title: 'Clean Code', author: 'Robert C. Martin', copies: 3, category: 'non-fiction' }
const refactoring = { id: 2, title: 'Refactoring', author: 'Martin Fowler', copies: 2, category: 'non-fiction' }

beforeEach(() => {
  vi.clearAllMocks()
})

describe('library management init app', () => {
  it('shows a loader then the API status and catalogue', async () => {
    getHealth.mockResolvedValue(health)
    getBooks.mockResolvedValue([cleanCode])
    render(<App />)
    expect(screen.getByText('Loading library catalogue...')).toBeTruthy()

    expect(await screen.findByText('Clean Code')).toBeTruthy()
    expect(screen.getByText('Robert C. Martin')).toBeTruthy()
    expect(screen.getByText('API connected · development')).toBeTruthy()
    expect(screen.getByText('3 copies available')).toBeTruthy()
  })

  it('handles an API failure without crashing and retries', async () => {
    getHealth.mockResolvedValue(health)
    getBooks.mockRejectedValueOnce(new Error('Network Error'))
    render(<App />)
    expect((await screen.findByRole('alert')).textContent).toContain('Network Error')

    getBooks.mockResolvedValueOnce([cleanCode])
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Clean Code')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('validates the search box and shows the empty result state', async () => {
    getHealth.mockResolvedValue(health)
    getBooks.mockResolvedValueOnce([cleanCode, refactoring])
    render(<App />)
    await screen.findByText('Clean Code')

    const search = screen.getByLabelText('Search books')
    fireEvent.change(search, { target: { value: 'a' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    expect(screen.getByText('Type at least 2 characters to search')).toBeTruthy()
    expect(getBooks).toHaveBeenCalledTimes(1)

    getBooks.mockResolvedValueOnce([])
    fireEvent.change(search, { target: { value: '  quantum  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByText('No books match your search.')).toBeTruthy()
    expect(getBooks).toHaveBeenLastCalledWith('quantum')
  })

  it('validates edge-case book input before calling the API', async () => {
    getHealth.mockResolvedValue(health)
    getBooks.mockResolvedValue([])
    render(<App />)
    await screen.findByText('No books in the catalogue yet. Add your first book.')

    const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Add book' }))
    const title = screen.getByLabelText('Title')
    const author = screen.getByLabelText('Author')
    const copies = screen.getByLabelText('Copies')

    submit()
    expect(screen.getByText('Title is required')).toBeTruthy()

    fireEvent.change(title, { target: { value: 'x'.repeat(121) } })
    fireEvent.change(author, { target: { value: 'Ali' } })
    submit()
    expect(screen.getByText('Title must be 120 characters or fewer')).toBeTruthy()

    fireEvent.change(title, { target: { value: 'Refactoring' } })
    fireEvent.change(author, { target: { value: 'A' } })
    submit()
    expect(screen.getByText('Author must be at least 2 characters')).toBeTruthy()

    fireEvent.change(author, { target: { value: 'Martin Fowler' } })
    for (const bad of ['abc', '2.5', '501']) {
      fireEvent.change(copies, { target: { value: bad } })
      submit()
      expect(screen.getByText('Copies must be a whole number between 0 and 500')).toBeTruthy()
    }
    expect(createBook).not.toHaveBeenCalled()
  })

  it('adds a valid book and shows server errors', async () => {
    getHealth.mockResolvedValue(health)
    getBooks.mockResolvedValue([])
    createBook.mockResolvedValueOnce(refactoring)
    render(<App />)
    await screen.findByText('No books in the catalogue yet. Add your first book.')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: '  Refactoring  ' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Martin Fowler' } })
    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'non-fiction' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add book' }))

    expect(await screen.findByText('Refactoring')).toBeTruthy()
    expect(createBook).toHaveBeenCalledWith({
      title: 'Refactoring',
      author: 'Martin Fowler',
      copies: 2,
      category: 'non-fiction',
    })
    expect(screen.getByLabelText('Title').value).toBe('')

    createBook.mockRejectedValueOnce({ response: { data: { error: 'Internal server error' } } })
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Another Book' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Some Author' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add book' }))
    await waitFor(() => expect(screen.getByText('Internal server error')).toBeTruthy())
  })
})
