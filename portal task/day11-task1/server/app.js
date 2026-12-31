import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createAuthRouter } from './routes/auth.js'
import { createAppointmentsRouter } from './routes/appointments.js'

export function createApp({logger=createLogger(), appConfig=config}={}){
  const app=express()
  app.locals.logger=logger; app.locals.config=appConfig
  app.disable('x-powered-by')
  app.use(cors({ origin: appConfig.clientOrigin, credentials:true }))
  app.use(express.json({ limit:'20kb' }))
  app.use(cookieParser())
  app.get('/api/health',(req,res)=>res.json({status:'ok',service:'hospital-auth-api',app:appConfig.appName,env:appConfig.nodeEnv}))
  app.use('/api/auth', createAuthRouter())
  app.use('/api/appointments', createAppointmentsRouter())
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const publicDir = path.join(__dirname,'public')
  app.use(express.static(publicDir))
  app.get(/^\/(?!api).*/, (req,res,next)=>{ res.sendFile(path.join(publicDir,'index.html'), (err)=>{ if(err) next(); }) })
  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}
