import { Router } from 'express'
import { validateCreateBook, validateUpdateBook } from '../middleware/validateBook.js'

export function createBooksRouter(store) {
  const router = Router()

  const parseId = (raw) => {
    const id = Number(raw)
    if (!Number.isInteger(id) || id < 1) {
      throw Object.assign(new Error('Invalid book id'), { status: 400 })
    }
    return id
  }

  router.get('/', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : ''
    const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : ''
    let books = store.list()
    if (search) {
      books = books.filter(
        (book) => book.title.toLowerCase().includes(search) || book.author.toLowerCase().includes(search)
      )
    }
    if (category) books = books.filter((book) => book.category === category)
    res.json(books)
  })

  router.get('/:id', (req, res, next) => {
    const id = parseId(req.params.id)
    const book = store.find(id)
    if (!book) return next({ status: 404, message: 'Book not found' })
    res.json(book)
  })

  router.post('/', validateCreateBook, (req, res, next) => {
    if (store.findByIsbn(req.validBook.isbn)) {
      return next({ status: 409, message: 'ISBN already exists' })
    }
    const book = store.add(req.validBook)
    req.app.locals.logger?.info('Book created', { id: book.id, isbn: book.isbn })
    res.status(201).json(book)
  })

  router.patch('/:id', validateUpdateBook, (req, res, next) => {
    const id = parseId(req.params.id)
    if (req.validBook.isbn) {
      const existing = store.findByIsbn(req.validBook.isbn)
      if (existing && existing.id !== id) return next({ status: 409, message: 'ISBN already exists' })
    }
    const book = store.update(id, req.validBook)
    if (!book) return next({ status: 404, message: 'Book not found' })
    req.app.locals.logger?.info('Book updated', { id: book.id })
    res.json(book)
  })

  router.delete('/:id', (req, res, next) => {
    const id = parseId(req.params.id)
    if (!store.remove(id)) return next({ status: 404, message: 'Book not found' })
    req.app.locals.logger?.info('Book deleted', { id })
    res.json({ message: 'Book deleted' })
  })

  return router
}
