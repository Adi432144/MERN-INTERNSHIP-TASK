export const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export function normalizeIsbn(value) {
  return value.replace(/[\s-]/g, '').toUpperCase()
}

export function validateBookInput(input) {
  if (!isPlainObject(input)) return { error: 'Book input must be an object' }

  const title = input.title
  if (title === undefined || title === null || (typeof title === 'string' && !title.trim())) {
    return { error: 'Title is required' }
  }
  if (typeof title !== 'string') return { error: 'Title must be a string' }
  const cleanTitle = title.trim()
  if (cleanTitle.length < 2) return { error: 'Title must be at least 2 characters' }
  if (cleanTitle.length > 120) return { error: 'Title must be 120 characters or fewer' }

  const author = input.author
  if (author === undefined || author === null || (typeof author === 'string' && !author.trim())) {
    return { error: 'Author is required' }
  }
  if (typeof author !== 'string') return { error: 'Author must be a string' }
  const cleanAuthor = author.trim()
  if (cleanAuthor.length < 2) return { error: 'Author must be at least 2 characters' }
  if (cleanAuthor.length > 80) return { error: 'Author must be 80 characters or fewer' }

  const rawIsbn = input.isbn
  if (rawIsbn === undefined || rawIsbn === null || (typeof rawIsbn === 'string' && !rawIsbn.trim())) {
    return { error: 'ISBN is required' }
  }
  if (typeof rawIsbn !== 'string') return { error: 'ISBN must be a string' }
  const trimmedIsbn = rawIsbn.trim()
  if (trimmedIsbn.length > 17) return { error: 'ISBN must be 17 characters or fewer' }
  if (!/^[0-9Xx\s-]{10,17}$/.test(trimmedIsbn)) {
    return { error: 'ISBN must be 10-17 characters using digits, X, hyphens or spaces' }
  }
  const isbn = normalizeIsbn(trimmedIsbn)
  if (isbn.length < 10 || isbn.length > 16) return { error: 'ISBN must contain 10-16 digits or X characters' }

  let copies = 1
  if (input.copies !== undefined && input.copies !== null && input.copies !== '') {
    if (typeof input.copies !== 'number' || Number.isNaN(input.copies)) return { error: 'Copies must be a number' }
    if (!Number.isInteger(input.copies)) return { error: 'Copies must be a whole number' }
    if (input.copies < 0 || input.copies > 500) return { error: 'Copies must be between 0 and 500' }
    copies = input.copies
  }

  const category = String(input.category ?? 'other').trim().toLowerCase()
  if (!CATEGORIES.includes(category)) {
    return { error: `Category must be one of: ${CATEGORIES.join(', ')}` }
  }

  return { value: { title: cleanTitle, author: cleanAuthor, isbn, copies, category } }
}

export function validateLoanInput(input, books, members, loans) {
  if (!isPlainObject(input)) return { error: 'Loan input must be an object' }
  if (!Array.isArray(books) || !Array.isArray(members) || !Array.isArray(loans)) {
    return { error: 'Library data is unavailable' }
  }

  const bookId = Number(input.bookId)
  const memberId = Number(input.memberId)
  if (!input.bookId && input.bookId !== 0) return { error: 'Choose a book to lend' }
  if (!input.memberId && input.memberId !== 0) return { error: 'Choose a member' }
  if (!Number.isInteger(bookId) || bookId < 1) return { error: 'Book id is invalid' }
  if (!Number.isInteger(memberId) || memberId < 1) return { error: 'Member id is invalid' }

  const book = books.find((item) => item.id === bookId)
  if (!book) return { error: 'Book not found' }
  const member = members.find((item) => item.id === memberId)
  if (!member) return { error: 'Member not found' }
  if (!member.active) return { error: 'Member is inactive' }
  if (book.available < 1) return { error: 'No copies available' }
  if (loans.some((loan) => !loan.returnedAt && loan.bookId === bookId && loan.memberId === memberId)) {
    return { error: 'Member already has this book on loan' }
  }

  return { value: { bookId, memberId } }
}

export function loanStatus(loan, now = Date.now()) {
  if (!isPlainObject(loan)) return 'unknown'
  if (loan.returnedAt) return 'returned'
  if (loan.dueDate && new Date(loan.dueDate).getTime() < now) return 'overdue'
  return 'active'
}

export function safeList(value) {
  return Array.isArray(value) ? value.filter((item) => isPlainObject(item) && item.id !== undefined) : []
}
