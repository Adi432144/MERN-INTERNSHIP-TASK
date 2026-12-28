import { Router } from 'express'
import Book from '../models/Book.js'
import { auth, requireRole } from '../middleware/auth.js'
import { validateBook } from '../middleware/validate.js'

const router = Router()

// Every library route requires a valid JWT cookie.
router.use(auth)

router.get('/', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const filter = search
    ? { $or: [{ title: { $regex: search, $options: 'i' } }, { author: { $regex: search, $options: 'i' } }] }
    : {}
  const books = await Book.find(filter).populate('addedBy', 'name role').sort({ createdAt: -1 })
  res.json(books)
})

router.post('/', requireRole('librarian'), validateBook, async (req, res) => {
  const book = await Book.create({ ...req.validBook, addedBy: req.user.id })
  await book.populate('addedBy', 'name role')
  req.app.locals.logger?.info('Book added', { id: book.id, by: req.user.id })
  res.status(201).json(book)
})

router.delete('/:id', requireRole('librarian'), async (req, res, next) => {
  const book = await Book.findByIdAndDelete(req.params.id)
  if (!book) return next({ status: 404, message: 'Book not found' })
  res.json({ message: 'Book deleted' })
})

export default router
