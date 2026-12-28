import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import * as api from './api.js'
import { parseCopies, validateBookInput, validateLoanSelection } from './utils/validation.js'

vi.mock('./api.js', () => ({
  getHealth: vi.fn(),
  getBooks: vi.fn(),
  addBook: vi.fn(),
  getMembers: vi.fn(),
  getLoans: vi.fn(),
  createLoan: vi.fn(),
  returnLoan: vi.fn(),
}))

const healthInfo = {
  status: 'ok',
  service: 'library-hub-api',
  env: 'test',
  policy: { borrowDays: 14, finePerDay: 0.5, maxCopies: 500 },
}

const pragmatic = { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', category: 'non-fiction', copies: 4, availableCopies: 3 }
const cleanCode = { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'non-fiction', copies: 3, availableCopies: 2 }
const brief = { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'science', copies: 2, availableCopies: 1 }
const sapiens = { id: 5, title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', category: 'history', copies: 1, availableCopies: 0 }
const seedBooks = [pragmatic, cleanCode, brief, sapiens]

const ayesha = { id: 1, name: 'Ayesha Khan', email: 'ayesha@example.com', tier: 'premium', active: true }
const bilal = { id: 2, name: 'Bilal Ahmed', email: 'bilal@example.com', tier: 'student', active: true }
const hamza = { id: 4, name: 'Hamza Ali', email: 'hamza@example.com', tier: 'basic', active: false }
const seedMembers = [ayesha, bilal, hamza]

const activeLoan = {
  id: 1,
  bookId: 2,
  memberId: 1,
  borrowedAt: '2026-06-09T10:00:00.000Z',
  dueDate: '2026-06-23T10:00:00.000Z',
  returnedAt: null,
  status: 'active',
  overdueDays: 0,
  fine: 0,
  book: { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884' },
  member: { id: 1, name: 'Ayesha Khan', email: 'ayesha@example.com' },
}
const overdueLoan = {
  id: 2,
  bookId: 1,
  memberId: 2,
  borrowedAt: '2026-05-28T10:00:00.000Z',
  dueDate: '2026-06-11T10:00:00.000Z',
  returnedAt: null,
  status: 'overdue',
  overdueDays: 4,
  fine: 2,
  book: { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224' },
  member: { id: 2, name: 'Bilal Ahmed', email: 'bilal@example.com' },
}
const seedLoans = [activeLoan, overdueLoan]

const regions = () => ({
  catalogue: screen.getByRole('region', { name: 'Library catalogue' }),
  loans: screen.getByRole('region', { name: 'Loans & returns' }),
  bookForm: screen.getByRole('region', { name: 'Add a book' }),
  loanForm: screen.getByRole('region', { name: 'Issue a loan' }),
})

const deferred = () => {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const serverError = (message) => Object.assign(new Error(message), { response: { data: { error: message } } })

beforeEach(() => {
  vi.resetAllMocks()
  api.getHealth.mockResolvedValue(healthInfo)
  api.getBooks.mockResolvedValue(seedBooks)
  api.getMembers.mockResolvedValue(seedMembers)
  api.getLoans.mockResolvedValue(seedLoans)
})

describe('library context + hook sync client', () => {
  it('shows loaders first, then renders synced stats, catalogue, loans and API policy', async () => {
    const booksDeferred = deferred()
    const loansDeferred = deferred()
    api.getBooks.mockReturnValue(booksDeferred.promise)
    api.getLoans.mockReturnValue(loansDeferred.promise)

    render(<App />)
    expect(screen.getByRole('heading', { name: 'One context, every synced view' })).toBeTruthy()
    const { catalogue, loans } = regions()
    expect(within(catalogue).getByText('Loading catalogue...')).toBeTruthy()
    expect(within(loans).getByText('Loading loans...')).toBeTruthy()
    expect(screen.getByText('Checking API...')).toBeTruthy()

    await act(async () => {
      booksDeferred.resolve(seedBooks)
      loansDeferred.resolve(seedLoans)
    })

    expect(await within(catalogue).findByText('Clean Code')).toBeTruthy()
    expect(within(catalogue).getByText('The Pragmatic Programmer')).toBeTruthy()
    expect(within(catalogue).getByText('2 of 3 available')).toBeTruthy()
    expect(within(catalogue).getByText('0 of 1 available')).toBeTruthy()
    expect(within(catalogue).queryByText('Loading catalogue...')).toBeNull()

    expect(await within(loans).findByText('Bilal Ahmed')).toBeTruthy()
    expect(within(loans).getByText('overdue')).toBeTruthy()
    expect(within(loans).getByText('4 days overdue · Fine $2.00')).toBeTruthy()
    expect(within(loans).getByText('active')).toBeTruthy()
    expect(within(loans).getByText('Due Jun 23, 2026')).toBeTruthy()

    const stat = (label) => screen.getByText(label).closest('article')
    expect(within(stat('Titles in view')).getByText('4')).toBeTruthy()
    expect(within(stat('Titles in view')).getByText('10 copies across the shelf')).toBeTruthy()
    expect(within(stat('Copies available')).getByText('6')).toBeTruthy()
    expect(within(stat('Active members')).getByText('2')).toBeTruthy()
    expect(within(stat('Active members')).getByText('3 registered')).toBeTruthy()
    expect(within(stat('Overdue loans')).getByText('1')).toBeTruthy()
    expect(within(stat('Overdue loans')).getByText('2 loans open')).toBeTruthy()

    expect(await screen.findByText('API online · 14-day loans · $0.50/day overdue')).toBeTruthy()
  })

  it('re-queries books through debounced search and category filters, with an empty-filter state', async () => {
    api.getBooks.mockImplementation(({ search = '', category = '' } = {}) => {
      let list = seedBooks
      if (category) list = list.filter((book) => book.category === category)
      const query = String(search).trim().toLowerCase()
      if (query) list = list.filter((book) => [book.title, book.author, book.isbn].some((value) => value.toLowerCase().includes(query)))
      return Promise.resolve(list)
    })

    render(<App />)
    const { catalogue } = regions()
    expect(await within(catalogue).findByText('Sapiens')).toBeTruthy()
    expect(api.getBooks).toHaveBeenCalledWith({ search: '', category: '' }, expect.anything())

    const searchInput = within(catalogue).getByLabelText('Search catalogue')
    fireEvent.change(searchInput, { target: { value: 'hawking' } })
    await waitFor(() => expect(api.getBooks).toHaveBeenLastCalledWith({ search: 'hawking', category: '' }, expect.anything()))
    await waitFor(() => expect(within(catalogue).queryByText('Sapiens')).toBeNull())
    expect(within(catalogue).getByText('A Brief History of Time')).toBeTruthy()
    expect(within(catalogue).getByText('1 title in view')).toBeTruthy()

    fireEvent.change(within(catalogue).getByLabelText('Filter category'), { target: { value: 'science' } })
    await waitFor(() => expect(api.getBooks).toHaveBeenLastCalledWith({ search: 'hawking', category: 'science' }, expect.anything()))
    expect(within(catalogue).getByText('A Brief History of Time')).toBeTruthy()

    fireEvent.change(searchInput, { target: { value: 'zzz' } })
    await waitFor(() => expect(api.getBooks).toHaveBeenLastCalledWith({ search: 'zzz', category: 'science' }, expect.anything()))
    expect(await within(catalogue).findByText('No books match the current filters')).toBeTruthy()

    fireEvent.click(within(catalogue).getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(api.getBooks).toHaveBeenLastCalledWith({ search: '', category: '' }, expect.anything()))
    expect(await within(catalogue).findByText('Sapiens')).toBeTruthy()
    expect(searchInput.value).toBe('')
    expect(within(catalogue).getByLabelText('Filter category').value).toBe('')
  })

  it('keeps showing stale rows with a Syncing chip while a filter request is in flight', async () => {
    render(<App />)
    const { catalogue } = regions()
    expect(await within(catalogue).findByText('Sapiens')).toBeTruthy()
    expect(within(catalogue).queryByText('Syncing...')).toBeNull()

    const pending = deferred()
    api.getBooks.mockReturnValueOnce(pending.promise)
    fireEvent.change(within(catalogue).getByLabelText('Filter category'), { target: { value: 'science' } })

    expect(within(catalogue).getByText('Syncing...')).toBeTruthy()
    expect(within(catalogue).getByText('Sapiens')).toBeTruthy()
    expect(within(catalogue).getByText('Clean Code')).toBeTruthy()

    await act(async () => {
      pending.resolve([brief])
    })

    expect(within(catalogue).getByText('A Brief History of Time')).toBeTruthy()
    expect(within(catalogue).queryByText('Sapiens')).toBeNull()
    expect(within(catalogue).queryByText('Syncing...')).toBeNull()
  })

  it('isolates a catalogue failure and recovers through Retry without affecting other panels', async () => {
    api.getBooks.mockRejectedValueOnce(serverError('Catalogue database unavailable'))

    render(<App />)
    const { catalogue, loans } = regions()

    expect((await within(catalogue).findByRole('alert')).textContent).toContain('Catalogue database unavailable')
    expect(await within(loans).findByText('Bilal Ahmed')).toBeTruthy()
    expect(within(loans).queryByRole('alert')).toBeNull()

    fireEvent.click(within(catalogue).getByRole('button', { name: 'Retry' }))
    expect(await within(catalogue).findByText('Clean Code')).toBeTruthy()
    expect(within(catalogue).queryByRole('alert')).toBeNull()
  })

  it('validates add-book edge cases before calling the API, then syncs the new title into the catalogue', async () => {
    render(<App />)
    const { catalogue, bookForm } = regions()
    await within(catalogue).findByText('Clean Code')

    const field = (label) => within(bookForm).getByLabelText(label)
    const clickAdd = () => fireEvent.click(within(bookForm).getByRole('button', { name: 'Add to catalogue' }))
    const alertText = async (text) => expect((await within(bookForm).findByRole('alert')).textContent).toBe(text)

    clickAdd()
    await alertText('Title is required')

    fireEvent.change(field('Title'), { target: { value: 'x'.repeat(121) } })
    fireEvent.change(field('Author'), { target: { value: 'Ali' } })
    fireEvent.change(field('ISBN'), { target: { value: '978-0-13-475759-9' } })
    clickAdd()
    await alertText('Title must be 120 characters or fewer')

    fireEvent.change(field('Title'), { target: { value: 'Refactoring' } })
    fireEvent.change(field('Author'), { target: { value: 'A' } })
    clickAdd()
    await alertText('Author must be at least 2 characters')

    fireEvent.change(field('Author'), { target: { value: 'Martin Fowler' } })
    fireEvent.change(field('ISBN'), { target: { value: 'abc' } })
    clickAdd()
    expect((await within(bookForm).findByRole('alert')).textContent).toContain('ISBN must be 10-17 characters')

    fireEvent.change(field('ISBN'), { target: { value: '978-0-13-475759-9' } })
    fireEvent.change(field('Copies'), { target: { value: 'many' } })
    clickAdd()
    await alertText('Copies must be a number')

    fireEvent.change(field('Copies'), { target: { value: '2.5' } })
    clickAdd()
    await alertText('Copies must be a whole number')

    fireEvent.change(field('Copies'), { target: { value: '501' } })
    clickAdd()
    await alertText('Copies must be between 0 and 500')
    expect(api.addBook).not.toHaveBeenCalled()

    const refactoring = { id: 6, title: 'Refactoring', author: 'Martin Fowler', isbn: '9780134757599', category: 'non-fiction', copies: 2, availableCopies: 2 }
    api.addBook.mockResolvedValue(refactoring)
    api.getBooks.mockResolvedValueOnce([refactoring, ...seedBooks])

    fireEvent.change(field('Copies'), { target: { value: '2' } })
    fireEvent.change(field('Category'), { target: { value: 'non-fiction' } })
    clickAdd()

    const notice = await within(bookForm).findByRole('status')
    expect(notice.textContent).toBe('Added “Refactoring” to the catalogue.')
    expect(api.addBook).toHaveBeenCalledWith({
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9780134757599',
      copies: 2,
      category: 'non-fiction',
    })
    expect(await within(catalogue).findByText('Refactoring')).toBeTruthy()
    expect(within(catalogue).getByText('2 of 2 available')).toBeTruthy()
    expect(field('Title').value).toBe('')

    const stat = (label) => screen.getByText(label).closest('article')
    expect(within(stat('Titles in view')).getByText('5')).toBeTruthy()
    expect(within(stat('Titles in view')).getByText('12 copies across the shelf')).toBeTruthy()
    expect(within(stat('Copies available')).getByText('8')).toBeTruthy()
  })

  it('surfaces a server rejection from add-book and keeps the typed values', async () => {
    render(<App />)
    const { catalogue, bookForm } = regions()
    await within(catalogue).findByText('Clean Code')

    api.addBook.mockRejectedValueOnce(serverError('ISBN already exists'))
    fireEvent.change(within(bookForm).getByLabelText('Title'), { target: { value: 'Clean Code' } })
    fireEvent.change(within(bookForm).getByLabelText('Author'), { target: { value: 'Robert C. Martin' } })
    fireEvent.change(within(bookForm).getByLabelText('ISBN'), { target: { value: '9780132350884' } })
    fireEvent.click(within(bookForm).getByRole('button', { name: 'Add to catalogue' }))

    expect((await within(bookForm).findByRole('alert')).textContent).toBe('ISBN already exists')
    expect(within(bookForm).getByLabelText('Title').value).toBe('Clean Code')
    expect(api.addBook).toHaveBeenCalledTimes(1)
  })

  it('validates loan selections, shows server conflicts and resyncs both hooks after issuing a loan', async () => {
    render(<App />)
    const { catalogue, loans, loanForm } = regions()
    await within(catalogue).findByText('Clean Code')

    expect(within(loanForm).queryByRole('option', { name: /Sapiens/ })).toBeNull()
    expect(within(loanForm).queryByRole('option', { name: /Hamza/ })).toBeNull()

    const issue = () => fireEvent.click(within(loanForm).getByRole('button', { name: 'Issue loan' }))

    issue()
    expect((await within(loanForm).findByRole('alert')).textContent).toBe('Choose a book to lend')

    fireEvent.change(within(loanForm).getByLabelText('Book'), { target: { value: '3' } })
    issue()
    expect((await within(loanForm).findByRole('alert')).textContent).toBe('Choose a member')

    fireEvent.change(within(loanForm).getByLabelText('Member'), { target: { value: '1' } })
    api.createLoan.mockRejectedValueOnce(serverError('Member already has this book on loan'))
    issue()
    expect((await within(loanForm).findByRole('alert')).textContent).toBe('Member already has this book on loan')
    expect(api.createLoan).toHaveBeenCalledWith({ bookId: 3, memberId: 1 })

    const newLoan = {
      id: 6,
      bookId: 3,
      memberId: 1,
      borrowedAt: '2026-06-15T12:00:00.000Z',
      dueDate: '2026-06-29T12:00:00.000Z',
      returnedAt: null,
      status: 'active',
      overdueDays: 0,
      fine: 0,
      book: { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163' },
      member: { id: 1, name: 'Ayesha Khan', email: 'ayesha@example.com' },
    }
    api.createLoan.mockResolvedValueOnce(newLoan)
    api.getLoans.mockResolvedValueOnce([newLoan, ...seedLoans])
    api.getBooks.mockResolvedValueOnce(seedBooks.map((book) => (book.id === 3 ? { ...book, availableCopies: 0 } : book)))
    issue()

    const notice = await within(loanForm).findByRole('status')
    expect(notice.textContent).toBe('Loan issued — due Jun 29, 2026.')
    expect(api.createLoan).toHaveBeenLastCalledWith({ bookId: 3, memberId: 1 })

    expect(await within(loans).findByText('A Brief History of Time')).toBeTruthy()
    expect(within(catalogue).getByText('0 of 2 available')).toBeTruthy()
    expect(within(screen.getByText('Copies available').closest('article')).getByText('5')).toBeTruthy()
    expect(within(loanForm).getByLabelText('Book').value).toBe('')
    expect(within(loanForm).getByLabelText('Member').value).toBe('')
  })

  it('returns loans through the API, shows errors, then filters the synced records by status', async () => {
    render(<App />)
    const { catalogue, loans } = regions()
    await within(catalogue).findByText('Clean Code')
    await within(loans).findByText('Bilal Ahmed')

    const overdueCard = within(loans).getByText('The Pragmatic Programmer').closest('article')
    api.returnLoan.mockRejectedValueOnce(serverError('Loan already returned'))
    fireEvent.click(within(overdueCard).getByRole('button', { name: 'Return' }))
    expect((await within(loans).findByRole('alert')).textContent).toBe('Loan already returned')

    const returnedLoan = { ...activeLoan, status: 'returned', returnedAt: '2026-06-15T12:00:00.000Z' }
    api.returnLoan.mockResolvedValueOnce(returnedLoan)
    api.getLoans.mockResolvedValueOnce([returnedLoan, overdueLoan])
    api.getBooks.mockResolvedValueOnce(seedBooks.map((book) => (book.id === 2 ? { ...book, availableCopies: 3 } : book)))

    const activeCard = within(loans).getByText('Clean Code').closest('article')
    fireEvent.click(within(activeCard).getByRole('button', { name: 'Return' }))

    expect(api.returnLoan).toHaveBeenLastCalledWith(1)
    await waitFor(() => {
      const card = within(loans).getByText('Clean Code').closest('article')
      expect(within(card).getByText('returned')).toBeTruthy()
      expect(within(card).getByText('Returned Jun 15, 2026')).toBeTruthy()
      expect(within(card).queryByRole('button', { name: 'Return' })).toBeNull()
    })
    expect(within(loans).queryByRole('alert')).toBeNull()
    expect(await within(catalogue).findByText('3 of 3 available')).toBeTruthy()

    fireEvent.click(within(loans).getByRole('button', { name: 'Overdue' }))
    expect(within(loans).queryByText('Clean Code')).toBeNull()
    expect(within(loans).getByText('The Pragmatic Programmer')).toBeTruthy()

    fireEvent.click(within(loans).getByRole('button', { name: 'Returned' }))
    expect(within(loans).getByText('Clean Code')).toBeTruthy()
    expect(within(loans).queryByText('The Pragmatic Programmer')).toBeNull()

    fireEvent.click(within(loans).getByRole('button', { name: 'All' }))
    expect(within(loans).getByText('Clean Code')).toBeTruthy()
    expect(within(loans).getByText('The Pragmatic Programmer')).toBeTruthy()
  })

  it('validates book and loan utilities against wrong types and very large values', () => {
    expect(parseCopies(' 12 ')).toBe(12)
    expect(parseCopies('')).toBeUndefined()
    expect(parseCopies('many')).toBe('many')

    expect(validateBookInput(null).error).toBe('Book input must be an object')
    expect(validateBookInput([]).error).toBe('Book input must be an object')
    expect(validateBookInput({}).error).toBe('Title is required')
    expect(validateBookInput({ title: 42, author: 'Ali', isbn: '1234567890' }).error).toBe('Title must be a string')
    expect(validateBookInput({ title: 'x'.repeat(5000), author: 'Ali', isbn: '1234567890' }).error).toBe('Title must be 120 characters or fewer')
    expect(validateBookInput({ title: 'Valid Title', author: ['Ali'], isbn: '1234567890' }).error).toBe('Author must be a string')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: 1234567890 }).error).toBe('ISBN must be a string')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 'many' }).error).toBe('Copies must be a number')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 1.5 }).error).toBe('Copies must be a whole number')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 9999 }).error).toBe('Copies must be between 0 and 500')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', category: 7 }).error).toBe('Category must be a string')
    expect(validateBookInput({ title: 'Valid Title', author: 'Ali', isbn: '1234567890', category: 'comics' }).error).toBe(
      'Category must be one of: fiction, non-fiction, science, history, other'
    )
    expect(validateBookInput({ title: '  Dune  ', author: 'Frank Herbert', isbn: '978-0-441-17271-9', copies: 3, category: 'FICTION' })).toEqual({
      value: { title: 'Dune', author: 'Frank Herbert', isbn: '9780441172719', copies: 3, category: 'fiction' },
    })

    expect(validateLoanSelection(null).error).toBe('Loan input must be an object')
    expect(validateLoanSelection([]).error).toBe('Loan input must be an object')
    expect(validateLoanSelection({}).error).toBe('Choose a book to lend')
    expect(validateLoanSelection({ bookId: 3 }).error).toBe('Choose a member')
    expect(validateLoanSelection({ bookId: '   ', memberId: 1 }).error).toBe('Choose a book to lend')
    expect(validateLoanSelection({ bookId: [1], memberId: 1 }).error).toBe('Book id must be a positive integer')
    expect(validateLoanSelection({ bookId: 1.5, memberId: 1 }).error).toBe('Book id must be a positive integer')
    expect(validateLoanSelection({ bookId: '0', memberId: 1 }).error).toBe('Book id must be a positive integer')
    expect(validateLoanSelection({ bookId: 3, memberId: -2 }).error).toBe('Member id must be a positive integer')
    expect(validateLoanSelection({ bookId: '3', memberId: '1' })).toEqual({ value: { bookId: 3, memberId: 1 } })
  })

  it('catches render failures in the error boundary and recovers', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Bomb = ({ explode }) => {
      if (explode) throw new Error('Unexpected render crash')
      return <p>Recovered view</p>
    }
    const { rerender } = render(
      <ErrorBoundary>
        <Bomb explode />
      </ErrorBoundary>
    )
    expect(screen.getByRole('alert').textContent).toContain('Something went wrong')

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
