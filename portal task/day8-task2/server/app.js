import 'dotenv/config'
import express from 'express'
import compression from 'compression'
import cors from 'cors'
import { config } from './config.js'

const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']
const ISBN_PATTERN = /^[0-9Xx\s-]{10,17}$/

const seedBooks = () => [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', category: 'non-fiction', copies: 4, createdAt: '2026-01-10T10:00:00.000Z' },
  { id: 2, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'science', copies: 2, createdAt: '2026-02-04T09:00:00.000Z' },
  { id: 3, title: 'The Midnight Library', author: 'Matt Haig', isbn: '9780525559474', category: 'fiction', copies: 3, createdAt: '2026-03-01T12:30:00.000Z' },
]

const bad = (message) => Object.assign(new Error(message), { status: 400 })

function normalizeBook(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw bad('Request body must be a JSON object')

  const requireText = (value, label, min, max) => {
    if (value === undefined || value === null) throw bad(`${label} is required`)
    if (typeof value !== 'string') throw bad(`${label} must be a string`)
    const text = value.trim()
    if (!text) throw bad(`${label} is required`)
    if (text.length < min) throw bad(`${label} must be at least ${min} characters`)
    if (text.length > max) throw bad(`${label} must be ${max} characters or fewer`)
    return text
  }

  const title = requireText(input.title, 'Title', 2, 120)
  const author = requireText(input.author, 'Author', 2, 80)

  if (input.isbn === undefined || input.isbn === null) throw bad('ISBN is required')
  if (typeof input.isbn !== 'string') throw bad('ISBN must be a string')
  const rawIsbn = input.isbn.trim()
  if (!rawIsbn) throw bad('ISBN is required')
  if (!ISBN_PATTERN.test(rawIsbn)) throw bad('ISBN must be 10-17 characters using digits, X, hyphens or spaces')
  const isbn = rawIsbn.replace(/[\s-]/g, '').toUpperCase()
  if (isbn.length < 10 || isbn.length > 16) throw bad('ISBN must contain 10-16 digits or X characters')

  let copies = 1
  if (input.copies !== undefined) {
    if (typeof input.copies !== 'number' || Number.isNaN(input.copies)) throw bad('Copies must be a number')
    if (!Number.isInteger(input.copies)) throw bad('Copies must be a whole number')
    if (input.copies < 0 || input.copies > 500) throw bad('Copies must be between 0 and 500')
    copies = input.copies
  }

  let category = 'other'
  if (input.category !== undefined) {
    if (typeof input.category !== 'string') throw bad('Category must be a string')
    category = input.category.trim().toLowerCase()
    if (!CATEGORIES.includes(category)) throw bad(`Category must be one of: ${CATEGORIES.join(', ')}`)
  }

  return { title, author, isbn, copies, category }
}

export function createApp({ appConfig = config, books = seedBooks() } = {}) {
  const app = express()
  let nextId = books.reduce((max, book) => Math.max(max, book.id), 0) + 1

  const allowed = new Set(appConfig.clientOrigins)
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser tools (no Origin) and explicitly configured frontends.
        if (!origin || allowed.has(origin)) return callback(null, true)
        return callback(Object.assign(new Error('Origin not allowed by CORS'), { status: 403 }))
      },
    })
  )
  app.use(compression())
  app.use(express.json({ limit: appConfig.jsonLimit }))

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'library-catalog-api',
      app: appConfig.appName,
      env: appConfig.nodeEnv,
    })
  })

  app.get('/api/books', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : ''
    const list = search
      ? books.filter((book) => [book.title, book.author, book.isbn, book.category].some((v) => v.toLowerCase().includes(search)))
      : books
    res.json(list)
  })

  app.post('/api/books', (req, res, next) => {
    try {
      const value = normalizeBook(req.body)
      if (books.some((book) => book.isbn === value.isbn)) {
        return next(Object.assign(new Error('ISBN already exists'), { status: 409 }))
      }
      const book = { id: nextId++, ...value, createdAt: new Date().toISOString() }
      books.unshift(book)
      res.status(201).json(book)
    } catch (err) {
      next(err)
    }
  })

  app.use((req, res, next) => next(Object.assign(new Error('Route not found'), { status: 404 })))

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    let status = err.status || 500
    let message = err.message || 'Internal server error'
    if (err.type === 'entity.parse.failed') {
      status = 400
      message = 'Invalid JSON body'
    } else if (err.type === 'entity.too.large') {
      status = 413
      message = 'Request body is too large'
    } else if (status >= 500) {
      message = 'Internal server error'
    }
    res.status(status).json({ error: message })
  })

  return app
}
