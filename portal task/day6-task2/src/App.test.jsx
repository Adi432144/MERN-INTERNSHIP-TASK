import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { validateBookInput, validateLoanInput } from './utils/validation.js'

const fillBook = ({ title, author, isbn, copies, category }) => {
  if (title !== undefined) fireEvent.change(screen.getByLabelText('Title'), { target: { value: title } })
  if (author !== undefined) fireEvent.change(screen.getByLabelText('Author'), { target: { value: author } })
  if (isbn !== undefined) fireEvent.change(screen.getByLabelText('ISBN'), { target: { value: isbn } })
  if (copies !== undefined) fireEvent.change(screen.getByLabelText('Copies'), { target: { value: copies } })
  if (category !== undefined) fireEvent.change(screen.getByLabelText('Category'), { target: { value: category } })
}

const addBook = () => fireEvent.click(screen.getByRole('button', { name: 'Add to catalogue' }))

describe('library dashboard modular views', () => {
  it('renders summary stats and the seeded catalogue', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Library catalogue' })).toBeTruthy()
    expect(screen.getByText('Titles catalogued')).toBeTruthy()
    expect(screen.getByText('15 copies total')).toBeTruthy()
    expect(screen.getByText('10')).toBeTruthy()
    expect(screen.getByText('The Pragmatic Programmer')).toBeTruthy()
    expect(screen.getByText('Sapiens')).toBeTruthy()
    expect(screen.getByText('3 of 4 available')).toBeTruthy()
    expect(screen.getByText('All on loan')).toBeTruthy()
  })

  it('filters the catalogue by search and shows the empty state for no matches', () => {
    render(<App />)
    const search = screen.getByLabelText('Search catalogue')
    fireEvent.change(search, { target: { value: 'hawking' } })
    expect(screen.getByText('A Brief History of Time')).toBeTruthy()
    expect(screen.queryByText('Clean Code')).toBeNull()
    expect(screen.getByText('1 shown')).toBeTruthy()

    fireEvent.change(search, { target: { value: 'no-such-title' } })
    expect(screen.getByText('No books match “no-such-title”')).toBeTruthy()
  })

  it('validates book form edge cases: empty, too long and wrong copies', async () => {
    render(<App />)
    const alert = async (text) => expect((await screen.findByRole('alert')).textContent).toBe(text)

    addBook()
    await alert('Title is required')

    fillBook({ title: 'x'.repeat(121), author: 'Ali', isbn: '9780134757599' })
    addBook()
    await alert('Title must be 120 characters or fewer')

    fillBook({ title: 'Refactoring', author: 'A', isbn: '9780134757599' })
    addBook()
    await alert('Author must be at least 2 characters')

    fillBook({ author: 'Martin Fowler', isbn: 'abc' })
    addBook()
    expect((await screen.findByRole('alert')).textContent).toContain('ISBN must be 10-17 characters')

    fillBook({ isbn: '978-0-13-475759-9', copies: 'many' })
    addBook()
    await alert('Copies must be a number')

    fillBook({ copies: '501' })
    addBook()
    await alert('Copies must be between 0 and 500')
    expect(screen.getByText('Titles catalogued').closest('article').textContent).toContain('5')
  })

  it('adds a valid book, normalizes ISBN, updates stats and rejects duplicates', async () => {
    render(<App />)
    fillBook({ title: '  Refactoring  ', author: '  Martin Fowler  ', isbn: '978-0-13-475759-9', copies: '2', category: 'non-fiction' })
    addBook()

    expect(await screen.findByText('Refactoring')).toBeTruthy()
    expect(screen.getByText('Martin Fowler')).toBeTruthy()
    expect(screen.getByText('9780134757599')).toBeTruthy()
    expect(screen.getByText('2 of 2 available')).toBeTruthy()
    expect(screen.getByText('17 copies total')).toBeTruthy()
    expect(screen.getByLabelText('Title').value).toBe('')

    fillBook({ title: 'Duplicate Book', author: 'Some Author', isbn: '9780134757599' })
    addBook()
    expect((await screen.findByRole('alert')).textContent).toBe('A book with this ISBN already exists')
  })

  it('switches to members and shows inactive status and open loan counts', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Members/ }))
    expect(screen.getByRole('heading', { name: 'Members' })).toBeTruthy()
    const memberCard = screen.getByText('Hamza Ali').closest('article')
    expect(within(memberCard).getByText('Inactive')).toBeTruthy()
    const ayeshaCard = screen.getByText('Ayesha Khan').closest('article')
    expect(within(ayeshaCard).getByText('2')).toBeTruthy()
    expect(within(ayeshaCard).getByText('premium')).toBeTruthy()
  })

  it('creates loans with validation, updates availability and returns books', async () => {
    const alert = async (text) => expect((await screen.findByRole('alert')).textContent).toBe(text)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Circulation/ }))
    expect(screen.getByRole('heading', { name: 'Loans & returns' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Create loan' }))
    await alert('Choose a book to lend')

    fireEvent.change(screen.getByLabelText('Book'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('Member'), { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create loan' }))
    await screen.findByText('6 records')

    fireEvent.change(screen.getByLabelText('Book'), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText('Member'), { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create loan' }))
    await alert('No copies available')

    fireEvent.change(screen.getByLabelText('Book'), { target: { value: '4' } })
    fireEvent.change(screen.getByLabelText('Member'), { target: { value: '4' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create loan' }))
    await alert('Member is inactive')

    fireEvent.change(screen.getByLabelText('Member'), { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create loan' }))
    await screen.findByText('7 records')
    expect(screen.getAllByText('The Midnight Library').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /Catalogue/ }))
    const briefRow = screen.getByText('A Brief History of Time').closest('tr')
    expect(within(briefRow).getByText('All on loan')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Circulation/ }))
    const returnButtons = screen.getAllByRole('button', { name: 'Return' })
    fireEvent.click(returnButtons[0])
    expect(await screen.findAllByText('returned')).not.toHaveLength(0)
  })

  it('validates loan input utility against wrong types and malformed data', () => {
    const books = [{ id: 1, title: 'Clean Code', copies: 2, available: 1 }]
    const members = [{ id: 2, name: 'Bilal', active: true }, { id: 3, name: 'Old', active: false }]
    const loans = []
    expect(validateLoanInput(null, books, members, loans).error).toBe('Loan input must be an object')
    expect(validateLoanInput([], books, members, loans).error).toBe('Loan input must be an object')
    expect(validateLoanInput({ bookId: 1, memberId: 2 }, null, members, loans).error).toBe('Library data is unavailable')
    expect(validateLoanInput({ bookId: 'abc', memberId: 2 }, books, members, loans).error).toBe('Book id is invalid')
    expect(validateLoanInput({ bookId: 1, memberId: 3 }, books, members, loans).error).toBe('Member is inactive')
    expect(validateLoanInput({ bookId: 1, memberId: 2 }, books, members, loans)).toEqual({ value: { bookId: 1, memberId: 2 } })
  })

  it('validates book input utility for null, wrong types and very large values', () => {
    expect(validateBookInput(null).error).toBe('Book input must be an object')
    expect(validateBookInput([]).error).toBe('Book input must be an object')
    expect(validateBookInput({ title: 42, author: 'Ali', isbn: '1234567890' }).error).toBe('Title must be a string')
    expect(validateBookInput({ title: 'Valid Title', author: ['Ali'], isbn: '1234567890' }).error).toBe('Author must be a string')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: 1234567890 }).error).toBe('ISBN must be a string')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 1.5 }).error).toBe('Copies must be a whole number')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 'many' }).error).toBe('Copies must be a number')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', category: 'comics' }).error).toContain('Category must be one of')
    const oversized = validateBookInput({ title: 'x'.repeat(5000), author: 'Ali', isbn: '1234567890' })
    expect(oversized.error).toBe('Title must be 120 characters or fewer')
    const ok = validateBookInput({ title: '  Dune  ', author: 'Frank Herbert', isbn: '978-0-441-17271-9', copies: 3, category: 'FICTION' })
    expect(ok).toEqual({
      value: { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', copies: 3, category: 'fiction' },
    })
  })

  it('catches render failures in the error boundary and recovers', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Bomb = ({ explode }) => {
      if (explode) throw new Error('Wrong-type prop exploded')
      return <p>Recovered view</p>
    }
    const { rerender } = render(
      <ErrorBoundary>
        <Bomb explode />
      </ErrorBoundary>
    )
    expect(screen.getByRole('alert').textContent).toContain('unexpected error')
    rerender(
      <ErrorBoundary>
        <Bomb explode={false} />
      </ErrorBoundary>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByText('Recovered view')).toBeTruthy()
    spy.mockRestore()
  })
})
