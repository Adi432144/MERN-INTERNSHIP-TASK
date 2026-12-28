import { Router } from 'express'
import Book from '../models/Book.js'
import { validateBook } from '../middleware/validate.js'

const router = Router()

router.get('/', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const filter = search
    ? { $or: [{ title: { $regex: search, $options: 'i' } }, { author: { $regex: search, $options: 'i' } }] }
    : {}
  if (typeof req.query.category === 'string' && req.query.category.trim()) {
    filter.category = req.query.category.trim().toLowerCase()
  }
  const books = await Book.find(filter).sort({ createdAt: -1 })
  res.json(books)
})

router.get('/:id', async (req, res, next) => {
  const book = await Book.findById(req.params.id)
  if (!book) return next({ status: 404, message: 'Book not found' })
  res.json(book)
})

router.post('/', validateBook, async (req, res) => {
  const book = await Book.create(req.validBook)
  req.app.locals.logger?.info('Book created', { id: book.id, title: book.title })
  res.status(201).json(book)
})

router.delete('/:id', async (req, res, next) => {
  const book = await Book.findByIdAndDelete(req.params.id)
  if (!book) return next({ status: 404, message: 'Book not found' })
  res.json({ message: 'Book deleted' })
})

export default router
