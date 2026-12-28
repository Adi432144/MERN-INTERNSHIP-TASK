export const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const bad = (message) => ({ error: message })

function requiredText(input, field, label, min, max) {
  const raw = input[field]
  if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) {
    return bad(`${label} is required`)
  }
  if (typeof raw !== 'string') return bad(`${label} must be a string`)
  const value = raw.trim()
  if (value.length < min) return bad(`${label} must be at least ${min} characters`)
  if (value.length > max) return bad(`${label} must be ${max} characters or fewer`)
  return { value }
}

/** Turns the copies text field into a number when it looks numeric, else leaves it for the validator. */
export function parseCopies(raw) {
  const text = String(raw ?? '').trim()
  if (text === '') return undefined
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : text
}

export function validateBookInput(input, { maxCopies = 500 } = {}) {
  if (!isPlainObject(input)) return bad('Book input must be an object')

  const title = requiredText(input, 'title', 'Title', 2, 120)
  if (title.error) return title
  const author = requiredText(input, 'author', 'Author', 2, 80)
  if (author.error) return author

  const rawIsbn = input.isbn
  if (rawIsbn === undefined || rawIsbn === null || (typeof rawIsbn === 'string' && !rawIsbn.trim())) {
    return bad('ISBN is required')
  }
  if (typeof rawIsbn !== 'string') return bad('ISBN must be a string')
  const trimmedIsbn = rawIsbn.trim()
  if (!/^[0-9Xx\s-]{10,17}$/.test(trimmedIsbn)) {
    return bad('ISBN must be 10-17 characters using digits, X, hyphens or spaces')
  }
  const isbn = trimmedIsbn.replace(/[\s-]/g, '').toUpperCase()
  if (isbn.length < 10 || isbn.length > 16) return bad('ISBN must contain 10-16 digits or X characters')

  let copies = 1
  if (input.copies !== undefined && input.copies !== null && input.copies !== '') {
    if (typeof input.copies !== 'number' || Number.isNaN(input.copies)) return bad('Copies must be a number')
    if (!Number.isInteger(input.copies)) return bad('Copies must be a whole number')
    if (input.copies < 0 || input.copies > maxCopies) return bad(`Copies must be between 0 and ${maxCopies}`)
    copies = input.copies
  }

  let category = 'other'
  if (input.category !== undefined && input.category !== null && input.category !== '') {
    if (typeof input.category !== 'string') return bad('Category must be a string')
    category = input.category.trim().toLowerCase()
    if (!CATEGORIES.includes(category)) return bad(`Category must be one of: ${CATEGORIES.join(', ')}`)
  }

  return { value: { title: title.value, author: author.value, isbn, copies, category } }
}

export function validateLoanSelection(input) {
  if (!isPlainObject(input)) return bad('Loan input must be an object')

  const parseId = (raw, label) => {
    const emptyMessage = label === 'Book' ? 'Choose a book to lend' : 'Choose a member'
    if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) return bad(emptyMessage)
    const numeric =
      typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : NaN
    if (!Number.isInteger(numeric) || numeric < 1) return bad(`${label} id must be a positive integer`)
    return { value: numeric }
  }

  const book = parseId(input.bookId, 'Book')
  if (book.error) return book
  const member = parseId(input.memberId, 'Member')
  if (member.error) return member

  return { value: { bookId: book.value, memberId: member.value } }
}

export function formatDate(value) {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export function formatMoney(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? `$${amount.toFixed(2)}` : '$0.00'
}
