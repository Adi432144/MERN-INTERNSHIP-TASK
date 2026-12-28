import { Router } from 'express'
import Member from '../models/Member.js'
import Loan from '../models/Loan.js'
import { validateMember } from '../middleware/validate.js'

const router = Router()

router.get('/', async (req, res) => {
  const members = await Member.find().sort({ createdAt: -1 })
  res.json(members)
})

router.get('/:id', async (req, res, next) => {
  const member = await Member.findById(req.params.id)
  if (!member) return next({ status: 404, message: 'Member not found' })
  res.json(member)
})

router.post('/', validateMember, async (req, res) => {
  const member = await Member.create(req.validMember)
  req.app.locals.logger?.info('Member created', { id: member.id, email: member.email })
  res.status(201).json(member)
})

router.get('/:id/loans', async (req, res, next) => {
  const member = await Member.findById(req.params.id)
  if (!member) return next({ status: 404, message: 'Member not found' })
  const loans = await Loan.find({ member: member._id }).populate('book', 'title author isbn category').sort({ borrowedAt: -1 })
  res.json(loans)
})

export default router
