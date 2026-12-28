import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import api from './api.js'
import { validateBookInput, validateShelfInput } from './utils/validation.js'

const { socketMock } = vi.hoisted(() => {
  const handlers = {}
  return {
    socketMock: {
      handlers,
      on: vi.fn((event, fn) => {
        handlers[event] = fn
      }),
      off: vi.fn((event) => {
        delete handlers[event]
      }),
      disconnect: vi.fn(),
      fire: (event, ...args) => handlers[event]?.(...args),
    },
  }
})

vi.mock('./api.js', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))
vi.mock('socket.io-client', () => ({ io: vi.fn(() => socketMock) }))

const shelf = { _id: 's1', name: 'Science Bay', location: 'Wall 1' }
const shelfTwo = { _id: 's2', name: 'Novels', location: 'Wall 2' }
const book = {
  _id: 'b1',
  title: 'A Brief History of Time',
  author: 'Stephen Hawking',
  isbn: '9780553380163',
  category: 'science',
  copies: 2,
  shelf: { _id: 's1', name: 'Science Bay', location: 'Wall 1' },
}
const bookTwo = {
  _id: 'b2',
  title: 'The Midnight Library',
  author: 'Matt Haig',
  isbn: '9780525559474',
  category: 'fiction',
  copies: 1,
  shelf: { _id: 's2', name: 'Novels', location: 'Wall 2' },
}

const mockGet = (shelves, books) => {
  api.get.mockImplementation((url) => Promise.resolve({ data: url === '/shelves' ? shelves : books }))
}

beforeEach(() => {
  vi.clearAllMocks()
  for (const key of Object.keys(socketMock.handlers)) delete socketMock.handlers[key]
})

