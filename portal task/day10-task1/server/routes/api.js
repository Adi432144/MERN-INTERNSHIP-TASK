import { Router } from 'express'
import Doctor from '../models/Doctor.js'
import Patient from '../models/Patient.js'
import Appointment from '../models/Appointment.js'

const asyncHandler = (fn) => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next)
const bad = (status, message) => Object.assign(new Error(message), { status })

export function createApiRouter(config) {
  const router = Router()

  router.get('/health', (req,res) => res.json({ status:'ok', service:'hospital-api', app: config.appName, env: config.nodeEnv }))

  router.get('/doctors', asyncHandler(async (req,res) => {
    const doctors = await Doctor.find().sort({ createdAt: -1 })
    res.json(doctors)
  }))

  router.post('/doctors', asyncHandler(async (req,res) => {
    const doctor = await Doctor.create(req.body)
    res.status(201).json(doctor)
  }))

  router.get('/patients', asyncHandler(async (req,res) => {
    const patients = await Patient.find().sort({ createdAt: -1 })
    res.json(patients)
  }))

  router.post('/patients', asyncHandler(async (req,res) => {
    const patient = await Patient.create(req.body)
    res.status(201).json(patient)
  }))

  router.get('/appointments', asyncHandler(async (req,res) => {
    const items = await Appointment.find().populate('doctor').populate('patient').sort({ appointmentDate: 1 })
    res.json(items)
  }))

  router.post('/appointments', asyncHandler(async (req,res) => {
    const { patient, doctor, appointmentDate, reason } = req.body || {}
    if (!patient || !doctor || !appointmentDate || !reason) throw bad(400, 'patient, doctor, appointmentDate, and reason are required')
    const when = new Date(appointmentDate)
    if (Number.isNaN(when.getTime())) throw bad(400, 'Appointment date is invalid')
    if (when.getTime() < Date.now() - 60000) throw bad(400, 'Appointment date must be in the future')
    const [p, d] = await Promise.all([Patient.findById(patient), Doctor.findById(doctor)])
    if (!p) throw bad(400, 'Selected patient does not exist')
    if (!d) throw bad(400, 'Selected doctor does not exist')
    if (!d.active) throw bad(400, 'Selected doctor is not active')

    // day capacity guard (settings outside code)
    const dayStart = new Date(when); dayStart.setHours(0,0,0,0)
    const dayEnd = new Date(when); dayEnd.setHours(23,59,59,999)
    const count = await Appointment.countDocuments({ doctor: d._id, status: 'booked', appointmentDate: { $gte: dayStart, $lte: dayEnd } })
    if (count >= config.maxPerDoctorDay) throw bad(409, 'Doctor has no capacity left for that day')

    const appt = await Appointment.create({ patient: p._id, doctor: d._id, appointmentDate: when, reason })
    const populated = await appt.populate(['doctor','patient'])
    res.status(201).json(populated)
  }))

  router.patch('/appointments/:id/status', asyncHandler(async (req,res) => {
    const status = String(req.body?.status || '').toLowerCase()
    const allowed = ['booked','completed','cancelled']
    if (!allowed.includes(status)) throw bad(400, `Status must be one of: ${allowed.join(', ')}`)
    const appt = await Appointment.findById(req.params.id)
    if (!appt) throw bad(404, 'Appointment not found')
    appt.status = status
    await appt.save()
    await appt.populate(['doctor','patient'])
    res.json(appt)
  }))

  return router
}
