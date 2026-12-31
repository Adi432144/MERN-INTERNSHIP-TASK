import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'

const doctors=[{id:1,name:'Dr. Amina Rahman',specialty:'General Medicine'},{id:2,name:'Dr. Bilal Hussain',specialty:'Pediatrics'},{id:3,name:'Dr. Sara Iqbal',specialty:'Dermatology'}];
export function createApp({logger=createLogger(), appConfig=config}={}){
  const app=express(); const appointments=[]; let nextId=1;
  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy:false }));
  app.use(compression());
  app.use(cors({ origin:(origin,cb)=>{ if(!origin || appConfig.clientOrigins.includes(origin)) return cb(null,true); return cb(Object.assign(new Error('Origin not allowed'),{status:403})) } }));
  app.use(express.json({limit:'20kb'}));
  app.use('/api', rateLimit({windowMs:60_000,max:120,standardHeaders:true,legacyHeaders:false,message:{error:'Too many requests'}}));
  app.get('/api/health',(req,res)=>res.json({status:'ok',app:appConfig.appName,env:appConfig.nodeEnv}));
  app.get('/api/doctors',(req,res)=>res.json(doctors));
  app.get('/api/appointments',(req,res)=>res.json(appointments));
  app.post('/api/appointments',(req,res,next)=>{
    const b=req.body||{}; const patientName=String(b.patientName||'').trim(); const phone=String(b.phone||'').trim(); const doctorId=Number(b.doctorId); const reason=String(b.reason||'').trim(); const dt=new Date(b.appointmentDate);
    if(patientName.length<2) return next({status:400,message:'Patient name is required'});
    if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) return next({status:400,message:'Phone number format is invalid'});
    const doctor=doctors.find(d=>d.id===doctorId); if(!doctor) return next({status:400,message:'Selected doctor does not exist'});
    if(Number.isNaN(dt.getTime()) || dt.getTime() < Date.now()-60000) return next({status:400,message:'Valid future appointment date is required'});
    if(reason.length<3) return next({status:400,message:'Reason is required'});
    const conflict=appointments.find(a=>a.doctorId===doctorId && a.appointmentDate===dt.toISOString() && a.status!=='cancelled');
    if(conflict) return next({status:409,message:'That time slot is already booked for this doctor'});
    const appt={id:nextId++,patientName,phone,doctorId,appointmentDate:dt.toISOString(),reason,status:'booked',doctor}; appointments.unshift(appt); res.status(201).json(appt);
  });
  const __dirname=path.dirname(fileURLToPath(import.meta.url));
  const publicDir=path.join(__dirname,'public');
  app.use(express.static(publicDir, { maxAge: appConfig.nodeEnv==='production' ? '1y' : 0, immutable: appConfig.nodeEnv==='production' }));
  app.get(/^\/(?!api).*/, (req,res,next)=>{ res.sendFile(path.join(publicDir,'index.html'), (err)=>{ if(err) next(); }) });
  app.use(notFound); app.use(createErrorHandler(logger)); return app;
}
