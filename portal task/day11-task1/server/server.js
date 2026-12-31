import mongoose from 'mongoose'
import { config, assertSafeConfig } from './config.js'
import { createLogger } from './lib/logger.js'
import { createApp } from './app.js'

const logger=createLogger()
process.on('uncaughtException',(err)=>logger.error('Uncaught exception (kept alive)',{error:err.message}))
process.on('unhandledRejection',(reason)=>logger.error('Unhandled rejection (kept alive)',{error:String(reason)}))

async function start(){
  assertSafeConfig(config)
  const started=Date.now()
  await mongoose.connect(config.mongoUri)
  const app=createApp({logger})
  app.listen(config.port, ()=> logger.info('Server started',{port:config.port,env:config.nodeEnv,app:config.appName,startupMs:Date.now()-started}))
}
start().catch((err)=>{ logger.error('Startup failed',{error:err.message}); process.exit(1) })
