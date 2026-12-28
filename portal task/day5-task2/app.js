import 'dotenv/config'
import express from 'express'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createBooksRouter } from './routes/books.js'

const SEED_BOOKS = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '9780201616224', copies: 4, category: 'non-fiction' },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', copies: 3, category: 'non-fiction' },
  { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', copies: 2, category: 'science' },
]

export function createApp({ logger = createLogger(), seed = true } = {}) {
  const app = express()
  const books = seed ? SEED_BOOKS.map((book) => ({ ...book })) : []
  let nextId = books.reduce((max, book) => Math.max(max, book.id), 0) + 1

  const store = {
    list: () => books,
    find: (id) => books.find((book) => book.id === id),
    findByIsbn: (isbn) => books.find((book) => book.isbn === isbn),
    add: (data) => {
      const book = { id: nextId++, ...data }
      books.push(book)
      return book
    },
    update: (id, updates) => {
      const book = books.find((item) => item.id === id)
      if (!book) return null
      Object.assign(book, updates)
      return book
    },
    remove: (id) => {
      const index = books.findIndex((book) => book.id === id)
      if (index === -1) return false
      books.splice(index, 1)
      return true
    },
  }

  app.locals.store = store
  app.locals.logger = logger

  app.use(express.json({ limit: '20kb' }))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'library-api', env: process.env.NODE_ENV || 'development' })
  })
  app.use('/api/books', createBooksRouter(store))

  app.use(notFound)
  app.use(createErrorHandler(logger))

  return app
}
