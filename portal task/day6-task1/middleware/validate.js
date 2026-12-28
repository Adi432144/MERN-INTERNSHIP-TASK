import { CATEGORIES } from '../models/Book.js'
import { MEMBERSHIP_TYPES } from '../models/Member.js'

const bad = (message) => Object.assign(new Error(message), { status: 400 })
const ISBN_PATTERN = /^[0-9Xx\s-]{10,17}$/

function ensureObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw bad('Request body must be a JSON object')
  }
}

function text(body, field, label, min, max) {
  const raw = body[field]
  if (raw === undefined || raw === null) throw bad(`${label} is required`)
  if (typeof raw !== 'string') throw bad(`${label} must be a string`)
  const value = raw.trim()
  if (!value) throw bad(`${label} is required`)
  if (value.length < min) throw bad(`${label} must be at least ${min} characters`)
  if (value.length > max) throw bad(`${label} must be ${max} characters or fewer`)
  return value
}

function bookPayload(body) {
  ensureObject(body)
  const title = text(body, 'title', 'Title', 2, 120)
  const author = text(body, 'author', 'Author', 2, 80)

  if (body.isbn === undefined || body.isbn === null) throw bad('ISBN is required')
  if (typeof body.isbn !== 'string') throw bad('ISBN must be a string')
  const isbnRaw = body.isbn.trim()
  if (!isbnRaw) throw bad('ISBN is required')
  if (!ISBN_PATTERN.test(isbnRaw)) throw bad('ISBN must be 10-17 characters using digits, X, hyphens or spaces')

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

  return { title, author, isbn: isbnRaw, copies, category }
}

function memberPayload(body) {
  ensureObject(body)
  const name = text(body, 'name', 'Member name', 2, 80)

  if (body.email === undefined || body.email === null) throw bad('Email is required')
  if (typeof body.email !== 'string') throw bad('Email must be a string')
  const email = body.email.trim().toLowerCase()
  if (!email) throw bad('Email is required')
  if (!/^\S+@\S+\.\S+$/.test(email)) throw bad('Email is invalid')

  let membershipType = 'basic'
  if (body.membershipType !== undefined) {
    if (typeof body.membershipType !== 'string') throw bad('Membership type must be a string')
    membershipType = body.membershipType.trim().toLowerCase()
    if (!MEMBERSHIP_TYPES.includes(membershipType)) {
      throw bad(`Membership type must be one of: ${MEMBERSHIP_TYPES.join(', ')}`)
    }
  }

  let active = true
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') throw bad('Active must be true or false')
    active = body.active
  }

  return { name, email, membershipType, active }
}

const validateWith = (build, key) => (req, res, next) => {
  try {
    req[key] = build(req.body)
    next()
  } catch (err) {
    next(err)
  }
}

export const validateBook = validateWith(bookPayload, 'validBook')
export const validateMember = validateWith(memberPayload, 'validMember')
