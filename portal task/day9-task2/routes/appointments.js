import { Router } from 'express'
import { validateAppointment, validateStatusUpdate } from '../middleware/validate.js'

const parseId = (raw) => {
  const id = Number(raw)
  if (!Number.isInteger(id) || id < 1) return null
  return id
}

export function createAppointmentsRouter(store) {
  const router = Router()

  router.get('/doctors', (req, res) => {
    res.json(store.listDoctors())
  })

  router.get('/appointments', (req, res) => {
    res.json(store.listAppointments())
  })

  router.get('/appointments/:id', (req, res, next) => {
    const id = parseId(req.params.id)
    if (!id) return next({ status: 400, message: 'Appointment id must be a positive integer' })
    const found = store.getAppointment(id)
    if (!found) return next({ status: 404, message: 'Appointment not found' })
    res.json(found)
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

  router.patch('/appointments/:id/status', (req, res, next) => {
    try {
      const id = parseId(req.params.id)
      if (!id) return next({ status: 400, message: 'Appointment id must be a positive integer' })
      const { status } = validateStatusUpdate(req.body)
      const result = store.updateStatus(id, status)
      if (result.error) return next({ status: result.status || 400, message: result.error })
      res.json(result.value)
    } catch (err) {
      next(err)
    }
  })

  return router
}
