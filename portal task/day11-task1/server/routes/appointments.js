import { Router } from 'express'
import Appointment from '../models/Appointment.js'
import { requireAuth } from '../middleware/auth.js'
const bad=(s,m)=>Object.assign(new Error(m),{status:s})
const asyncHandler=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next)

export function createAppointmentsRouter(){
  const r = Router()
  r.use(requireAuth)

  r.get('/', asyncHandler(async (req,res)=>{
    const items = await Appointment.find().sort({ appointmentDate: 1 }).lean()
    res.json(items)
  }))

  r.post('/', asyncHandler(async (req,res)=>{
    const patientName=String(req.body?.patientName||'').trim()
    const phone=String(req.body?.phone||'').trim()
    const doctorName=String(req.body?.doctorName||'').trim()
    const appointmentDate = new Date(req.body?.appointmentDate)
    const reason=String(req.body?.reason||'').trim()
    if(!patientName || patientName.length<2) throw bad(400,'Patient name is required')
    if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) throw bad(400,'Phone number format is invalid')
    if(!doctorName || doctorName.length<2) throw bad(400,'Doctor name is required')
    if(Number.isNaN(appointmentDate.getTime())) throw bad(400,'Appointment date is invalid')
    if(appointmentDate.getTime() < Date.now()-60000) throw bad(400,'Appointment date must be in the future')
    if(!reason || reason.length<3) throw bad(400,'Reason is required')
    const appt = await Appointment.create({ patientName, phone, doctorName, appointmentDate, reason, createdBy: req.user._id })
    res.status(201).json(appt)
  }))

  r.patch('/:id/status', asyncHandler(async (req,res)=>{
    const status = String(req.body?.status||'').toLowerCase()
    const allowed=['booked','completed','cancelled']
    if(!allowed.includes(status)) throw bad(400,'Status must be one of: '+allowed.join(', '))
    const appt = await Appointment.findById(req.params.id)
    if(!appt) throw bad(404,'Appointment not found')
    appt.status = status
    await appt.save()
    res.json(appt)
  }))
  return r
}
