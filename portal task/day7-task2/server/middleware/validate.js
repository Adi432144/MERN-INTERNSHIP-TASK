const bad = (message) => Object.assign(new Error(message), { status: 400 })
export const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']
const ISBN_PATTERN = /^[0-9Xx\s-]{10,17}$/

function ensureObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Request body must be a JSON object')
}

function requiredText(value, label, min, max) {
  if (value === undefined || value === null) throw bad(`${label} is required`)
  if (typeof value !== 'string') throw bad(`${label} must be a string`)
  const text = value.trim()
  if (!text) throw bad(`${label} is required`)
  if (text.length < min) throw bad(`${label} must be at least ${min} characters`)
  if (text.length > max) throw bad(`${label} must be ${max} characters or fewer`)
  return text
}

export function validateBookInput(body, { maxCopies = 500 } = {}) {
  ensureObject(body)
  const title = requiredText(body.title, 'Title', 2, 120)
  const author = requiredText(body.author, 'Author', 2, 80)

  if (body.isbn === undefined || body.isbn === null) throw bad('ISBN is required')
  if (typeof body.isbn !== 'string') throw bad('ISBN must be a string')
  const rawIsbn = body.isbn.trim()
  if (!rawIsbn) throw bad('ISBN is required')
  if (!ISBN_PATTERN.test(rawIsbn)) throw bad('ISBN must be 10-17 characters using digits, X, hyphens or spaces')
  const isbn = rawIsbn.replace(/[\s-]/g, '').toUpperCase()
  if (isbn.length < 10 || isbn.length > 16) throw bad('ISBN must contain 10-16 digits or X characters')

  let copies = 1
  if (body.copies !== undefined) {
    if (typeof body.copies !== 'number' || Number.isNaN(body.copies)) throw bad('Copies must be a number')
    if (!Number.isInteger(body.copies)) throw bad('Copies must be a whole number')
    if (body.copies < 0 || body.copies > maxCopies) throw bad(`Copies must be between 0 and ${maxCopies}`)
    copies = body.copies
  }

  let category = 'other'
  if (body.category !== undefined) {
    if (typeof body.category !== 'string') throw bad('Category must be a string')
    category = body.category.trim().toLowerCase()
    if (!CATEGORIES.includes(category)) throw bad(`Category must be one of: ${CATEGORIES.join(', ')}`)
  }

  return { title, author, isbn, copies, category }
}

export function validateLoansInput(body) {
  ensureObject(body)
  const parseId = (value, label) => {
    if (value === undefined || value === null || value === '') throw bad(`${label} is required`)
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) throw bad(`${label} must be a positive integer`)
    return value
  }
  return { bookId: parseId(body.bookId, 'Book id'), memberId: parseId(body.memberId, 'Member id') }
}

const validator = (build) => (req, res, next) => {
  try {
    req.validated = build(req.body)
    next()
  } catch (err) {
    next(err)
  }
}

export const validateBook = validator((body) => validateBookInput(body, { maxCopies: 500 }))
export const validateBookWithConfig = (req, res, next) => {
  try {
    req.validated = validateBookInput(req.body, { maxCopies: req.app.locals.config?.maxCopies ?? 500 })
    next()
  } catch (err) {
    next(err)
  }
}
export const validateLoan = validator(validateLoansInput)
