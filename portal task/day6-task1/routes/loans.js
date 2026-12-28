import { Router } from 'express'
import Book from '../models/Book.js'
import Member from '../models/Member.js'
import Loan from '../models/Loan.js'

const router = Router()

const POPULATE = [
  { path: 'book', select: 'title author isbn category copies availableCopies' },
  { path: 'member', select: 'name email membershipType active' },
]

router.get('/', async (req, res) => {
  const filter = {}
  if (req.query.status === 'active') filter.returnedAt = null
  if (req.query.status === 'returned') filter.returnedAt = { $ne: null }
  const loans = await Loan.find(filter).populate(POPULATE).sort({ borrowedAt: -1 })
  res.json(loans)
})

router.post('/', async (req, res, next) => {
  const body = req.body ?? {}
  if (typeof body.book !== 'string' || typeof body.member !== 'string') {
    return next({ status: 400, message: 'Book and member ids are required' })
  }

  const [book, member] = await Promise.all([Book.findById(body.book), Member.findById(body.member)])
  if (!book) return next({ status: 404, message: 'Book not found' })
  if (!member) return next({ status: 404, message: 'Member not found' })
  if (!member.active) return next({ status: 409, message: 'Member is inactive' })
  if (book.availableCopies < 1) return next({ status: 409, message: 'No copies available' })

  const existingOpen = await Loan.findOne({ book: book._id, member: member._id, returnedAt: null })
  if (existingOpen) return next({ status: 409, message: 'Member already has this book on loan' })

  const loan = await Loan.create({
    book: book._id,
    member: member._id,
    ...(body.borrowedAt ? { borrowedAt: body.borrowedAt } : {}),
    ...(body.dueDate ? { dueDate: body.dueDate } : {}),
  })
  book.availableCopies -= 1
  await book.save()
  await loan.populate(POPULATE)

  req.app.locals.logger?.info('Loan created', { id: loan.id, book: book.title, member: member.email })
  res.status(201).json(loan)
})

router.patch('/:id/return', async (req, res, next) => {
  const loan = await Loan.findById(req.params.id).populate(POPULATE)
  if (!loan) return next({ status: 404, message: 'Loan not found' })
  if (loan.returnedAt) return next({ status: 409, message: 'Loan already returned' })

  loan.returnedAt = new Date()
  await loan.save()

  const book = await Book.findById(loan.book._id)
  if (book) {
    book.availableCopies = Math.min(book.copies, book.availableCopies + 1)
    await book.save()
  }
  await loan.populate(POPULATE)
  req.app.locals.logger?.info('Loan returned', { id: loan.id })
  res.json(loan)
})

export default router
