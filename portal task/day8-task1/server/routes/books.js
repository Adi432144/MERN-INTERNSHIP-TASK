import { Router } from 'express'
import mongoose from 'mongoose'
import Book from '../models/Book.js'
import Shelf from '../models/Shelf.js'
import { validateBook, validateBookUpdate } from '../middleware/validate.js'

const createBooksRouter = ({ notify }) => {
  const router = Router()
  const shelfFields = 'name location'

  const shelfExists = async (id) =>
    typeof id === 'string' && mongoose.isValidObjectId(id) ? Boolean(await Shelf.exists({ _id: id })) : false

  router.get('/', async (req, res, next) => {
    try {
      const filter = {}
      if (typeof req.query.shelf === 'string' && mongoose.isValidObjectId(req.query.shelf)) {
        filter.shelf = req.query.shelf
      }
      const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
          { isbn: { $regex: search, $options: 'i' } },
        ]
      }
      const books = await Book.find(filter).sort({ createdAt: -1 }).populate('shelf', shelfFields)
      res.json(books)
    } catch (err) {
      next(err)
    }
  })

  router.post('/', validateBook, async (req, res, next) => {
    try {
      if (!(await shelfExists(req.validBook.shelf))) {
        return next({ status: 400, message: 'Selected shelf does not exist' })
      }
      const book = await Book.create(req.validBook)
      await book.populate('shelf', shelfFields)
      notify('book:created')
      req.app.locals.logger?.info('Book created', { id: book.id, title: book.title, shelf: req.validBook.shelf })
      res.status(201).json(book)
    } catch (err) {
      next(err)
    }
  })

  router.patch('/:id', validateBookUpdate, async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return next({ status: 400, message: 'Invalid id' })
      const book = await Book.findByIdAndUpdate(req.params.id, req.validBookUpdate, {
        returnDocument: 'after',
        runValidators: true,
      }).populate('shelf', shelfFields)
      if (!book) return next({ status: 404, message: 'Book not found' })
      notify('book:updated')
      req.app.locals.logger?.info('Book updated', { id: book.id })
      res.json(book)
    } catch (err) {
      next(err)
    }
  })

  router.delete('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return next({ status: 400, message: 'Invalid id' })
      const book = await Book.findByIdAndDelete(req.params.id)
      if (!book) return next({ status: 404, message: 'Book not found' })
      notify('book:deleted')
      req.app.locals.logger?.info('Book deleted', { id: book.id })
      res.json({ message: 'Book deleted' })
    } catch (err) {
      next(err)
    }
  })

  return router
}

export default createBooksRouter
