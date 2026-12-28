const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']
const ISBN_PATTERN = /^[0-9Xx\s-]{10,17}$/

const bad = (message) => Object.assign(new Error(message), { status: 400 })

export const normalizeIsbn = (value) => value.replace(/[\s-]/g, '').toUpperCase()

function checkText(body, field, label, min, max) {
  const raw = body[field]
  if (raw === undefined || raw === null) throw bad(`${label} is required`)
  if (typeof raw !== 'string') throw bad(`${label} must be a string`)
  const value = raw.trim()
  if (!value) throw bad(`${label} is required`)
  if (value.length < min) throw bad(`${label} must be at least ${min} characters`)
  if (value.length > max) throw bad(`${label} must be ${max} characters or fewer`)
  return value
}

function checkIsbn(raw) {
  if (raw === undefined || raw === null) throw bad('ISBN is required')
  if (typeof raw !== 'string') throw bad('ISBN must be a string')
  const trimmed = raw.trim()
  if (!trimmed) throw bad('ISBN is required')
  if (trimmed.length > 17) throw bad('ISBN must be 17 characters or fewer')
  if (!ISBN_PATTERN.test(trimmed)) throw bad('ISBN must be 10-17 characters using digits, X, hyphens or spaces')
  return normalizeIsbn(trimmed)
}

function checkCategory(raw) {
  if (raw === undefined) return 'other'
  if (typeof raw !== 'string') throw bad('Category must be a string')
  const category = raw.trim().toLowerCase()
  if (!CATEGORIES.includes(category)) throw bad(`Category must be one of: ${CATEGORIES.join(', ')}`)
  return category
}

function checkCopies(raw) {
  if (raw === undefined) return 1
  if (typeof raw !== 'number' || Number.isNaN(raw)) throw bad('Copies must be a number')
  if (!Number.isInteger(raw)) throw bad('Copies must be a whole number')
  if (raw < 0 || raw > 500) throw bad('Copies must be between 0 and 500')
  return raw
}

const parse = (fn) => (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      throw bad('Request body must be a JSON object')
    }
    req.validBook = fn(req.body)
    next()
  } catch (err) {
    next(err)
  }
}

export const validateCreateBook = parse((body) => ({
  title: checkText(body, 'title', 'Title', 2, 120),
  author: checkText(body, 'author', 'Author', 2, 80),
  isbn: checkIsbn(body.isbn),
  category: checkCategory(body.category),
  copies: checkCopies(body.copies),
}))

export const validateUpdateBook = parse((body) => {
  const updates = {}
  if (body.title !== undefined) updates.title = checkText(body, 'title', 'Title', 2, 120)
  if (body.author !== undefined) updates.author = checkText(body, 'author', 'Author', 2, 80)
  if (body.isbn !== undefined) updates.isbn = checkIsbn(body.isbn)
  if (body.category !== undefined) updates.category = checkCategory(body.category)
  if (body.copies !== undefined) updates.copies = checkCopies(body.copies)
  if (Object.keys(updates).length === 0) throw bad('No valid fields to update')
  return updates
})
