import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import * as api from './api.js'

vi.mock('./api.js', () => ({
  getHealth: vi.fn(),
  getBooks: vi.fn(),
  createBook: vi.fn(),
  errorMessage: (err, fallback) => err?.response?.data?.error || err?.message || fallback,
}))

const books = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', category: 'non-fiction', copies: 4 },
  { id: 2, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'science', copies: 2 },
]

beforeEach(() => {
  vi.clearAllMocks()
  api.getHealth.mockResolvedValue({ status: 'ok', service: 'library-catalog-api', app: 'Shelfwise Catalogue', env: 'test' })
  api.getBooks.mockResolvedValue(books)
})

describe('production library catalogue', () => {
  it('loads health and books and shows the env-mapped status', async () => {
    render(<App />)
    expect(screen.getByText('Loading catalogue...')).toBeTruthy()
    expect(await screen.findByText('The Pragmatic Programmer')).toBeTruthy()
    expect(screen.getByText('API online · test')).toBeTruthy()
    expect(screen.getByText('A Brief History of Time')).toBeTruthy()
  })

  it('shows an error and retries', async () => {
    api.getBooks.mockRejectedValueOnce(new Error('Network Error'))
    render(<App />)
    expect((await screen.findByRole('alert')).textContent).toContain('Network Error')
    api.getBooks.mockResolvedValueOnce(books)
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('The Pragmatic Programmer')).toBeTruthy()
  })

  it('validates form edge cases before calling the API', async () => {
    render(<App />)
    await screen.findByText('The Pragmatic Programmer')

    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toBe('Title is required')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'x'.repeat(121) } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Ali' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '9780134494166' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toBe('Title must be 120 characters or fewer')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Clean Architecture' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Robert C. Martin' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: 'bad' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toContain('ISBN must be 10-17 characters')

    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '9780134494166' } })
    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: 'many' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect(screen.getByRole('alert').textContent).toBe('Copies must be a whole number')
    expect(api.createBook).not.toHaveBeenCalled()
  })

  it('creates a book and shows server-side duplicate errors', async () => {
    api.createBook.mockResolvedValueOnce({ id: 9, title: 'Clean Architecture', author: 'Robert C. Martin', isbn: '9780134494166', category: 'non-fiction', copies: 2 })
    render(<App />)
    await screen.findByText('The Pragmatic Programmer')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Clean Architecture' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Robert C. Martin' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '978-0-13-449416-6' } })
    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'non-fiction' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))

    expect(await screen.findByText('Clean Architecture')).toBeTruthy()
    expect(api.createBook).toHaveBeenCalledWith({
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '978-0-13-449416-6',
      copies: 2,
      category: 'non-fiction',
    })

    api.createBook.mockRejectedValueOnce({ response: { data: { error: 'ISBN already exists' } } })
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Dup' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Someone' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '9780134494166' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    expect((await screen.findByRole('alert')).textContent).toBe('ISBN already exists')
  })

  it('searches via the API', async () => {
    api.getBooks.mockResolvedValueOnce(books).mockResolvedValueOnce([books[1]])
    render(<App />)
    await screen.findByText('The Pragmatic Programmer')
    fireEvent.change(screen.getByLabelText('Search books'), { target: { value: 'hawking' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    await waitFor(() => expect(api.getBooks).toHaveBeenLastCalledWith('hawking'))
    expect(await screen.findByText('A Brief History of Time')).toBeTruthy()
  })
})
