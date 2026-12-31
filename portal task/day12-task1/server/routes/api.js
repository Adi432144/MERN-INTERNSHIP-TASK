import { Router } from 'express'
import Doctor from '../models/Doctor.js'
import Appointment from '../models/Appointment.js'
const asyncHandler=(fn)=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next)
const bad=(s,m)=>Object.assign(new Error(m),{status:s})
export function createApiRouter(io){
  const r=Router()
  const emit=()=>{ try{ io?.emit('appointment:changed') } catch {} }
  r.get('/health',(req,res)=>res.json({status:'ok',service:'hospital-crm'}))
  r.get('/doctors', asyncHandler(async (req,res)=>{ res.json(await Doctor.find().sort({name:1})) }))
  r.post('/doctors', asyncHandler(async (req,res)=>{ const d=await Doctor.create(req.body); emit(); res.status(201).json(d) }))
  r.get('/appointments', asyncHandler(async (req,res)=>{
    const q=String(req.query.q||'').trim(); const status=String(req.query.status||'all')
    const filter={}; if(status!=='all') filter.status=status;
    if(q) filter.$or=[{patientName:new RegExp(q,'i')},{reason:new RegExp(q,'i')}];
    const items=await Appointment.find(filter).populate('doctor').sort({appointmentDate:1}).lean();
    res.json(items)
  }))
  r.post('/appointments', asyncHandler(async (req,res)=>{
    const b=req.body||{}; const patientName=String(b.patientName||'').trim(); const phone=String(b.phone||'').trim(); const doctor=String(b.doctor||'').trim(); const reason=String(b.reason||'').trim(); const dt=new Date(b.appointmentDate)
    if(patientName.length<2) throw bad(400,'Patient name is required')
    if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) throw bad(400,'Phone number format is invalid')
    if(!doctor) throw bad(400,'Doctor is required')
    if(Number.isNaN(dt.getTime())) throw bad(400,'Appointment date is invalid')
    if(dt.getTime()<Date.now()-60000) throw bad(400,'Appointment date must be in the future')
    if(reason.length<3) throw bad(400,'Reason is required')
    const doc=await Doctor.findById(doctor); if(!doc) throw bad(400,'Selected doctor does not exist')
    const conflict=await Appointment.findOne({doctor:doc._id, appointmentDate:dt, status:{$ne:'cancelled'}})
    if(conflict) throw bad(409,'That time slot is already booked for this doctor')
    const appt=await Appointment.create({patientName,phone,doctor:doc._id,appointmentDate:dt,reason})
    await appt.populate('doctor'); emit(); res.status(201).json(appt)
  }))
  r.patch('/appointments/:id/status', asyncHandler(async (req,res)=>{
    const status=String(req.body?.status||'').toLowerCase(); const allowed=['booked','completed','cancelled'];
    if(!allowed.includes(status)) throw bad(400,'Status must be one of: '+allowed.join(', '))
    const appt=await Appointment.findById(req.params.id); if(!appt) throw bad(404,'Appointment not found')
    appt.status=status; await appt.save(); await appt.populate('doctor'); emit(); res.json(appt)
  }))
  return r
}
