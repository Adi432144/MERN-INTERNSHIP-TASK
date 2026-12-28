export const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const bad = (message) => ({ error: message })

function text(input, field, label, min, max) {
  const raw = input[field]
  if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) return bad(`${label} is required`)
  if (typeof raw !== 'string') return bad(`${label} must be a string`)
  const value = raw.trim()
  if (value.length < min) return bad(`${label} must be at least ${min} characters`)
  if (value.length > max) return bad(`${label} must be ${max} characters or fewer`)
  return { value }
}

export function validateBookInput(input) {
  if (!isObject(input)) return bad('Book input must be an object')

  const title = text(input, 'title', 'Title', 2, 120)
  if (title.error) return title
  const author = text(input, 'author', 'Author', 2, 80)
  if (author.error) return author

  const rawIsbn = input.isbn
  if (rawIsbn === undefined || rawIsbn === null || (typeof rawIsbn === 'string' && !rawIsbn.trim())) {
    return bad('ISBN is required')
  }
  if (typeof rawIsbn !== 'string') return bad('ISBN must be a string')
  const trimmedIsbn = rawIsbn.trim()
  if (!/^[0-9Xx\s-]{10,17}$/.test(trimmedIsbn)) return bad('ISBN must be 10-17 characters using digits, X, hyphens or spaces')
  const isbn = trimmedIsbn.replace(/[\s-]/g, '').toUpperCase()
  if (isbn.length < 10 || isbn.length > 16) return bad('ISBN must contain 10-16 digits or X characters')

  let copies = 1
  if (input.copies !== undefined && input.copies !== null && input.copies !== '') {
    if (typeof input.copies !== 'number' || Number.isNaN(input.copies)) return bad('Copies must be a number')
    if (!Number.isInteger(input.copies)) return bad('Copies must be a whole number')
    if (input.copies < 0 || input.copies > 500) return bad('Copies must be between 0 and 500')
    copies = input.copies
  }

  const category = String(input.category ?? 'other').trim().toLowerCase()
  if (!CATEGORIES.includes(category)) return bad(`Category must be one of: ${CATEGORIES.join(', ')}`)

  return { value: { title: title.value, author: author.value, isbn, copies, category } }
}
