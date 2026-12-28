const DAY_MS = 24 * 60 * 60 * 1000

const fail = (status, message) => Object.assign(new Error(message), { status })

const SEED_BOOKS = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', category: 'non-fiction', copies: 4, availableCopies: 3 },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'non-fiction', copies: 3, availableCopies: 2 },
  { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'science', copies: 2, availableCopies: 1 },
  { id: 4, title: 'The Midnight Library', author: 'Matt Haig', isbn: '9780525559474', category: 'fiction', copies: 5, availableCopies: 4 },
  { id: 5, title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', category: 'history', copies: 1, availableCopies: 0 },
]

const SEED_MEMBERS = [
  { id: 1, name: 'Ayesha Khan', email: 'ayesha@example.com', tier: 'premium', active: true },
  { id: 2, name: 'Bilal Ahmed', email: 'bilal@example.com', tier: 'student', active: true },
  { id: 3, name: 'Sara Malik', email: 'sara@example.com', tier: 'basic', active: true },
  { id: 4, name: 'Hamza Ali', email: 'hamza@example.com', tier: 'basic', active: false },
]

export function createStore({ borrowDays = 14, finePerDay = 0.5, seed = true, now = () => new Date() } = {}) {
  const current = now()
  const iso = (date) => new Date(date).toISOString()
  const daysFromNow = (days) => iso(current.getTime() + days * DAY_MS)

  const books = seed ? SEED_BOOKS.map((book) => ({ ...book })) : []
  const members = seed ? SEED_MEMBERS.map((member) => ({ ...member })) : []
  const loans = seed
    ? [
        { id: 1, bookId: 1, memberId: 1, borrowedAt: daysFromNow(-6), dueDate: daysFromNow(8), returnedAt: null },
        { id: 2, bookId: 2, memberId: 2, borrowedAt: daysFromNow(-18), dueDate: daysFromNow(-4), returnedAt: null },
        { id: 3, bookId: 4, memberId: 3, borrowedAt: daysFromNow(-3), dueDate: daysFromNow(11), returnedAt: null },
        { id: 4, bookId: 5, memberId: 1, borrowedAt: daysFromNow(-22), dueDate: daysFromNow(2), returnedAt: null },
        { id: 5, bookId: 3, memberId: 2, borrowedAt: daysFromNow(-1), dueDate: daysFromNow(13), returnedAt: null },
      ]
    : []

  let nextBookId = books.reduce((max, book) => Math.max(max, book.id), 0) + 1
  let nextLoanId = loans.reduce((max, loan) => Math.max(max, loan.id), 0) + 1

  const decorateLoan = (loan) => {
    const book = books.find((item) => item.id === loan.bookId)
    const member = members.find((item) => item.id === loan.memberId)
    let status = 'active'
    let overdueDays = 0
    if (loan.returnedAt) {
      status = 'returned'
    } else if (new Date(loan.dueDate).getTime() < now().getTime()) {
      status = 'overdue'
      overdueDays = Math.ceil((now().getTime() - new Date(loan.dueDate).getTime()) / DAY_MS)
    }
    const fine = Math.round(overdueDays * finePerDay * 100) / 100
    return {
      ...loan,
      status,
      overdueDays,
      fine,
      book: book ? { id: book.id, title: book.title, author: book.author, isbn: book.isbn } : null,
      member: member ? { id: member.id, name: member.name, email: member.email } : null,
    }
  }

  return {
    listBooks({ search = '', category = '' } = {}) {
      const query = String(search || '').trim().toLowerCase()
      const cat = String(category || '').trim().toLowerCase()
      return books.filter((book) => {
        const matchesQuery =
          !query || [book.title, book.author, book.isbn, book.category].some((v) => v.toLowerCase().includes(query))
        const matchesCat = !cat || book.category === cat
        return matchesQuery && matchesCat
      })
    },
    findByIsbn: (isbn) => books.find((book) => book.isbn === isbn),
    addBook(data) {
      const book = { id: nextBookId++, ...data, availableCopies: data.copies }
      books.unshift(book)
      return book
    },
    listMembers: () => members,
    listLoans({ status = '' } = {}) {
      const all = loans.map(decorateLoan).sort((a, b) => new Date(b.borrowedAt) - new Date(a.borrowedAt))
      return status ? all.filter((loan) => loan.status === status) : all
    },
    createLoan({ bookId, memberId }) {
      const book = books.find((item) => item.id === bookId)
      if (!book) throw fail(404, 'Book not found')
      const member = members.find((item) => item.id === memberId)
      if (!member) throw fail(404, 'Member not found')
      if (!member.active) throw fail(409, 'Member is inactive')
      if (book.availableCopies < 1) throw fail(409, 'No copies available')
      if (loans.some((loan) => !loan.returnedAt && loan.bookId === bookId && loan.memberId === memberId)) {
        throw fail(409, 'Member already has this book on loan')
      }
      const loan = {
        id: nextLoanId++,
        bookId,
        memberId,
        borrowedAt: now().toISOString(),
        dueDate: iso(now().getTime() + borrowDays * DAY_MS),
        returnedAt: null,
      }
      loans.unshift(loan)
      book.availableCopies -= 1
      return decorateLoan(loan)
    },
    returnLoan(id) {
      const loan = loans.find((item) => item.id === id)
      if (!loan) throw fail(404, 'Loan not found')
      if (loan.returnedAt) throw fail(409, 'Loan already returned')
      loan.returnedAt = now().toISOString()
      const book = books.find((item) => item.id === loan.bookId)
      if (book) book.availableCopies = Math.min(book.copies, book.availableCopies + 1)
      return decorateLoan(loan)
    },
  }
}