describe('interactive library CRM', () => {
  it('shows a loader, then the relational shelves + books and live socket state', async () => {
    mockGet([shelf], [book])
    render(<App />)
    expect(screen.getByText('Loading the relational catalogue...')).toBeTruthy()

    expect(await screen.findByText('A Brief History of Time')).toBeTruthy()
    expect(screen.getByText('9780553380163')).toBeTruthy()
    expect(screen.getAllByText('Science Bay').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Wall 1').length).toBeGreaterThan(0)
    expect(screen.getByText('1 book')).toBeTruthy()
    expect(screen.queryByText('Loading the relational catalogue...')).toBeNull()

    await act(async () => socketMock.fire('connect'))
    expect(screen.getByText('Live sync')).toBeTruthy()
  })

  it('shows an error banner and recovers through Retry', async () => {
    api.get.mockRejectedValue(new Error('Network Error'))
    render(<App />)
    expect((await screen.findByRole('alert')).textContent).toContain('Network Error')

    mockGet([shelf], [book])
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('A Brief History of Time')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('validates and creates shelves, then shows server conflicts', async () => {
    mockGet([], [])
    api.post
      .mockResolvedValueOnce({ data: shelf })
      .mockRejectedValueOnce({ response: { data: { error: 'Shelf name already exists' } } })
    render(<App />)
    expect(await screen.findByText('No shelves yet. Add one to start filing books.')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Add shelf' }))
    expect(screen.getByText('Shelf name is required')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Shelf name'), { target: { value: 'S' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add shelf' }))
    expect(screen.getByText('Shelf name must be at least 2 characters')).toBeTruthy()
    expect(api.post).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Shelf name'), { target: { value: '  Science Bay  ' } })
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Wall 1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add shelf' }))

    await waitFor(() => expect(api.post).toHaveBeenCalled())
    const shelfPanel = screen.getByRole('region', { name: 'Shelves' })
    await waitFor(() => expect(shelfPanel.textContent).toContain('Science Bay'))
    expect(api.post).toHaveBeenCalledWith('/shelves', { name: 'Science Bay', location: 'Wall 1' })

    fireEvent.change(screen.getByLabelText('Shelf name'), { target: { value: 'Science Bay' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add shelf' }))
    expect(await screen.findByText('Shelf name already exists')).toBeTruthy()
  })

  it('validates book input edge cases before calling the API, then creates a relational book', async () => {
    mockGet([shelf], [])
    api.post.mockResolvedValueOnce({ data: book })
    render(<App />)
    await screen.findByRole('region', { name: 'Shelves' })
    expect(screen.getByText('No books yet')).toBeTruthy()

    const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))
    const expectAlert = (text) => expect(screen.getByText(text)).toBeTruthy()

    submit()
    expectAlert('Title is required')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'x'.repeat(121) } })
    submit()
    expectAlert('Title must be 120 characters or fewer')

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Cosmos' } })
    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'C' } })
    submit()
    expectAlert('Author must be at least 2 characters')

    fireEvent.change(screen.getByLabelText('Author'), { target: { value: 'Carl Sagan' } })
    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: 'abc' } })
    submit()
    expectAlert('ISBN must be 10-17 characters using digits, X, hyphens or spaces')

    fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: '978-0-345-53943-4' } })
    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: 'many' } })
    submit()
    expectAlert('Copies must be a number')

    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: '2.5' } })
    submit()
    expectAlert('Copies must be a whole number')

    fireEvent.change(screen.getByLabelText('Copies'), { target: { value: '2' } })
    submit()
    expectAlert('Please select a shelf')
    expect(api.post).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Shelf'), { target: { value: 's1' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'science' } })
    submit()

    await waitFor(() => expect(api.post).toHaveBeenCalled())
    const catalogue = screen.getByRole('region', { name: 'Catalogue listing' })
    expect(await screen.findByText('A Brief History of Time')).toBeTruthy()
    expect(catalogue.textContent).toContain('Science Bay')
    expect(api.post).toHaveBeenLastCalledWith('/books', {
      title: 'Cosmos',
      author: 'Carl Sagan',
      isbn: '9780345539434',
      copies: 2,
      category: 'science',
      shelf: 's1',
    })
    expect(screen.getByLabelText('Title').value).toBe('')
  })

  it('removes a book through the hook and surfaces API errors', async () => {
    mockGet([shelf], [book])
    api.delete.mockResolvedValueOnce({ data: { message: 'Book deleted' } })
    render(<App />)
    expect(await screen.findByText('A Brief History of Time')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Remove A Brief History of Time' }))
    await waitFor(() => expect(screen.queryByText('A Brief History of Time')).toBeNull())
    expect(api.delete).toHaveBeenCalledWith('/books/b1')
    expect(screen.getByText('No books yet')).toBeTruthy()

    // bring data back via live refetch, then fail a delete
    mockGet([shelf], [book])
    await act(async () => socketMock.fire('library:changed'))
    await screen.findByText('A Brief History of Time')

    api.delete.mockRejectedValueOnce({ response: { data: { error: 'Book not found' } } })
    fireEvent.click(screen.getByRole('button', { name: 'Remove A Brief History of Time' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Book not found')
  })

  it('silently refetches both collections when the server broadcasts library:changed', async () => {
    mockGet([shelf], [book])
    render(<App />)
    await screen.findByText('A Brief History of Time')
    expect(api.get).toHaveBeenCalledWith('/shelves')
    expect(api.get).toHaveBeenCalledWith('/books')

    api.get.mockClear()
    mockGet([shelf, shelfTwo], [bookTwo])
    await act(async () => socketMock.fire('library:changed', { event: 'book:created' }))

    expect(await screen.findByText('The Midnight Library')).toBeTruthy()
    expect(screen.queryByText('A Brief History of Time')).toBeNull()
    expect(screen.getAllByText('Novels').length).toBeGreaterThan(0)
    expect(screen.getByText('1 book')).toBeTruthy()
    expect(screen.queryByText('Loading the relational catalogue...')).toBeNull()
    expect(api.get).toHaveBeenCalledWith('/shelves')
    expect(api.get).toHaveBeenCalledWith('/books')
  })

  it('validates the book utility against wrong types and very large input', () => {
    expect(validateBookInput(null).error).toBe('Book input must be an object')
    expect(validateBookInput([]).error).toBe('Book input must be an object')
    expect(validateBookInput({ title: 42, author: 'Ali', isbn: '1234567890', shelf: 'x' }).error).toBe('Title must be a string')
    expect(validateBookInput({ title: 'x'.repeat(5000), author: 'Ali', isbn: '1234567890', shelf: 'x' }).error).toBe(
      'Title must be 120 characters or fewer'
    )
    expect(validateBookInput({ title: 'Valid', author: ['Ali'], isbn: '1234567890', shelf: 'x' }).error).toBe('Author must be a string')
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: 123, shelf: 'x' }).error).toBe('ISBN must be a string')
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 'many', shelf: 'x' }).error).toBe(
      'Copies must be a number'
    )
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 501, shelf: 'x' }).error).toBe(
      'Copies must be between 0 and 500'
    )
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', category: 7, shelf: 'x' }).error).toBe(
      'Category must be a string'
    )
    expect(validateBookInput({ title: 'Valid', author: 'Ali', isbn: '1234567890', category: 'comics', shelf: 'x' }).error).toBe(
      'Category must be one of: fiction, non-fiction, science, history, other'
    )
    expect(validateBookInput({ title: 'Dune', author: 'Frank Herbert', isbn: '978-0-441-17271-9', copies: 3, category: 'FICTION', shelf: 's1' })).toEqual({
      value: { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', copies: 3, category: 'fiction', shelf: 's1' },
    })

    expect(validateShelfInput(null).error).toBe('Shelf input must be an object')
    expect(validateShelfInput([]).error).toBe('Shelf input must be an object')
    expect(validateShelfInput({ name: 42 }).error).toBe('Shelf name must be a string')
    expect(validateShelfInput({ name: 'x'.repeat(61) }).error).toBe('Shelf name must be 60 characters or fewer')
    expect(validateShelfInput({ name: 'Science', location: 7 }).error).toBe('Location must be a string')
    expect(validateShelfInput({ name: '  Science Bay  ', location: ' Wall 1 ' })).toEqual({
      value: { name: 'Science Bay', location: 'Wall 1' },
    })
  })
})
