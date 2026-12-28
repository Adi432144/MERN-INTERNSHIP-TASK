import { Router } from 'express'
import { validateAppointment } from '../middleware/validate.js'

export function createAppointmentsRouter(store) {
  const router = Router()

  router.get('/doctors', (req, res) => {
    res.json(store.listDoctors())
  })

  router.get('/appointments', (req, res) => {
    res.json(store.listAppointments())
  })

  router.post('/appointments', (req, res, next) => {
    try {
      const value = validateAppointment(req.body)
      const result = store.createAppointment(value)
      if (result.error) return next({ status: result.status || 400, message: result.error })
      res.status(201).json(result.value)
    } catch (err) {
      next(err)
    }
  })

  return router
}
