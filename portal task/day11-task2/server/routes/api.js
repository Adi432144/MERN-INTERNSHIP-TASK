import { Router } from 'express'
const bad=(m)=>Object.assign(new Error(m),{status:400});
export function createApiRouter(store, config){ const r=Router();
 r.get('/health',(req,res)=>res.json({status:'ok',app:config.appName,env:config.nodeEnv}));
 r.get('/doctors',(req,res)=>res.json(store.doctors()));
 r.get('/appointments',(req,res)=>res.json(store.list({q:req.query.q,status:req.query.status})));
 r.post('/appointments',(req,res,next)=>{ try{
   const b=req.body||{}; if(typeof b!=='object' || Array.isArray(b)) throw bad('Request body must be a JSON object');
   const patientName=String(b.patientName||'').trim(); const phone=String(b.phone||'').trim(); const doctorName=String(b.doctorName||'').trim(); const reason=String(b.reason||'').trim(); const appointmentDate=String(b.appointmentDate||'').trim();
   if(!patientName||patientName.length<2) throw bad('Patient name is required');
   if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) throw bad('Phone number format is invalid');
   if(!doctorName) throw bad('Doctor name is required');
   const dt=new Date(appointmentDate); if(!appointmentDate || Number.isNaN(dt.getTime())) throw bad('Appointment date is invalid'); if(dt.getTime()<Date.now()-60000) throw bad('Appointment date must be in the future');
   if(!reason||reason.length<3) throw bad('Reason is required');
   const result=store.create({patientName,phone,doctorName,appointmentDate,reason}); if(result.error) return next({status:result.status||400,message:result.error}); res.status(201).json(result.value);
 }catch(e){next(e)} });
 r.patch('/appointments/:id/status',(req,res,next)=>{ const id=Number(req.params.id); if(!Number.isInteger(id)||id<1) return next({status:400,message:'Appointment id must be a positive integer'}); const status=String(req.body?.status||'').toLowerCase(); const allowed=['booked','completed','cancelled']; if(!allowed.includes(status)) return next({status:400,message:'Status must be one of: '+allowed.join(', ')}); const result=store.updateStatus(id,status); if(result.error) return next({status:result.status||404,message:result.error}); res.json(result.value); });
 return r; }
