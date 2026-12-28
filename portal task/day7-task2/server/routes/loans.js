import { Router } from 'express'
import { validateLoan } from '../middleware/validate.js'

export function createLoansRouter(store) {
  const router = Router()

  router.get('/', (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : ''
    res.json(store.listLoans({ status }))
  })

  router.post('/', validateLoan, (req, res, next) => {
    try {
      const loan = store.createLoan(req.validated)
      req.app.locals.logger?.info('Loan created', { id: loan.id, bookId: loan.bookId, memberId: loan.memberId })
      res.status(201).json(loan)
    } catch (err) {
      next(err)
    }
  })

  router.patch('/:id/return', (req, res, next) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) return next({ status: 400, message: 'Invalid loan id' })
    try {
      const loan = store.returnLoan(id)
      req.app.locals.logger?.info('Loan returned', { id: loan.id })
      res.json(loan)
    } catch (err) {
      next(err)
    }
  })

  return router
}
