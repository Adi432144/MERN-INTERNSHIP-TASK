import { Router } from 'express'
const bad=(m)=>Object.assign(new Error(m),{status:400});
function validateAppointment(body){
  if(!body||typeof body!=='object'||Array.isArray(body)) throw bad('Request body must be a JSON object');
  const patientName=String(body.patientName??'').trim(); if(!patientName) throw bad('Patient name is required'); if(patientName.length<2) throw bad('Patient name must be at least 2 characters'); if(patientName.length>80) throw bad('Patient name must be 80 characters or fewer');
  const phone=String(body.phone??'').trim(); if(!phone) throw bad('Phone number is required'); if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) throw bad('Phone number format is invalid');
  const doctorId=Number(body.doctorId); if(!Number.isInteger(doctorId)||doctorId<1) throw bad('Doctor must be a valid id');
  const appointmentDate=String(body.appointmentDate??'').trim(); if(!appointmentDate) throw bad('Appointment date is required');
  const reason=String(body.reason??'').trim(); if(!reason) throw bad('Reason is required'); if(reason.length<3) throw bad('Reason must be at least 3 characters'); if(reason.length>200) throw bad('Reason must be 200 characters or fewer');
  return {patientName,phone,doctorId,appointmentDate,reason};
}
export function createApiRouter(store, config){ const r=Router();
  r.get('/health',(req,res)=>res.json({status:'ok',service:'hospital-api',app:config.appName,env:config.nodeEnv}));
  r.get('/doctors',(req,res)=>res.json(store.listDoctors()));
  r.get('/appointments',(req,res)=>res.json(store.listAppointments()));
  r.post('/appointments',(req,res,next)=>{ try{ const v=validateAppointment(req.body); const result=store.createAppointment(v); if(result.error) return next({status:result.status||400,message:result.error}); res.status(201).json(result.value);}catch(e){next(e)} });
  r.patch('/appointments/:id/status',(req,res,next)=>{ const id=Number(req.params.id); if(!Number.isInteger(id)||id<1) return next({status:400,message:'Appointment id must be a positive integer'}); const status=String(req.body?.status||'').toLowerCase(); const allowed=['booked','completed','cancelled']; if(!allowed.includes(status)) return next({status:400,message:'Status must be one of: '+allowed.join(', ')}); const result=store.updateStatus(id,status); if(result.error) return next({status:result.status||404,message:result.error}); res.json(result.value); });
  return r;
}
