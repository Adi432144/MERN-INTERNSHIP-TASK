import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createStore } from './store.js'
import { createApiRouter } from './routes/api.js'

export function createApp({logger=createLogger(), appConfig=config}={}){
  const app=express(); const store=createStore();
  app.locals.logger=logger; app.locals.config=appConfig;
  app.use(cors({ origin: appConfig.clientOrigin, credentials:true }));
  app.use(express.json({limit: appConfig.jsonLimit}));
  app.use('/api', createApiRouter(store, appConfig));
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const publicDir = path.join(__dirname,'public');
  app.use(express.static(publicDir));
  app.get(/^\/(?!api).*/, (req,res,next)=>{ res.sendFile(path.join(publicDir,'index.html'), (err)=>{ if(err) next(); }); });
  app.use(notFound); app.use(createErrorHandler(logger));
  return app;
}
