import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createApp } from './app.js'
const logger=createLogger();
process.on('uncaughtException',(err)=>logger.error('Uncaught exception (kept alive)',{error:err.message}));
process.on('unhandledRejection',(reason)=>logger.error('Unhandled rejection (kept alive)',{error:String(reason)}));
const started=Date.now();
createApp({logger}).listen(config.port, ()=> logger.info('Server started',{port:config.port,env:config.nodeEnv,app:config.appName,startupMs:Date.now()-started}));
