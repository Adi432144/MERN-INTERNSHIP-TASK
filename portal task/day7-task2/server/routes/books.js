import { Router } from 'express'
import { validateBookWithConfig } from '../middleware/validate.js'

export function createBooksRouter(store) {
  const router = Router()

  router.get('/', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : ''
    const category = typeof req.query.category === 'string' ? req.query.category : ''
    res.json(store.listBooks({ search, category }))
  })

  router.post('/', validateBookWithConfig, (req, res, next) => {
    if (store.findByIsbn(req.validated.isbn)) {
      return next({ status: 409, message: 'ISBN already exists' })
    }
    const book = store.addBook(req.validated)
    req.app.locals.logger?.info('Book added', { id: book.id, title: book.title })
    res.status(201).json(book)
  })

  return router
}
