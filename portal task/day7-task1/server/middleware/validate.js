import { CATEGORIES } from '../models/Book.js'

const bad = (message) => Object.assign(new Error(message), { status: 400 })
const ROLES = ['reader', 'librarian']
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

export const validateRegister = parse((body) => {
  ensureObject(body)
  const name = requireText(body.name, 'Name', 2, 80)

  if (body.email === undefined || body.email === null) throw bad('Email is required')
  if (typeof body.email !== 'string') throw bad('Email must be a string')
  const email = body.email.trim().toLowerCase()
  if (!email) throw bad('Email is required')
  if (!/^\S+@\S+\.\S+$/.test(email)) throw bad('Email is invalid')

  if (body.password === undefined || body.password === null) throw bad('Password is required')
  if (typeof body.password !== 'string') throw bad('Password must be a string')
  if (body.password.length < 6) throw bad('Password must be at least 6 characters')
  if (body.password.length > 72) throw bad('Password must be 72 characters or fewer')

  const role = body.role === undefined ? 'reader' : body.role
  if (typeof role !== 'string') throw bad('Role must be a string')
  if (!ROLES.includes(role)) throw bad('Role must be reader or librarian')

  return { name, email, password: body.password, role }
}, 'validRegister')

export const validateLogin = parse((body) => {
  ensureObject(body)
  if (body.email === undefined || body.email === null) throw bad('Email is required')
  if (typeof body.email !== 'string') throw bad('Email must be a string')
  const email = body.email.trim().toLowerCase()
  if (!email) throw bad('Email is required')
  if (body.password === undefined || body.password === null) throw bad('Password is required')
  if (typeof body.password !== 'string') throw bad('Password must be a string')
  if (!body.password) throw bad('Password is required')
  return { email, password: body.password }
}, 'validLogin')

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

  return { title, author, isbn, copies, category }
}, 'validBook')
