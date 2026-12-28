import { CATEGORIES } from '../models/Book.js'

const bad = (message) => Object.assign(new Error(message), { status: 400 })
const ISBN_PATTERN = /^[0-9Xx\s-]{10,17}$/

function ensureObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Request body must be a JSON object')
}

function requireText(value, label, min, max) {
  if (value === undefined || value === null) throw bad(`${label} is required`)
  if (typeof value !== 'string') throw bad(`${label} must be a string`)
  const text = value.trim()
  if (!text) throw bad(`${label} is required`)
  if (text.length < min) throw bad(`${label} must be at least ${min} characters`)
  if (text.length > max) throw bad(`${label} must be ${max} characters or fewer`)
  return text
}

const parse = (build, key) => (req, res, next) => {
  try {
    req[key] = build(req.body)
    next()
  } catch (err) {
    next(err)
  }
}

export const validateShelf = parse((body) => {
  ensureObject(body)
  const name = requireText(body.name, 'Shelf name', 2, 60)
  let location = ''
  if (body.location !== undefined && body.location !== null) {
    if (typeof body.location !== 'string') throw bad('Location must be a string')
    location = body.location.trim()
    if (location.length > 80) throw bad('Location must be 80 characters or fewer')
  }
  return { name, location }
}, 'validShelf')

export const validateBook = parse((body) => {
  ensureObject(body)
  const title = requireText(body.title, 'Title', 2, 120)
  const author = requireText(body.author, 'Author', 2, 80)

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
    if (body.copies < 0 || body.copies > 500) throw bad('Copies must be between 0 and 500')
    copies = body.copies
  }

  let category = 'other'
  if (body.category !== undefined) {
    if (typeof body.category !== 'string') throw bad('Category must be a string')
    category = body.category.trim().toLowerCase()
    if (!CATEGORIES.includes(category)) throw bad(`Category must be one of: ${CATEGORIES.join(', ')}`)
  }

  if (body.shelf === undefined || body.shelf === null || body.shelf === '') throw bad('Shelf is required')
  if (typeof body.shelf !== 'string') throw bad('Shelf must be a valid id')

  return { title, author, isbn, copies, category, shelf: body.shelf }
}, 'validBook')

export const validateBookUpdate = parse((body) => {
  ensureObject(body)
  const allowed = ['title', 'author', 'copies', 'category']
  const updates = {}
  for (const key of allowed) {
    if (body[key] === undefined) continue
    if (key === 'title') updates.title = requireText(body.title, 'Title', 2, 120)
    if (key === 'author') updates.author = requireText(body.author, 'Author', 2, 80)
    if (key === 'copies') {
      if (typeof body.copies !== 'number' || Number.isNaN(body.copies)) throw bad('Copies must be a number')
      if (!Number.isInteger(body.copies)) throw bad('Copies must be a whole number')
      if (body.copies < 0 || body.copies > 500) throw bad('Copies must be between 0 and 500')
      updates.copies = body.copies
    }
    if (key === 'category') {
      if (typeof body.category !== 'string') throw bad('Category must be a string')
      const category = body.category.trim().toLowerCase()
      if (!CATEGORIES.includes(category)) throw bad(`Category must be one of: ${CATEGORIES.join(', ')}`)
      updates.category = category
    }
  }
  if (Object.keys(updates).length === 0) throw bad('No valid fields to update')
  return updates
}, 'validBookUpdate')
