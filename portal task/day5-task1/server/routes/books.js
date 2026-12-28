import { Router } from 'express'
import { validateBook } from '../middleware/validateBook.js'

export function createBooksRouter(store) {
  const router = Router()

  router.get('/', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : ''
    const books = store.list()
    res.json(
      search
        ? books.filter((book) => book.title.toLowerCase().includes(search) || book.author.toLowerCase().includes(search))
        : books
    )
  })

  router.get('/:id', (req, res, next) => {
    const book = store.find(req.params.id)
    if (!book) return next({ status: 404, message: 'Book not found' })
    res.json(book)
  })

  router.post('/', validateBook, (req, res) => {
    const book = store.add(req.validBook)
    req.app.locals.logger?.info('Book added', { id: book.id, title: book.title })
    res.status(201).json(book)
  })

  return router
}
