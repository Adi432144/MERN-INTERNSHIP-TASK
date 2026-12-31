import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createStore } from './store.js'
import { createApiRouter } from './routes/api.js'

export function createApp({logger=createLogger(), appConfig=config}={}){
  const app=express(); const store=createStore();
  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: appConfig.clientOrigin }));
  app.use(express.json({ limit:'20kb' }));
  app.use('/api', rateLimit({ windowMs: 60_000, max: appConfig.rateLimitMax, standardHeaders:true, legacyHeaders:false, message:{error:'Too many requests'} }));
  app.use('/api', createApiRouter(store, appConfig));
  const __dirname=path.dirname(fileURLToPath(import.meta.url));
  const publicDir=path.join(__dirname,'public');
  app.use(express.static(publicDir));
  app.get(/^\/(?!api).*/, (req,res,next)=>{ res.sendFile(path.join(publicDir,'index.html'), (err)=>{ if(err) next(); }) });
  app.use(notFound); app.use(createErrorHandler(logger)); return app;
}
